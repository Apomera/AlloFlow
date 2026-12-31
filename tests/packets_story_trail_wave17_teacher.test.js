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
    packet: { id: 'story-trail-phonics-1701', version: 'seed-1701', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-1701',
    revision: 'seed-1701',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'PrivateStudentAlpha',
    startedAt: '2026-12-28T10:00:00.000Z',
    finishedAt: '2026-12-28T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave17-1',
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

describe('Story Trail Wave 17 — Formula-Safe Sessions CSV & 52-Sound Wall Desk Poster', () => {
  it('builds formula-safe, zero-PII RFC-4180 Sessions Summary CSV and header-only fallback on empty input', async () => {
    expect(typeof reader.buildStoryTrailSummaryCsv).toBe('function');

    const emptyCsv = reader.buildStoryTrailSummaryCsv([]);
    expect(emptyCsv).toBe('Learner Seat,Date,Subject,Companion,Trail Title,Independent %,Solved %,Hints,Models,UDL Supports');

    const r1 = await reader.read(storyTrailJson({
      learner: 'PrivateStudentAlpha',
      sessionId: 'st-csv-1',
      lessonTitle: '=CMD("calc"), +1+2',
      trailMeta: { companion: 'pip', udl: { readAloud: true, vowelTint: true } },
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
        { n: 2, itemId: 'p2', activity: 'orthography', word: 'chat', target: 'chat', responses: ['cat', 'chat'], attempts: 2, firstTry: false, correct: true, done: true, ms: 2600, supports: { hint: 1, model: 1 }, scored: true },
      ],
    }), { name: 'alpha1.json' });

    const r2 = await reader.read(storyTrailJson({
      learner: 'PrivateStudentAlpha',
      sessionId: 'st-csv-2',
      packet: { id: 'story-trail-math-1702', version: 'seed-1702', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-1702',
      lessonTitle: '@SUM(A1:A5)',
      trailMeta: { companion: 'bram', udl: { slowAudio: true, cpaFade: true } },
      items: [
        { n: 1, itemId: 'm1', activity: 'math_rehearsal', word: '8 + 5', target: '13', responses: ['13'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
      ],
    }), { name: 'alpha2.json' });

    const r3 = await reader.read(storyTrailJson({
      learner: 'PrivateStudentBeta',
      sessionId: 'st-csv-3',
      lessonTitle: '-5 +10',
      trailMeta: { visitor: 'mina', udl: { focusGuide: true } },
      items: [
        { n: 1, itemId: 'p3', activity: 'blending', word: 'thin', target: 'thin', responses: ['tin'], attempts: 1, firstTry: false, correct: false, done: true, ms: 2200, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'beta1.json' });

    const sessions = [...r1.sessions, ...r2.sessions, ...r3.sessions];
    const csv = reader.buildStoryTrailSummaryCsv(sessions);
    expect(csv).not.toContain('PrivateStudentAlpha');
    expect(csv).not.toContain('PrivateStudentBeta');

    const lines = csv.split('\r\n');
    expect(lines).toHaveLength(4);
    expect(lines[0]).toBe('Learner Seat,Date,Subject,Companion,Trail Title,Independent %,Solved %,Hints,Models,UDL Supports');

    // Row 1: Learner 1, formula-neutralized title with comma & quotes escaped per RFC-4180, 50% indep, 100% solved, 1 hint, 1 model
    expect(lines[1]).toContain('Learner 1,2026-12-28,phonics,pip,');
    expect(lines[1]).toContain('"\'=CMD(""calc""), +1+2"');
    expect(lines[1]).toContain(',50,100,1,1,');
    expect(lines[1]).toContain('Read aloud');
    expect(lines[1]).toContain('Vowel tint');

    // Row 2: Same learner stays Learner 1, @SUM formula neutralized
    expect(lines[2]).toContain('Learner 1,2026-12-28,math,bram,\'@SUM(A1:A5),100,100,0,0,');
    expect(lines[2]).toContain('0.8x pace');
    expect(lines[2]).toContain('CPA fade');

    // Row 3: Second learner gets Learner 2, leading minus formula neutralized
    expect(lines[3]).toContain('Learner 2,2026-12-28,phonics,mina,\'-5 +10,0,0,1,0,Focus guide');

    // Also verify leading tab / carriage return / plus formula neutralization
    const tabCsv = reader.buildStoryTrailSummaryCsv([
      { ...sessions[0], title: '\t=1+1' },
      { ...sessions[0], title: '\r+2+2' },
    ]);
    const tabLines = tabCsv.split('\r\n');
    expect(tabLines[1]).toContain("'=1+1");
    expect(tabLines[2]).toContain("'+2+2");
    // No cell ever starts unguarded with a spreadsheet formula trigger
    tabLines.slice(1).forEach((row) => {
      row.split(',').forEach((cell) => {
        expect(cell).not.toMatch(/^"?[=+\-@\t\r]/);
      });
    });
  });

  it('wires Export Sessions CSV (.csv) in Results Reader and honors active Wave 16 session filters', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const p1 = storyTrailJson({
      learner: 'CedarPrivateName',
      sessionId: 'st-ui-csv-1',
      lessonTitle: '=HYPERLINK("http://bad")',
      trailMeta: { companion: 'pip' },
      items: [
        { n: 1, itemId: 'i1', activity: 'blending', word: 'shell', target: 'shell', responses: ['shell'], attempts: 1, firstTry: true, correct: true, done: true, ms: 2000, supports: {}, scored: true },
      ],
    });
    const p2 = storyTrailJson({
      learner: 'MaplePrivateName',
      sessionId: 'st-ui-csv-2',
      packet: { id: 'story-trail-math-1704', version: 'seed-1704', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-1704',
      lessonTitle: 'Bridge to 10',
      trailMeta: { companion: 'bram' },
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

    // Apply Wave 16 filter to math only
    const subjSel = doc.querySelector('[data-st-filter-subject="1"]');
    expect(subjSel).not.toBeNull();
    subjSel.value = 'math';
    subjSel.dispatchEvent(new window.Event('change'));

    const csvBtn = doc.querySelector('[data-st-export-sessions-csv="1"]');
    expect(csvBtn).not.toBeNull();
    expect(csvBtn.textContent).toContain('Export Sessions CSV (.csv)');
    csvBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-sessions-summary-\d{4}-\d{2}-\d{2}\.csv$/);
    const csvText = await downloads[0].blob.text();
    const rows = csvText.split('\r\n');
    expect(rows).toHaveLength(2); // Header + 1 filtered math session
    expect(rows[0]).toBe('Learner Seat,Date,Subject,Companion,Trail Title,Independent %,Solved %,Hints,Models,UDL Supports');
    expect(rows[1]).toContain(',math,bram,Bridge to 10,100,100,0,0,');
    expect(csvText).not.toContain('CedarPrivateName');
    expect(csvText).not.toContain('MaplePrivateName');
    expect(csvText).not.toContain('HYPERLINK');
  });

  it('wires Print Sound Wall Poster (.html) in Teacher Setup with all 52 phonemes across 5 families and strict CSP', async () => {
    const { doc, window, downloads } = mountTeacherPage();
    expect(typeof window.__stBuildPrintableSoundWallPosterHtml).toBe('function');

    doc.getElementById('st-title').value = 'Sound Wall <img src=x onerror=alert(1)>';
    doc.getElementById('st-learner').value = 'PrivateCodeName55';

    const posterBtn = doc.querySelector('[data-st-print-sound-wall="1"]');
    expect(posterBtn).not.toBeNull();
    expect(posterBtn.textContent).toContain('Print Sound Wall Poster (.html)');
    posterBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-sound-wall-poster-\d{4}-\d{2}-\d{2}\.html$/);
    const posterHtml = await downloads[0].blob.text();

    // Security & offline privacy invariants
    expect(posterHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(posterHtml).toContain('name="referrer" content="no-referrer"');
    expect(posterHtml).not.toMatch(/<script\b/i);
    expect(posterHtml).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(posterHtml).not.toMatch(/<svg[^>]*\sstyle=/i);
    expect(posterHtml).toContain('Sound Wall &lt;img src=x onerror=alert(1)&gt;');
    expect(posterHtml).not.toContain('PrivateCodeName55');

    // Parse poster DOM to verify all 5 Science-of-Reading families & 52 phonemes
    const posterDom = new JSDOM(posterHtml);
    const pDoc = posterDom.window.document;
    const groups = pDoc.querySelectorAll('[data-st-sw-poster-group]');
    const tiles = pDoc.querySelectorAll('[data-st-sw-poster-tile]');
    expect(groups).toHaveLength(5);
    expect(tiles).toHaveLength(52);
    expect(posterHtml).toContain('Short Vowels &amp; Schwa');
    expect(posterHtml).toContain('Consonants');
    expect(posterHtml).toContain('Digraphs &amp; Consonant Teams');
    expect(posterHtml).toContain('Long Vowels &amp; Vowel Teams');
    expect(posterHtml).toContain('R-Controlled Vowels');
    expect(posterHtml).toContain('apple');
    expect(posterHtml).toContain('whale');
    expect(posterHtml).toContain('chair');
  });
});
