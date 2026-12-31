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
    packet: { id: 'story-trail-phonics-701', version: 'seed-701', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-701',
    revision: 'seed-701',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'RiverFox',
    startedAt: '2026-12-30T10:00:00.000Z',
    finishedAt: '2026-12-30T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave7-1',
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

describe('Story Trail Wave 7 — Skill Mastery Matrix & Formula-Safe CSV Export', () => {
  it('aggregates per-item stats sorted lowest independentPct first, tracks UDL usage, and excludes PII', async () => {
    const r1 = await reader.read(storyTrailJson({
      learner: 'SecretStudentOne',
      sessionId: 'st-m-1',
      trailMeta: {
        step: 3,
        cpaFade: false,
        udl: { readAloud: true, slowAudio: true, focusGuide: true, vowelTint: true, switchScan: false },
      },
      items: [
        { n: 1, itemId: 'i1', activity: 'blending', word: 'thin', target: 'thin', responses: ['fin'], attempts: 2, firstTry: false, correct: false, done: true, ms: 4200, supports: { hint: 1 }, scored: true },
        { n: 2, itemId: 'i2', activity: 'orthography', word: 'ship', target: 'ship', responses: ['chip', 'ship'], attempts: 2, firstTry: false, correct: true, done: true, ms: 3800, supports: {}, scored: true },
        { n: 3, itemId: 'i3', activity: 'blending', word: 'shop', target: 'shop', responses: ['shop'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
        { n: 4, itemId: 'i4', activity: 'blending', word: 'practiceword', target: 'practiceword', responses: ['wrong'], attempts: 2, firstTry: false, correct: false, done: true, ms: 900, supports: {}, scored: false, practice: true },
      ],
    }), { name: 's1.json' });

    const r2 = await reader.read(storyTrailJson({
      learner: 'SecretStudentTwo',
      sessionId: 'st-m-2',
      packet: { id: 'story-trail-math-702', version: 'seed-702', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-702',
      lessonTitle: 'Bridge to 10',
      trailMeta: {
        step: 5,
        cpaFade: true,
        udl: { readAloud: true, audioRate: 0.8, switchScan: true },
      },
      items: [
        { n: 1, itemId: 'm1', activity: 'math_rehearsal', word: '8 + 5', target: '13', responses: ['13'], attempts: 1, firstTry: true, correct: true, done: true, ms: 2500, supports: { model: 1 }, scored: true },
        { n: 2, itemId: 'm2', activity: 'math_rehearsal', word: '4 + 6', target: '10', responses: ['10'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
      ],
    }), { name: 's2.json' });

    // Also add a second phonics session hitting 'ship' independently so 'ship' becomes 50% independent (1/2)
    const r3 = await reader.read(storyTrailJson({
      learner: 'SecretStudentThree',
      sessionId: 'st-m-3',
      items: [
        { n: 1, itemId: 'i5', activity: 'orthography', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1700, supports: {}, scored: true },
      ],
    }), { name: 's3.json' });

    const sessions = [...r1.sessions, ...r2.sessions, ...r3.sessions];
    const matrix = reader.buildStoryTrailMasteryMatrix(sessions);
    expect(matrix).not.toBeNull();
    expect(matrix.totalSessions).toBe(3);
    expect(matrix.subjects).toEqual(['phonics', 'math']);

    // Verify UDL usage counts (and cleanSession preservation)
    expect(matrix.udlUsage).toEqual({
      readAloud: 2,
      slowAudio: 2,
      cpaFade: 1,
      focusGuide: 1,
      vowelTint: 1,
      switchScan: 1,
    });
    const cleaned = reader.cleanSession(r2.sessions[0]);
    expect(cleaned.trailUdl.cpaFade).toBe(true);
    expect(cleaned.trailUdl.switchScan).toBe(true);

    // Practice item excluded; sorted lowest independentPct first:
    // 'thin' (0%, missed=1), '8 + 5' (0%, supported=1), 'ship' (50%, 1/2), '4 + 6' (100%), 'shop' (100%)
    expect(matrix.rows.map((r) => r.item)).toEqual(['thin', '8 + 5', 'ship', '4 + 6', 'shop']);
    expect(matrix.rows[0]).toMatchObject({
      item: 'thin',
      subject: 'phonics',
      attempts: 1,
      independentCount: 0,
      retryCount: 0,
      supportedCount: 1,
      missedCount: 1,
      independentPct: 0,
    });
    expect(matrix.rows[2]).toMatchObject({
      item: 'ship',
      attempts: 2,
      independentCount: 1,
      retryCount: 1,
      missedCount: 0,
      independentPct: 50,
    });
    expect(JSON.stringify(matrix)).not.toContain('SecretStudent');
    expect(reader.buildStoryTrailMasteryMatrix([])).toBeNull();
  });

  it('exports RFC-4180 CSV with strict spreadsheet formula-injection neutralization and zero PII', () => {
    const syntheticMatrix = {
      totalSessions: 2,
      subjects: ['phonics'],
      udlUsage: { readAloud: 1, slowAudio: 0, cpaFade: 0, focusGuide: 0, vowelTint: 0, switchScan: 0 },
      rows: [
        { item: '=CMD("calc")', subject: 'phonics', strand: 'Hearing sounds', attempts: 2, independentCount: 0, retryCount: 1, supportedCount: 1, missedCount: 1, independentPct: 0 },
        { item: '+1+2', subject: 'math', strand: 'Math facts', attempts: 1, independentCount: 0, retryCount: 0, supportedCount: 0, missedCount: 1, independentPct: 0 },
        { item: '-5-3', subject: 'math', strand: 'Math facts', attempts: 1, independentCount: 0, retryCount: 0, supportedCount: 0, missedCount: 1, independentPct: 0 },
        { item: '@SUM(A1)', subject: 'vocab', strand: 'Vocabulary', attempts: 1, independentCount: 1, retryCount: 0, supportedCount: 0, missedCount: 0, independentPct: 100 },
        { item: '\tleadingTab', subject: 'phonics', strand: 'Spelling', attempts: 1, independentCount: 1, retryCount: 0, supportedCount: 0, missedCount: 0, independentPct: 100 },
        { item: '\rleadingCr', subject: 'phonics', strand: 'Spelling', attempts: 1, independentCount: 1, retryCount: 0, supportedCount: 0, missedCount: 0, independentPct: 100 },
        { item: 'alpha, "beta"', subject: 'vocab', strand: 'Vocabulary', attempts: 3, independentCount: 2, retryCount: 1, supportedCount: 0, missedCount: 0, independentPct: 67 },
      ],
    };

    const csv = reader.exportStoryTrailMatrixCsv(syntheticMatrix);
    const lines = csv.split('\r\n');
    expect(lines[0]).toBe('Item,Subject,Strand,Attempts,Independent,Retries,Supported,Missed,IndependentPct');
    expect(lines[1]).toBe('"\'=CMD(""calc"")",phonics,Hearing sounds,2,0,1,1,1,0');
    expect(lines[2]).toBe("'+1+2,math,Math facts,1,0,0,0,1,0");
    expect(lines[3]).toBe("'-5-3,math,Math facts,1,0,0,0,1,0");
    expect(lines[4]).toBe("'@SUM(A1),vocab,Vocabulary,1,1,0,0,0,100");
    expect(lines[5]).toBe("'\tleadingTab,phonics,Spelling,1,1,0,0,0,100");
    // '\rleadingCr' contains CR so it gets both formula-neutralized with leading ' and RFC-4180 quoted
    expect(csv).toContain('"\'\rleadingCr",phonics,Spelling,1,1,0,0,0,100');
    expect(csv).toContain('"alpha, ""beta""",vocab,Vocabulary,3,2,1,0,0,67');
  });

  it('renders Story Trail Skill Mastery Matrix card in Results Reader (capped at 25 visible rows) and downloads CSV on click', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const items30 = Array.from({ length: 30 }, (_, idx) => ({
      n: idx + 1,
      itemId: 'w-' + idx,
      activity: 'blending',
      word: `word${String(idx + 1).padStart(2, '0')}`,
      target: `word${String(idx + 1).padStart(2, '0')}`,
      responses: idx < 5 ? ['wrong'] : [`word${String(idx + 1).padStart(2, '0')}`],
      attempts: idx < 5 ? 2 : 1,
      firstTry: idx >= 5,
      correct: idx >= 5,
      done: true,
      ms: 2400,
      supports: idx === 0 ? { hint: 1 } : {},
      scored: true,
    }));
    const payload = storyTrailJson({
      learner: 'QuietHawk',
      sessionId: 'st-ui-matrix-1',
      trailMeta: { step: 2, udl: { readAloud: true, vowelTint: true } },
      items: items30,
    });
    const enc = new TextEncoder();
    const fileInput = doc.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      value: [{ name: 'hawk.json', size: payload.length, _bytes: enc.encode(payload) }],
      configurable: true,
    });
    fileInput.dispatchEvent(new window.Event('change'));
    await new Promise((r) => setTimeout(r, 120));
    const showBtn = doc.getElementById('show-results');
    if (showBtn && !showBtn.hidden) showBtn.click();
    await new Promise((r) => setTimeout(r, 40));

    const host = doc.querySelector('[data-st-mastery-matrix="1"]');
    expect(host).not.toBeNull();
    expect(host.hidden).toBe(false);
    expect(host.textContent).toContain('Story Trail Skill Mastery Matrix');
    expect(host.textContent).toContain('Showing top 25 priority items of 30 total');
    expect(host.textContent).toContain('Read aloud: 1');
    expect(host.textContent).toContain('Vowel tint: 1');
    expect(host.textContent).not.toContain('QuietHawk');

    const renderedRows = host.querySelectorAll('tbody tr');
    expect(renderedRows).toHaveLength(25);
    // First row is a 0% independent missed word
    expect(renderedRows[0].textContent).toContain('0%');

    const csvBtn = host.querySelector('[data-st-export-matrix-csv="1"]');
    expect(csvBtn).not.toBeNull();
    expect(csvBtn.textContent).toContain('Download Skill Matrix (.csv)');
    csvBtn.click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-skill-matrix-.*\.csv$/);
    const csvContent = await downloads[0].blob.text();
    expect(csvContent.startsWith('Item,Subject,Strand,Attempts,Independent,Retries,Supported,Missed,IndependentPct')).toBe(true);
    // Full 30 items exported in CSV (not truncated to 25)
    expect(csvContent.split('\r\n')).toHaveLength(31);
    expect(csvContent).not.toContain('QuietHawk');
  });
});
