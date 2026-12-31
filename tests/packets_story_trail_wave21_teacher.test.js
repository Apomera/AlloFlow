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
    packet: { id: 'story-trail-phonics-2101', version: 'seed-2101', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-2101',
    revision: 'seed-2101',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'PrivateStudentAlpha',
    startedAt: '2026-12-28T10:00:00.000Z',
    finishedAt: '2026-12-28T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave21-1',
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

describe('Story Trail Wave 21 — 4-Week Skill Mastery Checkoff Tracker & 6-Column Roll-and-Read Game', () => {
  it('builds strict-CSP zero-PII 4-week mastery checkoff tracker with status icons, Wk 1-4 columns, and empty fallback', async () => {
    expect(typeof reader.buildPrintableProgressTrackerHtml).toBe('function');

    // Empty fallback
    const emptyHtml = reader.buildPrintableProgressTrackerHtml([]);
    expect(emptyHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(emptyHtml).toContain('data-st-tracker-empty="1"');
    expect(emptyHtml).not.toMatch(/<script\b/i);

    // Learner 1: mastered 'ship' (100%), practicing 'chat' (1/2 indep = 50%), reteach 'shell' (0%)
    const s1 = await reader.read(storyTrailJson({
      learner: 'PrivateStudentAlpha',
      sessionId: 'st-tr-1',
      lessonTitle: 'Digraphs <img src=x onerror=alert(1)>',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1500, supports: {}, scored: true },
        { n: 2, itemId: 'p2', activity: 'blending', word: 'chat', target: 'chat', responses: ['chat'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
        { n: 3, itemId: 'p3', activity: 'blending', word: 'chat', target: 'chat', responses: ['cat', 'chat'], attempts: 2, firstTry: false, correct: true, done: true, ms: 2600, supports: { hint: 1 }, scored: true },
        { n: 4, itemId: 'p4', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3100, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'tr1.json' });

    const s2 = await reader.read(storyTrailJson({
      learner: 'PrivateStudentBeta',
      sessionId: 'st-tr-2',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'shell', target: 'shell', responses: ['shell'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1500, supports: {}, scored: true },
      ],
    }), { name: 'tr2.json' });

    const html = reader.buildPrintableProgressTrackerHtml([...s1.sessions, ...s2.sessions]);
    expect(html).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).toContain('name="referrer" content="no-referrer"');
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(html).not.toMatch(/<svg[^>]*\sstyle=/i);
    expect(html).not.toContain('PrivateStudentAlpha');
    expect(html).not.toContain('PrivateStudentBeta');
    expect(html).toContain('Digraphs &lt;img src=x onerror=alert(1)&gt;');

    const tDom = new JSDOM(html);
    const tDoc = tDom.window.document;
    const rows = tDoc.querySelectorAll('[data-st-tracker-row]');
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain('Learner 1');
    expect(rows[1].textContent).toContain('Learner 2');
    expect(tDoc.querySelectorAll('[data-st-status="mastered"]').length).toBeGreaterThanOrEqual(2);
    expect(tDoc.querySelectorAll('[data-st-status="practicing"]').length).toBeGreaterThanOrEqual(1);
    expect(tDoc.querySelectorAll('[data-st-status="reteach"]').length).toBeGreaterThanOrEqual(1);
    expect(rows[0].querySelectorAll('[data-st-tracker-wk]')).toHaveLength(4);
    expect(html).toContain('Wk 1');
    expect(html).toContain('Wk 4');
  });

  it('wires Print Mastery Tracker (.html) in Results Reader and honors active Wave 16 filters', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const p1 = storyTrailJson({
      learner: 'CedarPrivateName',
      sessionId: 'st-ui-tr-1',
      items: [
        { n: 1, itemId: 'i1', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3000, supports: { hint: 1 }, scored: true },
      ],
    });
    const p2 = storyTrailJson({
      learner: 'MaplePrivateName',
      sessionId: 'st-ui-tr-2',
      packet: { id: 'story-trail-math-2104', version: 'seed-2104', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-2104',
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

    // Filter to math only -> tracker reflects ONLY the 1 math learner & skill
    const subjSel = doc.querySelector('[data-st-filter-subject="1"]');
    subjSel.value = 'math';
    subjSel.dispatchEvent(new window.Event('change'));

    const trBtn = doc.querySelector('[data-st-print-tracker="1"]');
    expect(trBtn).not.toBeNull();
    expect(trBtn.textContent).toContain('Print Mastery Tracker (.html)');
    trBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-mastery-tracker-\d{4}-\d{2}-\d{2}\.html$/);
    const html = await downloads[0].blob.text();
    expect(html).toContain('8 + 5');
    expect(html).not.toContain('shell');
    expect(html).not.toContain('CedarPrivateName');
    expect(html).not.toContain('MaplePrivateName');
  });

  it('wires Print Roll & Read (.html) in Teacher Setup with 6 dice columns, 30 deterministic cells, rules, and XSS/PII safety', async () => {
    const { doc, window, downloads } = mountTeacherPage();
    expect(typeof window.__stBuildPrintableRollAndReadHtml).toBe('function');

    doc.getElementById('st-title').value = 'Roll Deck <img src=x onerror=alert(1)>';
    doc.getElementById('st-learner').value = 'PrivateCodeName21';
    doc.getElementById('st-words').value = 'sunset, rabbit, ship, thin, chat, pond';

    const rrBtn = doc.querySelector('[data-st-print-roll-read="1"]');
    expect(rrBtn).not.toBeNull();
    expect(rrBtn.textContent).toContain('Print Roll & Read (.html)');
    rrBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-roll-and-read-.*-\d{4}-\d{2}-\d{2}\.html$/);
    const rrHtml = await downloads[0].blob.text();

    // Strict CSP, offline, zero script / event / inline SVG style / zero PII
    expect(rrHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(rrHtml).toContain('name="referrer" content="no-referrer"');
    expect(rrHtml).not.toMatch(/<script\b/i);
    expect(rrHtml).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(rrHtml).not.toMatch(/<svg[^>]*\sstyle=/i);
    expect(rrHtml).toContain('Roll Deck &lt;img src=x onerror=alert(1)&gt;');
    expect(rrHtml).not.toContain('PrivateCodeName21');

    const rDom = new JSDOM(rrHtml);
    const rDoc = rDom.window.document;
    const cols = [...rDoc.querySelectorAll('[data-st-roll-col]')];
    expect(cols).toHaveLength(6);
    expect(rDoc.querySelectorAll('[data-st-roll-cell]')).toHaveLength(30);
    expect(cols[0].textContent).toContain('⚀ 1');
    expect(cols[5].textContent).toContain('⚅ 6');
    expect(rDoc.querySelector('[data-st-roll-rules="1"]').querySelectorAll('li')).toHaveLength(3);

    // Deterministic reproducibility
    const detA = window.__stBuildPrintableRollAndReadHtml({ subject: 'phonics', title: 'Same', words: 'sunset, rabbit, ship, thin, chat, pond', seed: 'rr-seed-1' });
    const detB = window.__stBuildPrintableRollAndReadHtml({ subject: 'phonics', title: 'Same', words: 'sunset, rabbit, ship, thin, chat, pond', seed: 'rr-seed-1' });
    expect(detA).toBe(detB);
  });
});
