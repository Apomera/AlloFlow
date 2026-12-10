// @vitest-environment jsdom
// Wave 138 (2026-12-05):
// - Filtered-subgroup Class Progress .docx parity: scoped activeMiddles() (respecting MIN_GROUP = 5)
//   and scoped MTSS Tier Movement (zero non-filtered student leakage; recomputed movementSummary)
// - Browser Print Word Cards (cardOf & listPage) Practice RTL bilingual sub-labels & Check-mode stripping
// - 9/9 SHA-256 desktop mirror verification across Wave 138 deliverables
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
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

function readZipEntryUtf8(zipBytes, entryName) {
  const buf = Buffer.from(zipBytes);
  const nameBytes = Buffer.from(entryName, 'utf8');
  for (let i = 0; i < buf.length - 30; i++) {
    if (buf[i] === 0x50 && buf[i + 1] === 0x4b && buf[i + 2] === 0x03 && buf[i + 3] === 0x04) {
      const comp = buf.readUInt16LE(i + 8);
      const compSize = buf.readUInt32LE(i + 18);
      const nameLen = buf.readUInt16LE(i + 26);
      const extraLen = buf.readUInt16LE(i + 28);
      const nameStart = i + 30;
      if (nameLen === nameBytes.length && buf.subarray(nameStart, nameStart + nameLen).equals(nameBytes)) {
        const dataStart = nameStart + nameLen + extraLen;
        if (comp !== 0) throw new Error('Expected stored entry for ' + entryName);
        return buf.subarray(dataStart, dataStart + compSize).toString('utf8');
      }
    }
  }
  return null;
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
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = () => 'blob:w138';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  for (const s of ['packets_zip.js', 'packets_docx.js', ...scripts]) {
    if (!s || /^https?:/i.test(s) || /^vendor\//i.test(s)) continue;
    w.eval(read(s));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d };
}

function makeTimedCheckCsv(w, name, idx, dcpmScore, dateStr) {
  const sid = `w138-s-${idx}-${dateStr}`;
  const header = '"format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag","digits_correct","digits_possible"';
  const rows = [header];
  const nItems = 20;
  const nOk = Math.min(nItems, Math.max(0, Math.round(dcpmScore)));
  for (let i = 1; i <= nItems; i++) {
    const ok = i <= nOk ? 1 : 0;
    rows.push(`"alloflow-packet-result/1","${sid}","math-computation-g2","r5a3c2e10","A","check","${name}","${dateStr}T09:00:00-05:00","${dateStr}T09:02:00-05:00","120","${i}","math_computation-${i - 1}","math_computation","Math Fluency","1","10 + ${i}","${10 + i}","${ok ? 10 + i : 0}","${ok}","${ok}","1","6000","","","${ok ? 2 : 0}","2"`);
  }
  rows.push(`"#summary","${sid}","items_given=${nItems}","attempted=${nItems}","correct=${nOk}","first_try=${nOk}","accuracy_pct=${Math.round((nOk / nItems) * 100)}","attempt=1","title=Math Fluency check (2A)"`);
  rows.push(`"#score","${sid}","measure=math_dcpm","score=${nOk}","score_unit=digits_correct_per_minute","digits_correct=${nOk * 2}","digits_possible=${nItems * 2}","items_correct=${nOk}","items_attempted=${nItems}","time_limit_s=120","elapsed_s=120","hidden_s=0","completion=time","prorated=0","scoring_version=3","form_version=2","attempt=1","flags="`);
  return new w.File([rows.join('\n') + '\n'], `Math-Fluency-check-2A__${name}__${dateStr}.csv`, { type: 'text/csv' });
}

describe('Wave 138: Filtered Class Progress .docx Medians & MTSS Movement + Browser Print Word Cards RTL Parity', () => {
  it('scopes Class Progress .docx timed-check medians (with MIN_GROUP = 5) and MTSS Tier Movement strictly to the active filtered subgroup', async () => {
    const { w, d } = mountResults();

    // Two screening windows (Fall 2026-09-15 and Winter 2026-12-03) so MTSS movementSummary has multiWindow > 0:
    // 5 Amber students (latest dcpm 12, 14, 16, 18, 20 -> subgroup median 16)
    // 5 Cedar students (latest dcpm 2, 4, 6, 8, 10 -> whole-class latest median 11)
    const specs = [
      ['Amber1', 6, 12], ['Amber2', 12, 14], ['Amber3', 14, 16], ['Amber4', 16, 18], ['Amber5', 18, 20],
      ['Cedar1', 4, 2], ['Cedar2', 6, 4], ['Cedar3', 8, 6], ['Cedar4', 8, 8], ['Cedar5', 10, 10],
    ];
    const files = [];
    specs.forEach(([nm, fallSc, winSc], idx) => {
      files.push(makeTimedCheckCsv(w, nm, idx * 2 + 1, fallSc, '2026-09-15'));
      files.push(makeTimedCheckCsv(w, nm, idx * 2 + 2, winSc, '2026-12-03'));
    });

    const fIn = d.getElementById('files');
    Object.defineProperty(fIn, 'files', { configurable: true, value: files });
    fIn.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !!d.getElementById('group-search') && !!d.getElementById('export-docx'))).toBe(true);

    // Intercept buildProgressReportDocx to inspect both reportModel and built XML
    const captured = [];
    const origBuild = w.AlloPacketDocx.buildProgressReportDocx;
    w.AlloPacketDocx.buildProgressReportDocx = (model, opts) => {
      const res = origBuild(model, opts);
      captured.push({ model, xml: readZipEntryUtf8(res.bytes, 'word/document.xml') });
      return res;
    };
    w.AlloPacketDocx.downloadDocx = () => true;

    // 1. Unfiltered whole-class export: n = 10, median = 11, multiWindow = 10
    d.getElementById('export-docx').click();
    expect(await until(() => captured.length === 1)).toBe(true);
    expect(captured[0].model.summary.measures[0].count).toBe(10);
    expect(captured[0].model.summary.measures[0].median).toBe(11);
    expect(captured[0].model.mtssMovement.movementSummary.multiWindow).toBe(10);
    expect(captured[0].model.mtssMovement.students.length).toBe(10);

    // 2. Filter to Amber (5 of 10 students -> meets MIN_GROUP = 5):
    //    measures median becomes 16 (n = 5), MTSS movement has ONLY the 5 Amber students (zero Cedar leakage!)
    const searchEl = d.getElementById('group-search');
    searchEl.value = 'Amber';
    searchEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => d.getElementById('group-mtss-heading').textContent.includes('filtered: 5 of 10 students'))).toBe(true);

    d.getElementById('export-docx').click();
    expect(await until(() => captured.length === 2)).toBe(true);
    const amberCap = captured[1];
    expect(amberCap.model.subtitle).toContain('Filtered group: 5 of 10 students');
    expect(amberCap.model.summary.measures[0].count).toBe(5);
    expect(amberCap.model.summary.measures[0].median).toBe(16);
    expect(amberCap.model.mtssMovement.movementSummary.multiWindow).toBe(5);
    expect(amberCap.model.mtssMovement.students.map((s) => s.studentCode).every((c) => c.startsWith('Amber'))).toBe(true);
    expect(amberCap.xml).toContain('Amber1');
    expect(amberCap.xml).not.toContain('Cedar1');
    expect(amberCap.xml).not.toContain('Cedar5');

    // 3. Filter to 'Amber1' (1 of 10 students -> below MIN_GROUP = 5):
    //    no median object emitted (does NOT leak whole-class median 11), MTSS movement strictly scoped to Amber1
    searchEl.value = 'Amber1';
    searchEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => d.getElementById('group-mtss-heading').textContent.includes('filtered: 1 of 10 students'))).toBe(true);

    d.getElementById('export-docx').click();
    expect(await until(() => captured.length === 3)).toBe(true);
    const tinyCap = captured[2];
    expect(tinyCap.model.summary.measures.some((m) => m && typeof m === 'object' && m.median != null)).toBe(false);
    expect(tinyCap.model.mtssMovement.movementSummary.multiWindow).toBe(1);
    expect(tinyCap.model.mtssMovement.students.map((s) => s.studentCode)).toEqual(['Amber1']);
    expect(tinyCap.xml).not.toContain('Cedar1');
  });

  it('renders Practice RTL bilingual sub-labels on browser Print Word Cards & Word List, strips them in Check mode, and verifies 9/9 SHA-256 desktop mirrors', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    openWindows.push(w);
    w.scrollTo = () => {};
    vm.runInContext(read('packets-print-cards.js'), dom.getInternalVMContext(), { filename: 'packets-print-cards.js' });
    const PC = w.AlloPacketPrintCards;

    const arHabitat = '\u0627\u0644\u0645\u0648\u0637\u0646';
    const gloss = { habitat: { es: 'h\u00e1bitat', ar: arHabitat } };

    // 1. Practice mode: both cut-out cards and Word List show RTL Arabic + Spanish sub-label; unmatched word stays clean
    PC.open({
      title: 'Ecosystem Cards',
      words: ['habitat', 'shelter'],
      pictures: false,
      mode: 'practice',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: gloss,
    });
    const view = PC.view();
    const cardGlosses = [...view.querySelectorAll('.pc-card .pc-card-gloss[data-card-glossary="1"]')];
    expect(cardGlosses.length).toBe(1);
    expect(cardGlosses[0].querySelector('[lang="ar"][dir="rtl"]').textContent).toBe(arHabitat);
    expect(cardGlosses[0].querySelector('[lang="es"]').textContent).toBe('h\u00e1bitat');

    const listGlosses = [...view.querySelectorAll('.pc-list .pc-list-gloss[data-card-glossary="1"]')];
    expect(listGlosses.length).toBe(1);
    expect(listGlosses[0].querySelector('[lang="ar"][dir="rtl"]').textContent).toBe(arHabitat);

    // 2. Check mode ('probe' and helpMode:'check'): strictly stripped from cards & Word List
    for (const patch of [{ mode: 'probe' }, { mode: 'check' }, { helpMode: 'check' }]) {
      PC.open(Object.assign({
        title: 'Ecosystem Cards',
        words: ['habitat', 'shelter'],
        pictures: false,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: gloss,
      }, patch));
      const chkView = PC.view();
      expect(chkView.querySelectorAll('[data-card-glossary="1"]').length).toBe(0);
      expect(chkView.textContent).not.toContain(arHabitat);
    }

    // 3. 9/9 SHA-256 desktop mirror check for Wave 138 deliverables
    const MIRRORS = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of ['packets-results.js', 'packets-print-cards.js', 'packets-print-cards.css']) {
      const rootHash = sha256(path.join(ROOT, f));
      for (const dir of MIRRORS) {
        expect(sha256(path.join(ROOT, dir, f)), `${dir}/${f}`).toBe(rootHash);
      }
    }
  });
});
