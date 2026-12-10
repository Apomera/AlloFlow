// @vitest-environment jsdom
// Wave 133 (2026-12-03):
// - Live MTSS Screening Huddle panel & heading filtered-subgroup parity (preserving whole-class cutpoints)
// - Filtered-subgroup timed-check median cards (#middles) and Copy class summary medians (respecting MIN_GROUP)
// - Filtered-subgroup cues on Copy class summary status and Conference Handouts .zip button + SHA-256 mirrors
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const sha256 = (absPath) => createHash('sha256').update(readFileSync(absPath)).digest('hex');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

async function until(fn, timeoutMs = 4500) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 20));
  }
  return fn();
}

function mountResults() {
  const html = read('packets-results.html');
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: 'https://packets.test/packets-results.html',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  openWindows.push(w);
  let copiedText = '';
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: async (txt) => { copiedText = String(txt || ''); } },
  });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = () => 'blob:w133';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  for (const s of ['packets_zip.js', 'packets_docx.js', ...scripts]) {
    if (!s || /^https?:/i.test(s) || /^vendor\//i.test(s)) continue;
    w.eval(read(s));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, getCopied: () => copiedText, resetCopied: () => { copiedText = ''; } };
}

function makeTimedCheckCsv(w, name, idx, dcpmScore) {
  const sid = `w133-s-${idx}`;
  const header = '"format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag","digits_correct","digits_possible"';
  const rows = [header];
  const nItems = 20;
  const nOk = Math.min(nItems, Math.max(0, Math.round(dcpmScore))); // 2 digits/item over 120s (2 min) => dcpm === nOk
  for (let i = 1; i <= nItems; i++) {
    const ok = i <= nOk ? 1 : 0;
    rows.push(`"alloflow-packet-result/1","${sid}","math-computation-g2","r5a3c2e10","A","check","${name}","2026-12-03T09:00:00-05:00","2026-12-03T09:02:00-05:00","120","${i}","math_computation-${i - 1}","math_computation","Math Fluency","1","10 + ${i}","${10 + i}","${ok ? 10 + i : 0}","${ok}","${ok}","1","6000","","","${ok ? 2 : 0}","2"`);
  }
  rows.push(`"#summary","${sid}","items_given=${nItems}","attempted=${nItems}","correct=${nOk}","first_try=${nOk}","accuracy_pct=${Math.round((nOk / nItems) * 100)}","attempt=1","title=Math Fluency check (2A)"`);
  rows.push(`"#score","${sid}","measure=math_dcpm","score=${nOk}","score_unit=digits_correct_per_minute","digits_correct=${nOk * 2}","digits_possible=${nItems * 2}","items_correct=${nOk}","items_attempted=${nItems}","time_limit_s=120","elapsed_s=120","hidden_s=0","completion=time","prorated=0","scoring_version=3","form_version=2","attempt=1","flags="`);
  return new w.File([rows.join('\n') + '\n'], `Math-Fluency-check-2A__${name}__2026-12-03.csv`, { type: 'text/csv' });
}

describe('Wave 133: Live MTSS Huddle, Timed-Check Medians, & Button Cues Filtered-Subgroup Parity', () => {
  it('syncs #middles, #group-mtss-host, Copy class summary medians/status, and #export-all-student-docx with active subgroup filters and verifies SHA-256 mirrors', async () => {
    const ctx = mountResults();
    const { w, d } = ctx;

    // 5 Amber students (dcpm 12, 14, 16, 18, 20 -> median 16) + 5 Cedar students (dcpm 2, 4, 6, 8, 10 -> whole-class median 11)
    const specs = [
      ['Amber1', 12], ['Amber2', 14], ['Amber3', 16], ['Amber4', 18], ['Amber5', 20],
      ['Cedar1', 2], ['Cedar2', 4], ['Cedar3', 6], ['Cedar4', 8], ['Cedar5', 10],
    ];
    const files = specs.map(([nm, sc], idx) => makeTimedCheckCsv(w, nm, idx + 1, sc));
    const fIn = d.getElementById('files');
    Object.defineProperty(fIn, 'files', { configurable: true, value: files });
    fIn.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !!d.getElementById('group-search') && !!d.getElementById('group-mtss-heading') && !!d.getElementById('middles').textContent)).toBe(true);

    // 1. Unfiltered whole-class baseline (n = 10, median 11)
    expect(d.getElementById('middles').textContent).toContain('Middle of this group (n = 10)');
    expect(d.getElementById('middles').querySelector('.middle-number').textContent).toBe('11');
    expect(d.getElementById('group-mtss-heading').textContent).toBe('MTSS small-group screening huddle');
    expect(d.querySelectorAll('#group-mtss-host [data-mtss-student]').length).toBe(10);
    expect(d.getElementById('export-all-student-docx').textContent).toBe('All student conference handouts (.zip)');

    ctx.resetCopied();
    d.getElementById('copy-class-summary').click();
    expect(await until(() => ctx.getCopied().length > 0)).toBe(true);
    expect(d.getElementById('copy-class-said').textContent).toBe('Copied class summary for 10 students.');
    expect(ctx.getCopied()).toContain('Group medians (timed checks):');
    expect(ctx.getCopied()).toContain('median 11');

    // 2. Filter to Amber (5 of 10 students -> meets MIN_GROUP = 5, exact median 16)
    const searchEl = d.getElementById('group-search');
    searchEl.value = 'Amber';
    searchEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => d.getElementById('group-mtss-heading').textContent.includes('filtered: 5 of 10 students'))).toBe(true);

    expect(d.getElementById('middles').textContent).toContain('Middle of this filtered group (n = 5)');
    expect(d.getElementById('middles').querySelector('.middle-number').textContent).toBe('16');
    const amberChips = [...d.querySelectorAll('#group-mtss-host [data-mtss-student]')].map((b) => b.getAttribute('data-mtss-student'));
    expect(amberChips.length).toBe(5);
    expect(amberChips.every((c) => c.startsWith('Amber'))).toBe(true);
    expect(d.getElementById('export-all-student-docx').textContent).toBe('Filtered student conference handouts (5 of 10, .zip)');
    expect(d.getElementById('export-all-student-docx').getAttribute('aria-label')).toContain('5 of 10 filtered students');

    ctx.resetCopied();
    d.getElementById('copy-class-summary').click();
    expect(await until(() => ctx.getCopied().length > 0)).toBe(true);
    expect(d.getElementById('copy-class-said').textContent).toBe('Copied summary for 5 of 10 filtered students.');
    expect(ctx.getCopied()).toContain('Filtered group medians (timed checks):');
    expect(ctx.getCopied()).toContain('median 16');
    expect(ctx.getCopied()).not.toContain('median 11');

    // 3. Narrow filter to Amber1 (1 of 10 -> below MIN_GROUP = 5, hides whole-class median card & summary medians)
    searchEl.value = 'Amber1';
    searchEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => d.getElementById('group-mtss-heading').textContent.includes('filtered: 1 of 10 students'))).toBe(true);
    expect(d.getElementById('middles').textContent.trim()).toBe('');
    ctx.resetCopied();
    d.getElementById('copy-class-summary').click();
    expect(await until(() => ctx.getCopied().length > 0)).toBe(true);
    expect(ctx.getCopied()).not.toMatch(/medians \(timed checks\):/i);

    // 4. Clearing filter restores exact whole-class state
    d.getElementById('group-search-clear').click();
    expect(await until(() => d.getElementById('group-mtss-heading').textContent === 'MTSS small-group screening huddle')).toBe(true);
    expect(d.getElementById('middles').textContent).toContain('Middle of this group (n = 10)');
    expect(d.getElementById('middles').querySelector('.middle-number').textContent).toBe('11');
    expect(d.getElementById('export-all-student-docx').textContent).toBe('All student conference handouts (.zip)');

    // 5. Verify SHA-256 mirror coherence across all 3 desktop targets for Wave 133 deliverables
    const targets = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    ['packets_followup.js', 'packets-results.js'].forEach((f) => {
      const rootHash = sha256(path.join(ROOT, f));
      targets.forEach((dir) => {
        expect(sha256(path.join(ROOT, dir, f))).toBe(rootHash);
      });
    });
  });
});
