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
    packet: { id: 'story-trail-phonics-1401', version: 'seed-1401', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-1401',
    revision: 'seed-1401',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'RiverFox',
    startedAt: '2026-12-20T10:00:00.000Z',
    finishedAt: '2026-12-20T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave14-1',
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

describe('Story Trail Wave 14 — Whole-Class PLC Overview & Instant 59-Preset Search Filter', () => {
  it('builds a strict-CSP, XSS-safe, zero-PII whole-class PLC data overview with anonymous seats and class averages', async () => {
    // Learner 1: 2 chronological sessions (50% -> 100%, Improving +50%)
    const l1a = await reader.read(storyTrailJson({
      learner: 'PrivateStudentOne',
      sessionId: 'st-plc-1a',
      startedAt: '2026-12-20T09:00:00.000Z',
      finishedAt: '2026-12-20T09:03:00.000Z',
      trailMeta: { udl: { readAloud: true, slowAudio: true } },
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
        { n: 2, itemId: 'p2', activity: 'orthography', word: 'thin', target: 'thin', responses: ['fin'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3400, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'l1a.json' });

    const l1b = await reader.read(storyTrailJson({
      learner: 'PrivateStudentOne',
      sessionId: 'st-plc-1b',
      startedAt: '2026-12-28T09:00:00.000Z',
      finishedAt: '2026-12-28T09:03:00.000Z',
      trailMeta: { udl: { readAloud: true } },
      items: [
        { n: 1, itemId: 'p3', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
        { n: 2, itemId: 'p4', activity: 'orthography', word: 'thin', target: 'thin', responses: ['thin'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1700, supports: {}, scored: true },
      ],
    }), { name: 'l1b.json' });

    // Learner 2: 1 math session (100% independent -> Stretch Transfer, Baseline)
    const l2 = await reader.read(storyTrailJson({
      learner: 'PrivateStudentTwo',
      sessionId: 'st-plc-2',
      packet: { id: 'story-trail-math-1402', version: 'seed-1402', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-1402',
      lessonTitle: 'Bridge to 10',
      trailMeta: { cpaFade: true },
      items: [
        { n: 1, itemId: 'm1', activity: 'math_rehearsal', word: '8 + 5', target: '13', responses: ['13'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
      ],
    }), { name: 'l2.json' });

    const html = reader.buildPrintableClassOverviewHtml(
      [...l1b.sessions, ...l1a.sessions, ...l2.sessions],
      { meetingLabel: 'Grade 2 PLC <img src=x onerror=alert(1)>' }
    );

    expect(html).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).toContain('name="referrer" content="no-referrer"');
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(html).not.toContain('PrivateStudentOne');
    expect(html).not.toContain('PrivateStudentTwo');
    expect(html).toContain('Grade 2 PLC &lt;img src=x onerror=alert(1)&gt;');

    // Anonymous seats, trends, tiers, and class summary footer
    expect(html).toContain('data-st-class-row="1"');
    expect(html).toContain('data-st-class-row="2"');
    expect(html).toContain('Learner 1');
    expect(html).toContain('Learner 2');
    expect(html).toContain('Improving (+50%)');
    expect(html).toContain('Baseline');
    expect(html).toContain('Foundations Reteach');
    expect(html).toContain('Stretch Transfer');
    expect(html).toContain('Class Summary (2)');
    expect(html).toContain('88% avg');

    // Graceful empty fallback
    const emptyHtml = reader.buildPrintableClassOverviewHtml([]);
    expect(emptyHtml).toContain("script-src 'none'");
    expect(emptyHtml).toContain('No Story Trail sessions loaded yet');
  });

  it('wires Print Class Overview (.html) button in Results Reader and downloads strict-CSP overview', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const payload = storyTrailJson({
      learner: 'QuietFinch',
      sessionId: 'st-ui-plc-1',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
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

    const plcBtn = doc.querySelector('[data-st-print-class-overview="1"]');
    expect(plcBtn).not.toBeNull();
    expect(plcBtn.textContent).toContain('Print Class Overview (.html)');
    plcBtn.click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-class-overview-.*\.html$/);
    const plcHtml = await downloads[0].blob.text();
    expect(plcHtml).toContain("script-src 'none'");
    expect(plcHtml).toContain('Story Trail Whole-Class PLC Overview');
    expect(plcHtml).not.toContain('QuietFinch');
  });

  it('filters all 59 Teacher Setup presets live by label, group, key, or words, hides empty groups, and restores on clear', () => {
    const { doc, window } = mountTeacherPage();
    const searchEl = doc.querySelector('[data-st-preset-search="1"]');
    const countEl = doc.querySelector('[data-st-preset-search-count="1"]');
    const clearBtn = doc.querySelector('[data-st-preset-search-clear="1"]');
    expect(searchEl).not.toBeNull();
    expect(countEl).not.toBeNull();
    expect(clearBtn).not.toBeNull();

    expect(countEl.getAttribute('data-st-preset-total')).toBe('59');
    expect(countEl.getAttribute('data-st-preset-shown')).toBe('59');

    // Filter by preset key ('multDivInverse')
    searchEl.value = 'multDivInverse';
    searchEl.dispatchEvent(new window.Event('input'));
    expect(Number(countEl.getAttribute('data-st-preset-shown'))).toBe(1);
    expect(countEl.textContent).toContain('1 of 59');
    expect(doc.querySelector('[data-st-preset="multDivInverse"]').hidden).toBe(false);
    expect(doc.querySelector('[data-st-preset="cvc"]').hidden).toBe(true);
    // Empty .st-preset-group sections must be hidden
    const visibleGroups = [...doc.querySelectorAll('.st-preset-group')].filter((g) => !g.hidden);
    expect(visibleGroups.length).toBe(1);

    // Filter by 'fraction' -> surfaces fractions preset
    searchEl.value = 'fraction';
    searchEl.dispatchEvent(new window.Event('input'));
    expect(doc.querySelector('[data-st-preset="fractions"]').hidden).toBe(false);
    expect(clearBtn.disabled).toBe(false);

    // Clear restores all 59 presets and all groups
    clearBtn.click();
    expect(searchEl.value).toBe('');
    expect(countEl.getAttribute('data-st-preset-shown')).toBe('59');
    const hiddenPresets = [...doc.querySelectorAll('[data-st-preset]')].filter((b) => b.hidden);
    expect(hiddenPresets).toHaveLength(0);
    const hiddenGroups = [...doc.querySelectorAll('.st-preset-group')].filter((g) => g.hidden);
    expect(hiddenGroups).toHaveLength(0);
  });
});
