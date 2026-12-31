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
    packet: { id: 'story-trail-phonics-801', version: 'seed-801', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-801',
    revision: 'seed-801',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'RiverFox',
    startedAt: '2026-12-20T10:00:00.000Z',
    finishedAt: '2026-12-20T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave8-1',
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
  window.URL.createObjectURL = () => 'blob:mock';
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function () {};
  window.eval(read('packets_mailbox_lite_turnin.js'));
  window.eval(read('packets_di_example_builder.js'));
  window.eval(read('packets_story_trail.js'));
  window.eval(read('qrcode.js'));
  window.eval(read('packets-story-trail.js'));
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  return { dom, window, doc: window.document };
}

describe('Story Trail Wave 8 — Progress Reporting & Accommodation Quick-Preview', () => {
  it('orders sessions chronologically in buildStoryTrailTrendSummary and identifies grownItems without PII', async () => {
    // Pass later session first to verify chronological sorting
    const later = await reader.read(storyTrailJson({
      learner: 'PrivateChildOne',
      sessionId: 'st-trend-2',
      startedAt: '2026-12-28T09:00:00.000Z',
      finishedAt: '2026-12-28T09:04:00.000Z',
      items: [
        { n: 1, itemId: 't1', activity: 'blending', word: 'thin', target: 'thin', responses: ['thin'], attempts: 1, firstTry: true, correct: true, done: true, ms: 2000, supports: {}, scored: true },
        { n: 2, itemId: 't2', activity: 'orthography', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
      ],
    }), { name: 'later.json' });

    const earlier = await reader.read(storyTrailJson({
      learner: 'PrivateChildOne',
      sessionId: 'st-trend-1',
      startedAt: '2026-12-20T09:00:00.000Z',
      finishedAt: '2026-12-20T09:04:00.000Z',
      items: [
        { n: 1, itemId: 'e1', activity: 'blending', word: 'thin', target: 'thin', responses: ['fin'], attempts: 2, firstTry: false, correct: false, done: true, ms: 4200, supports: {}, scored: true },
        { n: 2, itemId: 'e2', activity: 'orthography', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
      ],
    }), { name: 'earlier.json' });

    const trend = reader.buildStoryTrailTrendSummary([...later.sessions, ...earlier.sessions]);
    expect(trend).not.toBeNull();
    expect(trend.totalSessions).toBe(2);
    expect(trend.points[0].label).toBe('2026-12-20');
    expect(trend.points[0].independentPct).toBe(50);
    expect(trend.points[1].label).toBe('2026-12-28');
    expect(trend.points[1].independentPct).toBe(100);
    expect(trend.deltaPct).toBe(50);
    expect(trend.grownItems.map((g) => g.item)).toEqual(['thin']);
    expect(JSON.stringify(trend)).not.toContain('PrivateChildOne');
    expect(reader.buildStoryTrailTrendSummary([])).toBeNull();
  });

  it('generates a strict-CSP, XSS-safe, zero-PII printable HTML progress report with inline SVG sparkline', async () => {
    const s1 = await reader.read(storyTrailJson({
      learner: 'HiddenStudentXYZ',
      sessionId: 'st-rep-1',
      finishedAt: '2026-12-20T10:00:00.000Z',
      items: [
        { n: 1, itemId: 'r1', activity: 'blending', word: '<img src=x onerror=alert(1)>', target: 'x', responses: ['y'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3000, supports: {}, scored: true },
        { n: 2, itemId: 'r2', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3200, supports: {}, scored: true },
      ],
    }), { name: 'rep1.json' });

    const s2 = await reader.read(storyTrailJson({
      learner: 'HiddenStudentABC',
      sessionId: 'st-rep-2',
      finishedAt: '2026-12-28T10:00:00.000Z',
      items: [
        { n: 1, itemId: 'r3', activity: 'blending', word: 'shell', target: 'shell', responses: ['shell'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
      ],
    }), { name: 'rep2.json' });

    const html = reader.buildPrintableStoryTrailReportHtml([...s1.sessions, ...s2.sessions]);
    expect(html).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    // Zero inline SVG style=
    const svgMatch = html.match(/<svg[\s\S]*?<\/svg>/i);
    expect(svgMatch).not.toBeNull();
    expect(svgMatch[0]).not.toMatch(/\sstyle\s*=/i);
    expect(svgMatch[0]).toContain('<polyline');
    expect(svgMatch[0]).toContain('<circle');
    // Escaped XSS payload & zero PII
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).not.toContain('HiddenStudentXYZ');
    expect(html).not.toContain('HiddenStudentABC');
    // Includes Growth Wins & Small-Group Snapshot
    expect(html).toContain('Growth Wins');
    expect(html).toContain('shell');
    expect(html).toContain('Small-Group Snapshot');
  });

  it('wires Print Progress Summary (.html) button beside Skill Matrix CSV in Results Reader', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const payload = storyTrailJson({
      learner: 'QuietFinch',
      sessionId: 'st-ui-prog-1',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'chin', target: 'chin', responses: ['shin'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3400, supports: {}, scored: true },
      ],
    });
    const enc = new TextEncoder();
    const fileInput = doc.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      value: [{ name: 'finch.json', size: payload.length, _bytes: enc.encode(payload) }],
      configurable: true,
    });
    fileInput.dispatchEvent(new window.Event('change'));
    await new Promise((r) => setTimeout(r, 120));
    const showBtn = doc.getElementById('show-results');
    if (showBtn && !showBtn.hidden) showBtn.click();
    await new Promise((r) => setTimeout(r, 40));

    const printBtn = doc.querySelector('[data-st-print-progress="1"]');
    expect(printBtn).not.toBeNull();
    expect(printBtn.textContent).toContain('Print Progress Summary (.html)');
    printBtn.click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-progress-summary-.*\.html$/);
    const reportHtml = await downloads[0].blob.text();
    expect(reportHtml).toContain("script-src 'none'");
    expect(reportHtml).not.toContain('QuietFinch');
  });

  it('toggles Calm, Warm Dusk, Vowel tint, Switch scan, and CPA math fade live from Teacher Setup Accommodation Quick-Preview Bar', () => {
    const { doc } = mountTeacherPage();
    const bar = doc.querySelector('[data-st-accom-preview="1"]');
    expect(bar).not.toBeNull();

    const toggles = [
      { key: 'calm', attr: 'data-st-calm', summary: 'Calm paper' },
      { key: 'duskMode', attr: 'data-st-dusk', summary: 'Warm dusk' },
      { key: 'vowelTint', attr: 'data-st-vowel-tint', summary: 'Vowel tint' },
      { key: 'switchScan', attr: 'data-st-switch-scan', summary: 'Switch scan' },
      { key: 'cpaFade', attr: 'data-st-cpa-fade', summary: 'CPA math fade' },
    ];

    const shell = doc.querySelector('.st-shell');
    expect(shell).not.toBeNull();

    for (const t of toggles) {
      const btn = bar.querySelector(`[data-st-accom-toggle="${t.key}"]`);
      expect(btn, `missing ${t.key} button`).not.toBeNull();
      expect(btn.getAttribute('aria-pressed')).toBe('false');
      btn.click();
      expect(btn.getAttribute('aria-pressed')).toBe('true');
      expect(shell.getAttribute(t.attr)).toBe('1');
      expect(doc.getElementById('st-export-summary').textContent).toContain(t.summary);
      // Toggle back off cleanly
      btn.click();
      expect(btn.getAttribute('aria-pressed')).toBe('false');
      expect(shell.getAttribute(t.attr)).toBe('0');
    }
  });
});
