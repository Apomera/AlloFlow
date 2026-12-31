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
    packet: { id: 'story-trail-phonics-1801', version: 'seed-1801', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-1801',
    revision: 'seed-1801',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'PrivateStudentOne',
    startedAt: '2026-12-20T10:00:00.000Z',
    finishedAt: '2026-12-20T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave18-1',
    ...overrides,
  });
}

function mountResultsPage() {
  const dom = new JSDOM(read('packets-results.html'), {
    url: 'http://127.0.0.1/packets-results.html',
    runScripts: 'outside-only',
  });
  const { window } = dom;
  window.URL.createObjectURL = () => 'blob:mock';
  window.URL.revokeObjectURL = () => {};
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
  return { dom, window, doc: window.document };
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

describe('Story Trail Wave 18 — First-vs-Latest Growth Snapshot & Hole-Punch Word Ring Cards', () => {
  it('computes chronological first-vs-latest skill growth with zero PII and graceful single-session fallback', async () => {
    expect(typeof reader.buildSkillGrowthComparison).toBe('function');

    // Empty fallback
    expect(reader.buildSkillGrowthComparison([])).toEqual({
      multiSessionLearners: 0,
      avgFirstPct: null,
      avgLatestPct: null,
      avgDeltaPct: 0,
      improvedCount: 0,
      steadyCount: 0,
      needsCheckCount: 0,
      rows: [],
    });

    // Learner 1 (Improved: 50% -> 100%, hints 1 -> 0) — pass LATER session first to verify chronological sort
    const l1Late = await reader.read(storyTrailJson({
      learner: 'PrivateStudentOne',
      sessionId: 'st-g-1b',
      startedAt: '2026-12-28T10:00:00.000Z',
      finishedAt: '2026-12-28T10:03:00.000Z',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1400, supports: {}, scored: true },
        { n: 2, itemId: 'p2', activity: 'blending', word: 'chat', target: 'chat', responses: ['chat'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1500, supports: {}, scored: true },
      ],
    }), { name: 'l1b.json' });
    const l1Early = await reader.read(storyTrailJson({
      learner: 'PrivateStudentOne',
      sessionId: 'st-g-1a',
      startedAt: '2026-12-20T10:00:00.000Z',
      finishedAt: '2026-12-20T10:03:00.000Z',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
        { n: 2, itemId: 'p2', activity: 'blending', word: 'chat', target: 'chat', responses: ['cat', 'chat'], attempts: 2, firstTry: false, correct: true, done: true, ms: 2600, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'l1a.json' });

    // Single-session only check -> graceful zeroed fallback
    const singleFallback = reader.buildSkillGrowthComparison(l1Early.sessions);
    expect(singleFallback.multiSessionLearners).toBe(0);
    expect(singleFallback.rows).toEqual([]);

    // Learner 2 (Steady: 100% -> 100%, hints 0 -> 0)
    const l2Early = await reader.read(storyTrailJson({
      learner: 'PrivateStudentTwo',
      sessionId: 'st-g-2a',
      startedAt: '2026-12-21T10:00:00.000Z',
      finishedAt: '2026-12-21T10:03:00.000Z',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'thin', target: 'thin', responses: ['thin'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1500, supports: {}, scored: true },
      ],
    }), { name: 'l2a.json' });
    const l2Late = await reader.read(storyTrailJson({
      learner: 'PrivateStudentTwo',
      sessionId: 'st-g-2b',
      startedAt: '2026-12-29T10:00:00.000Z',
      finishedAt: '2026-12-29T10:03:00.000Z',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'thin', target: 'thin', responses: ['thin'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1400, supports: {}, scored: true },
      ],
    }), { name: 'l2b.json' });

    // Learner 3 (Needs Check: 100% -> 50%, hints 0 -> 1)
    const l3Early = await reader.read(storyTrailJson({
      learner: 'PrivateStudentThree',
      sessionId: 'st-g-3a',
      startedAt: '2026-12-22T10:00:00.000Z',
      finishedAt: '2026-12-22T10:03:00.000Z',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
        { n: 2, itemId: 'p2', activity: 'blending', word: 'shop', target: 'shop', responses: ['shop'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
      ],
    }), { name: 'l3a.json' });
    const l3Late = await reader.read(storyTrailJson({
      learner: 'PrivateStudentThree',
      sessionId: 'st-g-3b',
      startedAt: '2026-12-29T11:00:00.000Z',
      finishedAt: '2026-12-29T11:03:00.000Z',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
        { n: 2, itemId: 'p2', activity: 'blending', word: 'shop', target: 'shop', responses: ['sop'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3100, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'l3b.json' });

    // Learner 4 (Single session only — should not count toward multiSessionLearners)
    const l4Only = await reader.read(storyTrailJson({
      learner: 'PrivateStudentFour',
      sessionId: 'st-g-4a',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'wish', target: 'wish', responses: ['wish'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
      ],
    }), { name: 'l4a.json' });

    const allSessions = [
      ...l1Late.sessions, ...l1Early.sessions,
      ...l2Early.sessions, ...l2Late.sessions,
      ...l3Early.sessions, ...l3Late.sessions,
      ...l4Only.sessions,
    ];
    const cmp = reader.buildSkillGrowthComparison(allSessions);
    expect(cmp.multiSessionLearners).toBe(3);
    expect(cmp.improvedCount).toBe(1);
    expect(cmp.steadyCount).toBe(1);
    expect(cmp.needsCheckCount).toBe(1);
    expect(cmp.avgFirstPct).toBe(83); // Math.round((50 + 100 + 100) / 3)
    expect(cmp.avgLatestPct).toBe(83); // Math.round((100 + 100 + 50) / 3)
    expect(cmp.avgDeltaPct).toBe(0);
    expect(cmp.rows).toHaveLength(3);
    expect(cmp.rows[0]).toMatchObject({
      seatLabel: 'Learner 1',
      firstPct: 50,
      latestPct: 100,
      deltaPct: 50,
      firstHints: 1,
      latestHints: 0,
      hintDelta: -1,
      status: 'improved',
    });
    expect(cmp.rows[1]).toMatchObject({ seatLabel: 'Learner 2', deltaPct: 0, status: 'steady' });
    expect(cmp.rows[2]).toMatchObject({ seatLabel: 'Learner 3', firstPct: 100, latestPct: 50, deltaPct: -50, status: 'needs_check' });

    const serialized = JSON.stringify(cmp);
    expect(serialized).not.toContain('PrivateStudentOne');
    expect(serialized).not.toContain('PrivateStudentTwo');
    expect(serialized).not.toContain('PrivateStudentThree');
    expect(serialized).not.toContain('PrivateStudentFour');
  });

  it('renders DOM-only First-vs-Latest Growth Snapshot strip in Results Reader and honors active Wave 16 filters', async () => {
    const { doc, window } = mountResultsPage();
    const p1Early = storyTrailJson({
      learner: 'CedarPrivateName',
      sessionId: 'st-ui-g-1a',
      startedAt: '2026-12-20T10:00:00.000Z',
      finishedAt: '2026-12-20T10:03:00.000Z',
      items: [
        { n: 1, itemId: 'i1', activity: 'blending', word: 'shell', target: 'shell', responses: ['shell'], attempts: 1, firstTry: true, correct: true, done: true, ms: 2000, supports: {}, scored: true },
        { n: 2, itemId: 'i2', activity: 'blending', word: 'chin', target: 'chin', responses: ['sin', 'chin'], attempts: 2, firstTry: false, correct: true, done: true, ms: 2600, supports: { hint: 1 }, scored: true },
      ],
    });
    const p1Late = storyTrailJson({
      learner: 'CedarPrivateName',
      sessionId: 'st-ui-g-1b',
      startedAt: '2026-12-28T10:00:00.000Z',
      finishedAt: '2026-12-28T10:03:00.000Z',
      items: [
        { n: 1, itemId: 'i1', activity: 'blending', word: 'shell', target: 'shell', responses: ['shell'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
        { n: 2, itemId: 'i2', activity: 'blending', word: 'chin', target: 'chin', responses: ['chin'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1700, supports: {}, scored: true },
      ],
    });
    const p2Math = storyTrailJson({
      learner: 'MaplePrivateName',
      sessionId: 'st-ui-g-2a',
      packet: { id: 'story-trail-math-1804', version: 'seed-1804', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-1804',
      lessonTitle: 'Bridge to 10',
      items: [
        { n: 1, itemId: 'm1', activity: 'math_rehearsal', word: '8 + 5', target: '13', responses: ['13'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
      ],
    });

    const enc = new TextEncoder();
    const fileInput = doc.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      value: [
        { name: 'cedar1.json', size: p1Early.length, _bytes: enc.encode(p1Early) },
        { name: 'cedar2.json', size: p1Late.length, _bytes: enc.encode(p1Late) },
        { name: 'maple1.json', size: p2Math.length, _bytes: enc.encode(p2Math) },
      ],
      configurable: true,
    });
    fileInput.dispatchEvent(new window.Event('change'));
    await new Promise((r) => setTimeout(r, 120));
    const showBtn = doc.getElementById('show-results');
    if (showBtn && !showBtn.hidden) showBtn.click();
    await new Promise((r) => setTimeout(r, 40));

    const strip = doc.querySelector('[data-st-growth-snapshot="1"]');
    expect(strip).not.toBeNull();
    expect(strip.textContent).toContain('First-vs-Latest Growth Snapshot');
    expect(strip.textContent).toContain('50% → 100% (+50 pts)');
    expect(strip.textContent).toContain('1 improved');
    expect(strip.textContent).toContain('Learner 1');
    expect(strip.textContent).not.toContain('CedarPrivateName');
    expect(strip.textContent).not.toContain('MaplePrivateName');

    // Filter to math (only 1 single-session learner) -> growth strip hides cleanly
    const subjSel = doc.querySelector('[data-st-filter-subject="1"]');
    subjSel.value = 'math';
    subjSel.dispatchEvent(new window.Event('change'));
    expect(doc.querySelector('[data-st-growth-snapshot="1"]')).toBeNull();

    // Reset filter -> growth strip reappears
    doc.querySelector('[data-st-filter-reset="1"]').click();
    expect(doc.querySelector('[data-st-growth-snapshot="1"]')).not.toBeNull();
  });

  it('wires Print Word Ring Cards (.html) in Teacher Setup with strict CSP, 3x4 punch-hole cards, and XSS/PII safety', async () => {
    const { doc, window, downloads } = mountTeacherPage();
    expect(typeof window.__stBuildPrintableWordRingHtml).toBe('function');

    doc.getElementById('st-title').value = 'Ring Deck <img src=x onerror=alert(1)>';
    doc.getElementById('st-learner').value = 'PrivateCodeName88';
    doc.getElementById('st-words').value = 'sunset, rabbit, ship, thin';

    const ringBtn = doc.querySelector('[data-st-print-word-ring="1"]');
    expect(ringBtn).not.toBeNull();
    expect(ringBtn.textContent).toContain('Print Word Ring Cards (.html)');
    ringBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-word-ring-.*-\d{4}-\d{2}-\d{2}\.html$/);
    const ringHtml = await downloads[0].blob.text();

    // Strict CSP, offline, zero script / event / inline SVG style / zero PII
    expect(ringHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(ringHtml).toContain('name="referrer" content="no-referrer"');
    expect(ringHtml).not.toMatch(/<script\b/i);
    expect(ringHtml).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(ringHtml).not.toMatch(/<svg[^>]*\sstyle=/i);
    expect(ringHtml).toContain('Ring Deck &lt;img src=x onerror=alert(1)&gt;');
    expect(ringHtml).not.toContain('PrivateCodeName88');

    // 3x4 grid, corner punch-hole circle, and 4 cards matching items
    expect(ringHtml).toContain('grid-template-columns:repeat(3,1fr)');
    const ringDom = new JSDOM(ringHtml);
    const rDoc = ringDom.window.document;
    const cards = rDoc.querySelectorAll('[data-st-ring-card]');
    const holes = rDoc.querySelectorAll('.wr-hole');
    expect(cards).toHaveLength(4);
    expect(holes).toHaveLength(4);
    expect(cards[0].textContent).toContain('sunset');
    expect(cards[3].textContent).toContain('thin');
    expect(cards[0].querySelector('.wr-cue').textContent.length).toBeGreaterThan(2);
  });
});
