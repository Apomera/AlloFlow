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
    packet: { id: 'story-trail-phonics-1501', version: 'seed-1501', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-1501',
    revision: 'seed-1501',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'RiverFox',
    startedAt: '2026-12-30T10:00:00.000Z',
    finishedAt: '2026-12-30T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave15-1',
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

describe('Story Trail Wave 15 — 1-on-1 Student Conference Cards & 5-Day Weekly Trail Planner', () => {
  it('builds strict-CSP, XSS-safe, zero-PII 1-on-1 Student Conference Cards with strengths, helpers, and goal checkboxes', async () => {
    const r1 = await reader.read(storyTrailJson({
      learner: 'PrivateStudentOne',
      sessionId: 'st-conf-1',
      trailMeta: { udl: { readAloud: true, slowAudio: true, vowelTint: true } },
      items: [
        { n: 1, itemId: 'c1', activity: 'blending', word: 'shell', target: 'shell', responses: ['shell'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
        { n: 2, itemId: 'c2', activity: 'orthography', word: 'thin', target: 'thin', responses: ['fin'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3400, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'c1.json' });

    const r2 = await reader.read(storyTrailJson({
      learner: 'PrivateStudentTwo',
      sessionId: 'st-conf-2',
      packet: { id: 'story-trail-math-1502', version: 'seed-1502', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-1502',
      lessonTitle: 'Bridge to 10',
      trailMeta: { cpaFade: true },
      items: [
        { n: 1, itemId: 'm1', activity: 'math_rehearsal', word: '8 + 5', target: '13', responses: ['13'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
      ],
    }), { name: 'c2.json' });

    const html = reader.buildPrintableConferenceSheetHtml([...r1.sessions, ...r2.sessions], {
      conferenceNote: 'Mid-quarter check-in <img src=x onerror=alert(1)>',
    });

    expect(html).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).toContain('name="referrer" content="no-referrer"');
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(html).not.toContain('PrivateStudentOne');
    expect(html).not.toContain('PrivateStudentTwo');
    expect(html).toContain('Mid-quarter check-in &lt;img src=x onerror=alert(1)&gt;');

    // Both cards + required sections + write-in line + checkboxes
    expect(html).toContain('data-st-conference-card="1"');
    expect(html).toContain('data-st-conference-card="2"');
    expect(html).toContain('My Name: ________________');
    expect(html).toContain('What I&rsquo;m proud of');
    expect(html).toContain('Words or facts to practice next');
    expect(html).toContain('Helpers that work best for me');
    expect(html).toContain('My goal for next week');
    expect(html).toContain('&#9744;');
    expect(html).toContain('shell');
    expect(html).toContain('thin');
    expect(html).toContain('0.8× slower pacing');
    expect(html).toContain('visual-to-abstract CPA math fade');

    // Empty sessions graceful fallback
    const emptyHtml = reader.buildPrintableConferenceSheetHtml([]);
    expect(emptyHtml).toContain("script-src 'none'");
    expect(emptyHtml).toContain('No Story Trail sessions loaded yet');
  });

  it('wires Print Conference Cards (.html) button in Results Reader and downloads strict-CSP cards', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const payload = storyTrailJson({
      learner: 'HiddenWren',
      sessionId: 'st-ui-conf-1',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'shop', target: 'shop', responses: ['shop'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
      ],
    });
    const enc = new TextEncoder();
    const fileInput = doc.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      value: [{ name: 'wren.json', size: payload.length, _bytes: enc.encode(payload) }],
      configurable: true,
    });
    fileInput.dispatchEvent(new window.Event('change'));
    await new Promise((r) => setTimeout(r, 120));
    const showBtn = doc.getElementById('show-results');
    if (showBtn && !showBtn.hidden) showBtn.click();
    await new Promise((r) => setTimeout(r, 40));

    const confBtn = doc.querySelector('[data-st-print-conference="1"]');
    expect(confBtn).not.toBeNull();
    expect(confBtn.textContent).toContain('Print Conference Cards (.html)');
    confBtn.click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-conference-cards-.*\.html$/);
    const confHtml = await downloads[0].blob.text();
    expect(confHtml).toContain("script-src 'none'");
    expect(confHtml).toContain('My Story Trail Check-In');
    expect(confHtml).not.toContain('HiddenWren');
  });

  it('wires Print 5-Day Plan (.html) in Teacher Setup and generates a strict-CSP Mon-Fri instructional plan', async () => {
    const { doc, window, downloads } = mountTeacherPage();
    expect(typeof window.__stBuildPrintableWeeklyPlanHtml).toBe('function');

    doc.getElementById('st-title').value = 'Week 4 Digraphs <script>bad()</script>';
    doc.getElementById('st-learner').value = 'PrivateCodeName88';
    doc.querySelector('[data-st-accom-toggle="calm"]').click();
    doc.querySelector('[data-st-accom-toggle="cpaFade"]').click();

    const planBtn = doc.querySelector('[data-st-print-weekly-plan="1"]');
    expect(planBtn).not.toBeNull();
    expect(planBtn.textContent).toContain('Print 5-Day Plan (.html)');
    planBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-5-day-plan-.*\.html$/);
    const planHtml = await downloads[0].blob.text();
    expect(planHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(planHtml).toContain('name="referrer" content="no-referrer"');
    expect(planHtml).not.toMatch(/<script\b/i);
    expect(planHtml).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(planHtml).toContain('Week 4 Digraphs &lt;script&gt;bad()&lt;/script&gt;');
    expect(planHtml).toContain('Calm paper');
    expect(planHtml).toContain('CPA math fade');
    expect(planHtml).toContain('data-st-week-day="monday"');
    expect(planHtml).toContain('data-st-week-day="tuesday"');
    expect(planHtml).toContain('data-st-week-day="wednesday"');
    expect(planHtml).toContain('data-st-week-day="thursday"');
    expect(planHtml).toContain('data-st-week-day="friday"');
    expect(planHtml).toContain('Listening Room &amp; Storybook');
    expect(planHtml).toContain('Review Garden &amp; Keepsake Zine');
    expect(planHtml).not.toContain('PrivateCodeName88');
  });
});
