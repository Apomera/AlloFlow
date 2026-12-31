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
    packet: { id: 'story-trail-phonics-2301', version: 'seed-2301', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-2301',
    revision: 'seed-2301',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'PrivateStudentAlpha',
    startedAt: '2026-12-28T10:00:00.000Z',
    finishedAt: '2026-12-28T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave23-1',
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

describe('Story Trail Wave 23 — 3x3 Family Home-Practice Choice Board & Word-Ladder / Fact-Family Triangles', () => {
  it('builds strict-CSP zero-PII 3x3 Family Home-Practice Choice Boards across phonics, vocab, math, and empty fallback', async () => {
    expect(typeof reader.buildHomePracticeMenuHtml).toBe('function');

    // Empty fallback
    const emptyHtml = reader.buildHomePracticeMenuHtml([]);
    expect(emptyHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(emptyHtml).toContain('data-st-home-menu-empty="1"');
    expect(emptyHtml).not.toMatch(/<script\b/i);

    // Phonics cohort
    const phRes = await reader.read(storyTrailJson({
      learner: 'PrivateStudentAlpha',
      lessonTitle: 'Digraphs <img src=x onerror=alert(1)>',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3000, supports: { hint: 1 }, scored: true },
        { n: 2, itemId: 'p2', activity: 'blending', word: 'chat', target: 'chat', responses: ['chat'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
      ],
    }), { name: 'ph.json' });
    const phHtml = reader.buildHomePracticeMenuHtml(phRes.sessions);
    expect(phHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(phHtml).toContain('name="referrer" content="no-referrer"');
    expect(phHtml).not.toMatch(/<script\b/i);
    expect(phHtml).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(phHtml).not.toMatch(/<svg[^>]*\sstyle=/i);
    expect(phHtml).not.toContain('PrivateStudentAlpha');
    expect(phHtml).toContain('Digraphs &lt;img src=x onerror=alert(1)&gt;');
    expect(phHtml).toContain('data-st-home-subject="phonics"');
    expect(phHtml).toContain('Explorer: ________');
    expect(phHtml).toContain('Tap &amp; Slide');
    expect(phHtml).toContain('shell');
    const phDom = new JSDOM(phHtml);
    expect(phDom.window.document.querySelectorAll('[data-st-choice-cell]')).toHaveLength(9);

    // Vocab cohort
    const voRes = await reader.read(storyTrailJson({
      learner: 'PrivateStudentBeta',
      packet: { id: 'story-trail-vocab-2302', version: 'seed-2302', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-vocab-2302',
      lessonTitle: 'Nature Roots',
      items: [
        { n: 1, itemId: 'v1', activity: 'vocab_meaning', word: 'habitat', target: 'home', responses: ['rain'], attempts: 2, firstTry: false, correct: false, done: true, ms: 2900, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'vo.json' });
    const voHtml = reader.buildHomePracticeMenuHtml(voRes.sessions);
    expect(voHtml).toContain('data-st-home-subject="vocab"');
    expect(voHtml).toContain('Act It Out');
    expect(voHtml).toContain('habitat');
    expect(voHtml).not.toContain('PrivateStudentBeta');
    expect(new JSDOM(voHtml).window.document.querySelectorAll('[data-st-choice-cell]')).toHaveLength(9);

    // Math cohort
    const maRes = await reader.read(storyTrailJson({
      learner: 'PrivateStudentGamma',
      packet: { id: 'story-trail-math-2303', version: 'seed-2303', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-2303',
      lessonTitle: 'Bridge to 10',
      items: [
        { n: 1, itemId: 'm1', activity: 'math_rehearsal', word: '8 + 5', target: '13', responses: ['12'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3100, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'ma.json' });
    const maHtml = reader.buildHomePracticeMenuHtml(maRes.sessions);
    expect(maHtml).toContain('data-st-home-subject="math"');
    expect(maHtml).toContain('Snack Ten-Frame');
    expect(maHtml).toContain('8 + 5');
    expect(maHtml).not.toContain('PrivateStudentGamma');
    expect(new JSDOM(maHtml).window.document.querySelectorAll('[data-st-choice-cell]')).toHaveLength(9);
  });

  it('wires Print Home-Practice Menu (.html) in Results Reader and honors active Wave 16 filters', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const p1 = storyTrailJson({
      learner: 'CedarPrivateName',
      sessionId: 'st-ui-hm-1',
      items: [
        { n: 1, itemId: 'i1', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3000, supports: { hint: 1 }, scored: true },
      ],
    });
    const p2 = storyTrailJson({
      learner: 'MaplePrivateName',
      sessionId: 'st-ui-hm-2',
      packet: { id: 'story-trail-math-2304', version: 'seed-2304', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-2304',
      lessonTitle: 'Bridge to 10',
      items: [
        { n: 1, itemId: 'm1', activity: 'math_rehearsal', word: '8 + 5', target: '13', responses: ['12'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3100, supports: { hint: 1 }, scored: true },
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

    // Filter to math only -> choice board reflects math cohort only
    const subjSel = doc.querySelector('[data-st-filter-subject="1"]');
    subjSel.value = 'math';
    subjSel.dispatchEvent(new window.Event('change'));

    const hmBtn = doc.querySelector('[data-st-print-home-menu="1"]');
    expect(hmBtn).not.toBeNull();
    expect(hmBtn.textContent).toContain('Print Home-Practice Menu (.html)');
    hmBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-home-menu-\d{4}-\d{2}-\d{2}\.html$/);
    const html = await downloads[0].blob.text();
    expect(html).toContain('data-st-home-subject="math"');
    expect(html).toContain('8 + 5');
    expect(html).not.toContain('shell');
    expect(html).not.toContain('CedarPrivateName');
    expect(html).not.toContain('MaplePrivateName');
  });

  it('wires Print Ladder / Triangles (.html) in Teacher Setup for phonics word ladder and math inline-SVG triangles with zero SVG inline styles', async () => {
    const { doc, window, downloads } = mountTeacherPage();
    expect(typeof window.__stBuildPrintablePracticeLadderHtml).toBe('function');

    doc.getElementById('st-title').value = 'Ladder <img src=x onerror=alert(1)>';
    doc.getElementById('st-learner').value = 'PrivateCodeName23';
    doc.getElementById('st-words').value = 'sunset, rabbit, ship, thin';

    const ldrBtn = doc.querySelector('[data-st-print-ladder="1"]');
    expect(ldrBtn).not.toBeNull();
    expect(ldrBtn.textContent).toContain('Print Ladder / Triangles (.html)');
    ldrBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-ladder-.*-\d{4}-\d{2}-\d{2}\.html$/);
    const phHtml = await downloads[0].blob.text();

    // Strict CSP, offline, zero script / event / inline SVG style / zero PII
    expect(phHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(phHtml).toContain('name="referrer" content="no-referrer"');
    expect(phHtml).not.toMatch(/<script\b/i);
    expect(phHtml).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(phHtml).not.toMatch(/<(?:svg|polygon|circle|text)[^>]*\sstyle=/i);
    expect(phHtml).toContain('Ladder &lt;img src=x onerror=alert(1)&gt;');
    expect(phHtml).not.toContain('PrivateCodeName23');

    const pDom = new JSDOM(phHtml);
    const pDoc = pDom.window.document;
    expect(pDoc.querySelector('[data-st-practice-ladder="1"]').getAttribute('data-st-ladder-mode')).toBe('literacy');
    const rungs = pDoc.querySelectorAll('[data-st-ladder-rung]');
    expect(rungs).toHaveLength(4);
    expect(rungs[0].textContent).toContain('sunset');
    expect(rungs[0].querySelector('.ldr-syl-box')).not.toBeNull();
    expect(rungs[0].querySelector('.ldr-line')).not.toBeNull();

    // Math mode: 6 crisp CSS-class-styled inline SVG triangles with ZERO inline SVG styles
    const mathHtml = window.__stBuildPrintablePracticeLadderHtml({
      subject: 'math',
      title: 'Fact Triangles',
      words: '8 + 5, 12 - 7, 4 * 3, 20 / 5',
    });
    expect(mathHtml).not.toMatch(/<script\b/i);
    expect(mathHtml).not.toMatch(/<(?:svg|polygon|circle|text|line|path|rect)[^>]*\sstyle=/i);
    const mDom = new JSDOM(mathHtml);
    const mDoc = mDom.window.document;
    expect(mDoc.querySelector('[data-st-practice-ladder="1"]').getAttribute('data-st-ladder-mode')).toBe('math');
    const tris = mDoc.querySelectorAll('[data-st-fact-triangle]');
    expect(tris).toHaveLength(6);
    expect(mDoc.querySelectorAll('svg.tri-svg polygon.tri-poly')).toHaveLength(6);
    expect(tris[0].textContent).toContain('13');
    expect(tris[0].textContent).toContain('8');
    expect(tris[0].textContent).toContain('5');
    expect(tris[1].textContent).toContain('12');
    expect(tris[1].textContent).toContain('7');
    expect(tris[2].textContent).toContain('4');
    expect(tris[2].textContent).toContain('3');
    expect(tris[3].textContent).toContain('20');
    expect(tris[3].textContent).toContain('5');
    expect(tris[3].textContent).toContain('4');
  });
});
