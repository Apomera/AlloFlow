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
    packet: { id: 'story-trail-phonics-2001', version: 'seed-2001', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-2001',
    revision: 'seed-2001',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'PrivateStudentAlpha',
    startedAt: '2026-12-20T10:00:00.000Z',
    finishedAt: '2026-12-20T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave20-1',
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

describe('Story Trail Wave 20 — MTSS/RTI Executive Data Brief & Printable Dry-Erase Work Mat', () => {
  it('builds strict-CSP zero-PII 1-page MTSS/RTI Executive Data Brief with KPIs, tiers, growth, reteach, UDL, and empty fallback', async () => {
    expect(typeof reader.buildExecutiveBriefHtml).toBe('function');

    // Empty fallback
    const emptyHtml = reader.buildExecutiveBriefHtml([]);
    expect(emptyHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(emptyHtml).toContain('data-st-exec-empty="1"');
    expect(emptyHtml).not.toMatch(/<script\b/i);

    // Multi-session cohort (Learner 1 improves 50% -> 100%, Learner 2 needs foundations reteach)
    const s1a = await reader.read(storyTrailJson({
      learner: 'PrivateStudentAlpha',
      sessionId: 'st-ex-1a',
      lessonTitle: 'Digraphs <img src=x onerror=alert(1)>',
      startedAt: '2026-12-20T10:00:00.000Z',
      finishedAt: '2026-12-20T10:03:00.000Z',
      trailMeta: { udl: { readAloud: true, vowelTint: true } },
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
        { n: 2, itemId: 'p2', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3100, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 's1a.json' });
    const s1b = await reader.read(storyTrailJson({
      learner: 'PrivateStudentAlpha',
      sessionId: 'st-ex-1b',
      startedAt: '2026-12-28T10:00:00.000Z',
      finishedAt: '2026-12-28T10:03:00.000Z',
      trailMeta: { udl: { readAloud: true } },
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1500, supports: {}, scored: true },
        { n: 2, itemId: 'p2', activity: 'blending', word: 'shell', target: 'shell', responses: ['shell'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
      ],
    }), { name: 's1b.json' });
    const s2 = await reader.read(storyTrailJson({
      learner: 'PrivateStudentBeta',
      sessionId: 'st-ex-2a',
      startedAt: '2026-12-27T10:00:00.000Z',
      finishedAt: '2026-12-27T10:03:00.000Z',
      trailMeta: { udl: { slowAudio: true, vowelTint: true } },
      items: [
        { n: 1, itemId: 'p3', activity: 'blending', word: 'thin', target: 'thin', responses: ['tin'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3200, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 's2.json' });

    const html = reader.buildExecutiveBriefHtml([...s1a.sessions, ...s1b.sessions, ...s2.sessions]);
    expect(html).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).toContain('name="referrer" content="no-referrer"');
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(html).not.toMatch(/<svg[^>]*\sstyle=/i);
    expect(html).not.toContain('PrivateStudentAlpha');
    expect(html).not.toContain('PrivateStudentBeta');
    expect(html).toContain('Digraphs &lt;img src=x onerror=alert(1)&gt;');

    const bDom = new JSDOM(html);
    const bDoc = bDom.window.document;
    expect(bDoc.querySelector('[data-st-exec-kpis="1"]').textContent).toContain('2Anonymous Learners');
    expect(bDoc.querySelector('[data-st-exec-kpis="1"]').textContent).toContain('3Sessions Analyzed');
    const tiers = bDoc.querySelector('[data-st-exec-tiers="1"]').textContent;
    expect(tiers).toContain('Foundations Reteach');
    expect(tiers).toContain('Strategy Practice');
    expect(tiers).toContain('Stretch Transfer');
    const growth = bDoc.querySelector('[data-st-exec-growth="1"]').textContent;
    expect(growth).toContain('1 multi-session learner');
    expect(growth).toContain('+50 pts');
    expect(growth).toContain('1 improved');
    const reteach = bDoc.querySelector('[data-st-exec-reteach="1"]').textContent;
    expect(reteach).toContain('shell');
    expect(reteach).toContain('thin');
    const udl = bDoc.querySelector('[data-st-exec-udl="1"]').textContent;
    expect(udl).toContain('Read aloud (2)');
    expect(udl).toContain('Vowel tint (2)');
  });

  it('wires Print Executive Brief (.html) in Results Reader and honors active Wave 16 filters', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const p1 = storyTrailJson({
      learner: 'CedarPrivateName',
      sessionId: 'st-ui-eb-1',
      items: [
        { n: 1, itemId: 'i1', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3000, supports: { hint: 1 }, scored: true },
      ],
    });
    const p2 = storyTrailJson({
      learner: 'MaplePrivateName',
      sessionId: 'st-ui-eb-2',
      packet: { id: 'story-trail-math-2004', version: 'seed-2004', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-2004',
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

    // Filter to math only -> Executive Brief reflects ONLY the 1 math session
    const subjSel = doc.querySelector('[data-st-filter-subject="1"]');
    subjSel.value = 'math';
    subjSel.dispatchEvent(new window.Event('change'));

    const ebBtn = doc.querySelector('[data-st-print-exec-brief="1"]');
    expect(ebBtn).not.toBeNull();
    expect(ebBtn.textContent).toContain('Print Executive Brief (.html)');
    ebBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-executive-brief-\d{4}-\d{2}-\d{2}\.html$/);
    const html = await downloads[0].blob.text();
    expect(html).toContain('1</span><span class="kpi-lbl">Sessions Analyzed');
    expect(html).toContain('8 + 5');
    expect(html).not.toContain('shell');
    expect(html).not.toContain('CedarPrivateName');
    expect(html).not.toContain('MaplePrivateName');
  });

  it('wires Print Dry-Erase Mat (.html) in Teacher Setup for phonics Elkonin boxes and math Ten-Frames/Number-Line modes', async () => {
    const { doc, window, downloads } = mountTeacherPage();
    expect(typeof window.__stBuildPrintableSoundBoxMatHtml).toBe('function');

    doc.getElementById('st-title').value = 'Work Mat <img src=x onerror=alert(1)>';
    doc.getElementById('st-learner').value = 'PrivateCodeName20';
    doc.getElementById('st-words').value = 'sunset, rabbit, ship, thin';

    const matBtn = doc.querySelector('[data-st-print-sound-box-mat="1"]');
    expect(matBtn).not.toBeNull();
    expect(matBtn.textContent).toContain('Print Dry-Erase Mat (.html)');
    matBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-dry-erase-mat-.*-\d{4}-\d{2}-\d{2}\.html$/);
    const phMatHtml = await downloads[0].blob.text();

    // Strict CSP, offline, zero script / event / inline SVG style / zero PII
    expect(phMatHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(phMatHtml).toContain('name="referrer" content="no-referrer"');
    expect(phMatHtml).not.toMatch(/<script\b/i);
    expect(phMatHtml).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(phMatHtml).not.toMatch(/<svg[^>]*\sstyle=/i);
    expect(phMatHtml).toContain('Work Mat &lt;img src=x onerror=alert(1)&gt;');
    expect(phMatHtml).not.toContain('PrivateCodeName20');

    const pDom = new JSDOM(phMatHtml);
    const pDoc = pDom.window.document;
    expect(pDoc.querySelector('[data-st-dry-erase-mat="1"]').getAttribute('data-st-mat-mode')).toBe('literacy');
    expect(pDoc.querySelector('[data-st-elkonin-row="3"]').querySelectorAll('.elk-box')).toHaveLength(3);
    expect(pDoc.querySelector('[data-st-elkonin-row="4"]').querySelectorAll('.elk-box')).toHaveLength(4);
    expect(pDoc.querySelector('[data-st-elkonin-row="5"]').querySelectorAll('.elk-box')).toHaveLength(5);
    expect(pDoc.querySelector('[data-st-syllable-scoop="1"]')).not.toBeNull();
    expect(pDoc.querySelector('[data-st-handwriting-line="1"]')).not.toBeNull();
    expect(pDoc.querySelector('[data-st-mat-bank="1"]').textContent).toContain('sunset');

    // Math mode check: dual Ten-Frames + blank Open Number Line + Part-Part-Whole bar + focus fact bank
    const mathMatHtml = window.__stBuildPrintableSoundBoxMatHtml({
      subject: 'math',
      title: 'Bridge Facts',
      words: '8 + 5, 7 + 6',
    });
    expect(mathMatHtml).not.toMatch(/<script\b/i);
    expect(mathMatHtml).not.toMatch(/<svg[^>]*\sstyle=/i);
    const mDom = new JSDOM(mathMatHtml);
    const mDoc = mDom.window.document;
    expect(mDoc.querySelector('[data-st-dry-erase-mat="1"]').getAttribute('data-st-mat-mode')).toBe('math');
    expect(mDoc.querySelector('[data-st-ten-frame="1"]').querySelectorAll('.tf-cell')).toHaveLength(10);
    expect(mDoc.querySelector('[data-st-ten-frame="2"]').querySelectorAll('.tf-cell')).toHaveLength(10);
    expect(mDoc.querySelector('[data-st-open-number-line="1"]')).not.toBeNull();
    expect(mDoc.querySelector('[data-st-part-part-whole="1"]')).not.toBeNull();
    expect(mDoc.querySelector('[data-st-mat-bank="1"]').textContent).toContain('8 + 5');
    expect(mDoc.querySelector('[data-st-mat-bank="1"]').textContent).toContain('7 + 6');
  });
});
