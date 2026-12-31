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
    packet: { id: 'story-trail-phonics-1901', version: 'seed-1901', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-1901',
    revision: 'seed-1901',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'PrivateStudentAlpha',
    startedAt: '2026-12-28T10:00:00.000Z',
    finishedAt: '2026-12-28T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave19-1',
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

describe('Story Trail Wave 19 — Explicit Reteach Mini-Lesson Card & Practice Bingo Boards', () => {
  it('builds strict-CSP zero-PII I Do / We Do / You Do reteach mini-lessons across subjects and empty fallback', async () => {
    expect(typeof reader.buildReteachMiniLessonHtml).toBe('function');

    // Empty fallback
    const emptyHtml = reader.buildReteachMiniLessonHtml([]);
    expect(emptyHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(emptyHtml).toContain('data-st-reteach-empty="1"');
    expect(emptyHtml).not.toMatch(/<script\b/i);

    // Phonics cohort with missed items + XSS title + private learner
    const phRes = await reader.read(storyTrailJson({
      learner: 'PrivateStudentAlpha',
      lessonTitle: 'Digraphs <img src=x onerror=alert(1)>',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3200, supports: { hint: 1 }, scored: true },
        { n: 2, itemId: 'p2', activity: 'blending', word: 'chat', target: 'chat', responses: ['cat', 'chat'], attempts: 2, firstTry: false, correct: true, done: true, ms: 2800, supports: { hint: 1 }, scored: true },
        { n: 3, itemId: 'p3', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1500, supports: {}, scored: true },
      ],
    }), { name: 'ph.json' });

    const phHtml = reader.buildReteachMiniLessonHtml(phRes.sessions);
    expect(phHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(phHtml).toContain('name="referrer" content="no-referrer"');
    expect(phHtml).not.toMatch(/<script\b/i);
    expect(phHtml).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(phHtml).not.toMatch(/<svg[^>]*\sstyle=/i);
    expect(phHtml).not.toContain('PrivateStudentAlpha');
    expect(phHtml).toContain('Digraphs &lt;img src=x onerror=alert(1)&gt;');
    expect(phHtml).toContain('data-st-reteach-subject="phonics"');
    expect(phHtml).toContain('Sound-Boxes &amp; Blending');
    expect(phHtml).toContain('data-st-reteach-phase="i-do"');
    expect(phHtml).toContain('data-st-reteach-phase="we-do"');
    expect(phHtml).toContain('data-st-reteach-phase="you-do"');
    expect(phHtml).toContain('shell');
    expect(phHtml).toContain('chat');

    // Vocab cohort
    const voRes = await reader.read(storyTrailJson({
      learner: 'PrivateStudentBeta',
      packet: { id: 'story-trail-vocab-1902', version: 'seed-1902', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-vocab-1902',
      lessonTitle: 'Nature Roots',
      items: [
        { n: 1, itemId: 'v1', activity: 'vocab_meaning', word: 'habitat', target: 'home', responses: ['rain'], attempts: 2, firstTry: false, correct: false, done: true, ms: 2900, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'vo.json' });
    const voHtml = reader.buildReteachMiniLessonHtml(voRes.sessions);
    expect(voHtml).toContain('data-st-reteach-subject="vocab"');
    expect(voHtml).toContain('Morphology &amp; Context Clues');
    expect(voHtml).toContain('habitat');
    expect(voHtml).not.toContain('PrivateStudentBeta');

    // Math cohort
    const maRes = await reader.read(storyTrailJson({
      learner: 'PrivateStudentGamma',
      packet: { id: 'story-trail-math-1903', version: 'seed-1903', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-1903',
      lessonTitle: 'Bridge to 10',
      items: [
        { n: 1, itemId: 'm1', activity: 'math_rehearsal', word: '8 + 5', target: '13', responses: ['12'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3400, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'ma.json' });
    const maHtml = reader.buildReteachMiniLessonHtml(maRes.sessions);
    expect(maHtml).toContain('data-st-reteach-subject="math"');
    expect(maHtml).toContain('CPA Visual-to-Abstract Bridge');
    expect(maHtml).toContain('8 + 5');
    expect(maHtml).not.toContain('PrivateStudentGamma');
  });

  it('wires Print Reteach Mini-Lesson (.html) in Results Reader and honors active Wave 16 filters', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const p1 = storyTrailJson({
      learner: 'CedarPrivateName',
      sessionId: 'st-ui-rt-1',
      items: [
        { n: 1, itemId: 'i1', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3000, supports: { hint: 1 }, scored: true },
      ],
    });
    const p2 = storyTrailJson({
      learner: 'MaplePrivateName',
      sessionId: 'st-ui-rt-2',
      packet: { id: 'story-trail-math-1904', version: 'seed-1904', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-1904',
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

    // Filter to math only -> reteach mini-lesson should reflect math cohort only
    const subjSel = doc.querySelector('[data-st-filter-subject="1"]');
    subjSel.value = 'math';
    subjSel.dispatchEvent(new window.Event('change'));

    const rtBtn = doc.querySelector('[data-st-print-reteach-lesson="1"]');
    expect(rtBtn).not.toBeNull();
    expect(rtBtn.textContent).toContain('Print Reteach Mini-Lesson (.html)');
    rtBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-reteach-lesson-\d{4}-\d{2}-\d{2}\.html$/);
    const html = await downloads[0].blob.text();
    expect(html).toContain('data-st-reteach-subject="math"');
    expect(html).toContain('8 + 5');
    expect(html).not.toContain('shell');
    expect(html).not.toContain('CedarPrivateName');
    expect(html).not.toContain('MaplePrivateName');
  });

  it('wires Print Practice Bingo (.html) in Teacher Setup with 4 distinct deterministic boards, caller strip, and 4x4 scaling', async () => {
    const { doc, window, downloads } = mountTeacherPage();
    expect(typeof window.__stBuildPrintableBingoBoardsHtml).toBe('function');

    doc.getElementById('st-title').value = 'Bingo <img src=x onerror=alert(1)>';
    doc.getElementById('st-learner').value = 'PrivateCodeName99';
    doc.getElementById('st-words').value = 'sunset, rabbit, ship, thin, chat, pond, frog, camp';

    const bingoBtn = doc.querySelector('[data-st-print-bingo="1"]');
    expect(bingoBtn).not.toBeNull();
    expect(bingoBtn.textContent).toContain('Print Practice Bingo (.html)');
    bingoBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-bingo-.*-\d{4}-\d{2}-\d{2}\.html$/);
    const bingoHtml = await downloads[0].blob.text();

    // Strict CSP, offline, zero script / event / inline SVG style / zero PII
    expect(bingoHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(bingoHtml).toContain('name="referrer" content="no-referrer"');
    expect(bingoHtml).not.toMatch(/<script\b/i);
    expect(bingoHtml).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(bingoHtml).not.toMatch(/<svg[^>]*\sstyle=/i);
    expect(bingoHtml).toContain('Bingo &lt;img src=x onerror=alert(1)&gt;');
    expect(bingoHtml).not.toContain('PrivateCodeName99');

    // Parse 3x3 boards & verify 4 distinct shuffled layouts + caller strip
    const bDom = new JSDOM(bingoHtml);
    const bDoc = bDom.window.document;
    expect(bDoc.querySelector('[data-st-bingo-sheet="1"]').getAttribute('data-st-bingo-size')).toBe('3x3');
    const boards = [...bDoc.querySelectorAll('[data-st-bingo-board]')];
    expect(boards).toHaveLength(4);
    const signatures = new Set();
    boards.forEach((board) => {
      const cells = [...board.querySelectorAll('.bg-cell')];
      expect(cells).toHaveLength(9);
      expect(cells[4].getAttribute('data-st-bingo-free')).toBe('1');
      signatures.add(cells.map((c) => c.textContent.trim()).join('|'));
    });
    expect(signatures.size).toBe(4);

    const caller = bDoc.querySelector('[data-st-bingo-caller="1"]');
    expect(caller).not.toBeNull();
    expect(caller.textContent).toContain('sunset');
    expect(caller.textContent).toContain('camp');

    // Verify 4x4 grid when >= 15 items + deterministic output
    const fifteenWords = 'cat, dog, sun, map, ship, chat, thin, wish, frog, pond, camp, tent, bird, fern, star, moon';
    const html4a = window.__stBuildPrintableBingoBoardsHtml({ subject: 'phonics', title: 'Big Set', words: fifteenWords, seed: 'bingo-seed-1' });
    const html4b = window.__stBuildPrintableBingoBoardsHtml({ subject: 'phonics', title: 'Big Set', words: fifteenWords, seed: 'bingo-seed-1' });
    expect(html4a).toBe(html4b);
    const b4Dom = new JSDOM(html4a);
    const b4Doc = b4Dom.window.document;
    expect(b4Doc.querySelector('[data-st-bingo-sheet="1"]').getAttribute('data-st-bingo-size')).toBe('4x4');
    const boards4 = [...b4Doc.querySelectorAll('[data-st-bingo-board]')];
    expect(boards4).toHaveLength(4);
    boards4.forEach((board) => {
      expect(board.querySelectorAll('.bg-cell')).toHaveLength(16);
      expect(board.querySelectorAll('[data-st-bingo-free="1"]')).toHaveLength(1);
    });
  });
});
