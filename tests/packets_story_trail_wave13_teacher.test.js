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
    packet: { id: 'story-trail-phonics-1301', version: 'seed-1301', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-1301',
    revision: 'seed-1301',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'RiverFox',
    startedAt: '2026-12-30T10:00:00.000Z',
    finishedAt: '2026-12-30T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave13-1',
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

describe('Story Trail Wave 13 — UDL Supports Fidelity Log & Teacher Setup Share Code', () => {
  it('builds a strict-CSP, XSS-safe, zero-PII UDL Accommodations & Supports Usage Log', async () => {
    const r1 = await reader.read(storyTrailJson({
      learner: 'PrivateStudentOne',
      sessionId: 'st-udl-1',
      trailMeta: {
        step: 3,
        cpaFade: false,
        udl: { readAloud: true, slowAudio: true, focusGuide: true, vowelTint: true, calm: true, highContrast: true },
      },
      items: [
        { n: 1, itemId: 'u1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
        { n: 2, itemId: 'u2', activity: 'orthography', word: 'thin', target: 'thin', responses: ['fin'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3400, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'u1.json' });

    const r2 = await reader.read(storyTrailJson({
      learner: 'PrivateStudentTwo',
      sessionId: 'st-udl-2',
      packet: { id: 'story-trail-math-1302', version: 'seed-1302', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-1302',
      lessonTitle: 'Bridge to 10',
      trailMeta: {
        step: 5,
        cpaFade: true,
        udl: { readAloud: true, switchScan: true, duskMode: true },
      },
      items: [
        { n: 1, itemId: 'm1', activity: 'math_rehearsal', word: '8 + 5', target: '13', responses: ['13'], attempts: 1, firstTry: true, correct: true, done: true, ms: 2000, supports: {}, scored: true },
      ],
    }), { name: 'u2.json' });

    const html = reader.buildPrintableUdlSupportsLogHtml([...r1.sessions, ...r2.sessions], {
      programLabel: 'Tier 2 Reading <img src=x onerror=alert(1)>',
    });

    expect(html).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).toContain('name="referrer" content="no-referrer"');
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(html).not.toContain('PrivateStudentOne');
    expect(html).not.toContain('PrivateStudentTwo');
    expect(html).toContain('Tier 2 Reading &lt;img src=x onerror=alert(1)&gt;');

    // All 9 support rows present with accurate counts
    expect(html).toContain('data-st-udl-row="readAloud"');
    expect(html).toContain('Read-aloud / Kokoro voice</td><td>2 / 2</td><td>100%</td><td>75%</td>');
    expect(html).toContain('data-st-udl-row="slowAudio"');
    expect(html).toContain('0.8× Slower Pace</td><td>1 / 2</td><td>50%</td><td>50%</td>');
    expect(html).toContain('data-st-udl-row="cpaFade"');
    expect(html).toContain('CPA Math Fade</td><td>1 / 2</td><td>50%</td><td>100%</td>');
    expect(html).toContain('data-st-udl-row="calmOrDusk"');
    expect(html).toContain('Warm Dusk / Calm Theme</td><td>2 / 2</td><td>100%</td><td>75%</td>');
    expect(html).toContain('data-st-udl-row="highContrast"');
    expect(html).toContain('data-st-udl-row="hintsOrModels"');
    expect(html).toContain('Show Me How / Hints</td><td>1 / 2</td><td>50%</td><td>50%</td>');

    // Graceful empty fallback
    const emptyHtml = reader.buildPrintableUdlSupportsLogHtml([]);
    expect(emptyHtml).toContain("script-src 'none'");
    expect(emptyHtml).toContain('No Story Trail sessions loaded yet');
  });

  it('wires Print UDL Supports Log (.html) button in Results Reader and downloads strict-CSP log', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const payload = storyTrailJson({
      learner: 'HiddenJay',
      sessionId: 'st-ui-udl-1',
      trailMeta: { udl: { readAloud: true, vowelTint: true } },
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
      ],
    });
    const enc = new TextEncoder();
    const fileInput = doc.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      value: [{ name: 'jay.json', size: payload.length, _bytes: enc.encode(payload) }],
      configurable: true,
    });
    fileInput.dispatchEvent(new window.Event('change'));
    await new Promise((r) => setTimeout(r, 120));
    const showBtn = doc.getElementById('show-results');
    if (showBtn && !showBtn.hidden) showBtn.click();
    await new Promise((r) => setTimeout(r, 40));

    const udlBtn = doc.querySelector('[data-st-print-udl-log="1"]');
    expect(udlBtn).not.toBeNull();
    expect(udlBtn.textContent).toContain('Print UDL Supports Log (.html)');
    udlBtn.click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-udl-supports-log-.*\.html$/);
    const logHtml = await downloads[0].blob.text();
    expect(logHtml).toContain("script-src 'none'");
    expect(logHtml).toContain('Story Trail UDL Accommodations &amp; Supports Fidelity Log');
    expect(logHtml).not.toContain('HiddenJay');
  });

  it('encodes, validates, rejects malformed/XSS codes, and round-trips Story Trail setup codes via UI controls', () => {
    const { doc, window } = mountTeacherPage();
    expect(typeof window.__stEncodeSetupCode).toBe('function');
    expect(typeof window.__stDecodeSetupCode).toBe('function');

    // Encode with PII learner field -> must NOT appear in decoded payload
    const code = window.__stEncodeSetupCode({
      subject: 'math',
      title: 'Bridge Facts',
      words: '8 + 5, 7 + 6, 9 + 4',
      seed: 'bridge-9',
      learner: 'PrivateStudentSecret',
      companion: 'fern',
      classicMechanics: true,
      defaultUdl: { readAloud: true, slowAudio: true, audioRate: 0.8, cpaFade: true },
    });
    expect(code.startsWith('ST1:')).toBe(true);
    expect(code).not.toContain('PrivateStudentSecret');

    const decoded = window.__stDecodeSetupCode(code);
    expect(decoded).not.toBeNull();
    expect(decoded.subject).toBe('math');
    expect(decoded.title).toBe('Bridge Facts');
    expect(decoded.words).toBe('8 + 5, 7 + 6, 9 + 4');
    expect(decoded.seed).toBe('bridge-9');
    expect(decoded.companion).toBe('fern');
    expect(decoded.classicMechanics).toBe(true);
    expect(decoded.defaultUdl).toEqual({ readAloud: true, slowAudio: true, audioRate: 0.8, cpaFade: true });
    expect(decoded.learner).toBeUndefined();

    // Reject malformed, bad prefix, XSS/script, and oversized payloads safely
    expect(window.__stDecodeSetupCode('')).toBeNull();
    expect(window.__stDecodeSetupCode('NOTST1:abc')).toBeNull();
    expect(window.__stDecodeSetupCode('ST1:!!!invalid!!!')).toBeNull();
    expect(window.__stDecodeSetupCode('ST1:' + 'A'.repeat(5000))).toBeNull();
    const xssCode = 'ST1:' + window.btoa(JSON.stringify({ v: 1, s: 'phonics', t: '<script>alert(1)</script>', w: 'cat, dog' }));
    expect(window.__stDecodeSetupCode(xssCode)).toBeNull();

    // UI round-trip: Copy Setup Code -> mutate form -> Import Setup Code -> restores form & live preview counter
    const copyBtn = doc.querySelector('[data-st-copy-setup-code="1"]');
    const importBtn = doc.querySelector('[data-st-import-setup-code="1"]');
    const codeInput = doc.querySelector('[data-st-setup-code-input="1"]');
    expect(copyBtn).not.toBeNull();
    expect(importBtn).not.toBeNull();
    expect(codeInput).not.toBeNull();

    doc.getElementById('st-subject').value = 'phonics';
    doc.getElementById('st-title').value = 'Shared Station List';
    doc.getElementById('st-words').value = 'shell, chin, thin, shop';
    doc.getElementById('st-seed').value = 'share-13';
    doc.querySelector('[data-st-accom-toggle="vowelTint"]').click();

    copyBtn.click();
    const uiCode = codeInput.value;
    expect(uiCode.startsWith('ST1:')).toBe(true);

    // Mutate form to something completely different
    doc.getElementById('st-title').value = 'Other Title';
    doc.getElementById('st-words').value = 'cat, bat';
    doc.getElementById('st-words').dispatchEvent(new window.Event('input'));
    expect(doc.querySelector('[data-st-import-preview="1"]').getAttribute('data-st-valid-count')).toBe('2');

    // Import back
    codeInput.value = uiCode;
    importBtn.click();
    expect(doc.getElementById('st-title').value).toBe('Shared Station List');
    expect(doc.getElementById('st-words').value).toBe('shell, chin, thin, shop');
    expect(doc.getElementById('st-seed').value).toBe('share-13');
    expect(doc.querySelector('[data-st-import-preview="1"]').getAttribute('data-st-valid-count')).toBe('4');
    expect(doc.getElementById('st-teacher-status').textContent).toContain('Imported Story Trail setup');
  });
});
