// @vitest-environment jsdom
// Wave 139 (2026-12-05):
// - IEP/family-ready Copy student note (humanized UDL supports, worked-example use counts,
//   non-quiet Check flags) & filtered Class Progress .docx button/status parity in packets-results.js
// - Audio Plan lang/isRtl/mode preservation + RTL & Check-mode parity across Offline Audio Companion HTML,
//   Printable Scoring Sheet HTML, and Teacher Record & Scoring Sheet .docx
// - 9/9 SHA-256 desktop mirror verification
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
  w.URL.createObjectURL = () => 'blob:w139';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  for (const s of ['packets_zip.js', 'packets_docx.js', ...scripts]) {
    if (!s || /^https?:/i.test(s) || /^vendor\//i.test(s)) continue;
    w.eval(read(s));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, getCopied: () => copiedText, resetCopied: () => { copiedText = ''; } };
}

function makeLearnerCsv(w, name, idx, dcpmScore, opts = {}) {
  const sid = `w139-s-${idx}`;
  const header = '"format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag","digits_correct","digits_possible"';
  const rows = [header];
  const nItems = 10;
  const nOk = Math.min(nItems, Math.max(0, Math.round(dcpmScore)));
  for (let i = 1; i <= nItems; i++) {
    const ok = i <= nOk ? 1 : 0;
    const sup = (opts.richSupports && i <= 3)
      ? 'worked_example:1;bilingual:1;read_aloud:1'
      : '';
    rows.push(`"alloflow-packet-result/1","${sid}","math-computation-g2","r5a3c2e10","A","check","${name}","2026-12-05T09:00:00-05:00","2026-12-05T09:02:00-05:00","120","${i}","math_computation-${i - 1}","math_computation","Math Fluency","1","10 + ${i}","${10 + i}","${ok ? 10 + i : 0}","${ok}","${ok}","1","6000","${sup}","","${ok ? 2 : 0}","2"`);
  }
  rows.push(`"#summary","${sid}","items_given=${nItems}","attempted=${nItems}","correct=${nOk}","first_try=${nOk}","accuracy_pct=${Math.round((nOk / nItems) * 100)}","attempt=1","title=Math Fluency check (2A)"`);
  const flagsStr = opts.flags || '';
  rows.push(`"#score","${sid}","measure=math_dcpm","score=${nOk}","score_unit=digits_correct_per_minute","digits_correct=${nOk * 2}","digits_possible=${nItems * 2}","items_correct=${nOk}","items_attempted=${nItems}","time_limit_s=120","elapsed_s=120","hidden_s=0","completion=time","prorated=0","scoring_version=3","form_version=2","attempt=1","flags=${flagsStr}"`);
  return new w.File([rows.join('\n') + '\n'], `Math-Fluency-check-2A__${name}__2026-12-05.csv`, { type: 'text/csv' });
}

describe('Wave 139: Humanized Student Notes, Filtered .docx Status Parity & Audio Companion / Scoring RTL + Check Parity', () => {
  it('humanizes UDL supports with worked-example counts & Check flags in Copy student note and updates #export-docx button/status when filtered', async () => {
    const ctx = mountResults();
    const { w, d } = ctx;

    const specs = [
      ['Amber1', 8, { richSupports: true, flags: 'untimed;three_consecutive_errors' }],
      ['Amber2', 7], ['Amber3', 9], ['Amber4', 6], ['Amber5', 10],
      ['Cedar1', 3], ['Cedar2', 4], ['Cedar3', 5], ['Cedar4', 4], ['Cedar5', 6],
    ];
    const files = specs.map(([nm, sc, opts], idx) => makeLearnerCsv(w, nm, idx + 1, sc, opts));
    const fIn = d.getElementById('files');
    Object.defineProperty(fIn, 'files', { configurable: true, value: files });
    fIn.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !!d.getElementById('group-search') && !!d.getElementById('export-docx'))).toBe(true);

    // 1. Unfiltered Class Progress .docx button & status text preserved verbatim
    w.AlloPacketDocx.downloadDocx = () => true;
    expect(d.getElementById('export-docx').textContent).toBe('Word progress report (.docx)');
    d.getElementById('export-docx').click();
    expect(await until(() => (d.getElementById('take-said').textContent || '').includes('across 10 students.'))).toBe(true);

    // 2. Apply subgroup filter ('Amber' -> 5 of 10 students): button label & #take-said reflect filtered scope
    const searchEl = d.getElementById('group-search');
    searchEl.value = 'Amber';
    searchEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => d.getElementById('export-docx').textContent === 'Filtered progress report (5 of 10, .docx)')).toBe(true);

    d.getElementById('export-docx').click();
    expect(await until(() => (d.getElementById('take-said').textContent || '').includes('across 5 of 10 filtered students.'))).toBe(true);

    // 3. Open Amber1 individual view and click Copy student note
    const amberBtn = [...d.querySelectorAll('#group-table button')].find((b) => (b.textContent || '').trim() === 'Amber1');
    expect(amberBtn).toBeTruthy();
    amberBtn.click();
    expect(await until(() => !!d.getElementById('copy-learner-summary'))).toBe(true);

    ctx.resetCopied();
    d.getElementById('copy-learner-summary').click();
    expect(await until(() => ctx.getCopied().length > 0)).toBe(true);
    const note = ctx.getCopied();
    expect(note).toContain('AlloFlow Student Progress Note \u2014 Amber1');
    expect(note).toContain('Worked examples (3 uses)');
    expect(note).toContain('Bilingual home-language support');
    expect(note).toContain('Read aloud');
    expect(note).toContain('Untimed accommodation');
    expect(note).not.toContain('worked_example');
    expect(note).toContain('Check notes / flags:');
    expect(note).toContain('3 consecutive errors on CBM-Maze items');
  });

  it('preserves lang/isRtl/mode across audio plans and enforces RTL + Check-mode parity in Audio Companion HTML, Scoring Sheet HTML, and Scoring Sheet .docx', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/',
      runScripts: 'outside-only',
    });
    openWindows.push(dom.window);
    const ctx = dom.getInternalVMContext();
    vm.runInContext(read('packets_zip.js'), ctx, { filename: 'packets_zip.js' });
    vm.runInContext(read('packets_docx.js'), ctx, { filename: 'packets_docx.js' });
    vm.runInContext(read('packets-print-cards.js'), ctx, { filename: 'packets-print-cards.js' });

    const PC = dom.window.AlloPacketPrintCards;
    const DOCX = dom.window.AlloPacketDocx;
    const ZIP = dom.window.AlloPacketZip;

    const arSentence = '\u062a\u0639\u064a\u0634 \u0627\u0644\u0636\u0641\u0627\u062f\u0639 \u0641\u064a \u0627\u0644\u0628\u0631\u0643\u0629.';
    const arPrompt = '\u0623\u064a\u0646 \u062a\u0639\u064a\u0634 \u0627\u0644\u0636\u0641\u0627\u062f\u0639\u061f';
    const arAns = '\u0641\u064a \u0627\u0644\u0628\u0631\u0643\u0629';

    // 1. Arabic RTL Check Read-Along audio plan + Word Sounds & Vocab plan metadata
    const raPlan = PC.buildReadAlongAudioPlan({
      title: 'Arabic Pond Passage',
      lang: 'ar',
      mode: 'probe',
      sentences: [{ text: arSentence }],
      questions: [{ prompt: arPrompt, kind: 'mc', choices: [arAns, '\u0641\u064a \u0627\u0644\u0635\u062d\u0631\u0627\u0621'], answer: 0 }],
    });
    expect(raPlan.lang).toBe('ar');
    expect(raPlan.isRtl).toBe(true);
    expect(raPlan.mode).toBe('probe');

    const wsPlan = PC.buildWordSoundsAudioPlan({
      title: 'Word Sounds Check',
      mode: 'probe',
      lang: 'fa',
      words: ['cat', 'dog'],
    });
    expect(wsPlan.mode).toBe('probe');
    expect(wsPlan.lang).toBe('fa');
    expect(wsPlan.isRtl).toBe(true);

    const vocPlan = PC.buildVocabAudioPlan({
      title: 'Vocab Practice',
      mode: 'practice',
      lang: 'en',
      entries: [{ word: 'habitat', meaning: 'natural home' }],
    });
    expect(vocPlan.mode).toBe('practice');
    expect(vocPlan.lang).toBe('en');
    expect(vocPlan.isRtl).toBe(false);

    // 2. Standalone Offline Audio Companion HTML (run embedded script in JSDOM)
    const compHtml = PC.buildAudioCompanionHtml(raPlan);
    const compDom = new JSDOM(compHtml, { url: 'https://packets.test/audio.html', runScripts: 'dangerously' });
    openWindows.push(compDom.window);
    const cd = compDom.window.document;
    const modeSel = cd.getElementById('mode');
    const cueEl = cd.getElementById('check-integrity-cue');
    expect(modeSel.value).toBe('probe');
    expect(cueEl).not.toBeNull();
    expect(cueEl.hidden).toBe(false);
    expect(cueEl.textContent).toContain('Check mode: administer without hints, worked examples, or translations.');
    expect(cd.querySelector('.script').getAttribute('dir')).toBe('rtl');
    expect(cd.querySelector('.script').getAttribute('lang')).toBe('ar');
    expect(cd.querySelector('.row-item .sub').getAttribute('dir')).toBe('rtl');
    expect(cd.querySelector('.pr-tbl td[dir="rtl"]')).not.toBeNull();
    expect(cd.querySelector('.pr-cond').textContent).toContain('administer without hints or translations');

    // Switching mode to practice hides the Check-mode cue
    modeSel.value = 'practice';
    modeSel.dispatchEvent(new compDom.window.Event('change', { bubbles: true }));
    expect(cueEl.hidden).toBe(true);

    // 3. Printable Scoring Sheet HTML (Arabic RTL Check vs English Practice)
    const scoreHtmlRtl = PC.buildAudioScoringSheetHtml(raPlan, {});
    expect(scoreHtmlRtl).toContain('Mode: Check (live assessment \u2014 administer without hints or translations)');
    expect(scoreHtmlRtl).toContain('class="sc-prompt" dir="rtl" lang="ar"');
    expect(scoreHtmlRtl).toContain('class="sc-ans" dir="rtl" lang="ar"');

    const scoreHtmlLtr = PC.buildAudioScoringSheetHtml(vocPlan, {});
    expect(scoreHtmlLtr).not.toContain('Mode: Check');
    expect(scoreHtmlLtr.split('<body>')[1]).not.toContain('dir="rtl"');

    // 4. Teacher Record & Scoring Sheet .docx (Arabic RTL Check vs English Practice)
    const docxRtl = DOCX.buildScoringSheetDocx(raPlan, { zip: ZIP });
    const xmlRtl = readZipEntryUtf8(docxRtl.bytes, 'word/document.xml');
    expect(xmlRtl).toContain('Mode: Check (live assessment \u2014 administer without hints or translations)');
    expect(xmlRtl).toContain('<w:rtl/>');
    expect(xmlRtl).toContain('<w:bidi/>');
    expect(xmlRtl).toContain(arPrompt);

    const docxLtr = DOCX.buildScoringSheetDocx(vocPlan, { zip: ZIP });
    const xmlLtr = readZipEntryUtf8(docxLtr.bytes, 'word/document.xml');
    expect(xmlLtr).not.toContain('Mode: Check');
    expect(xmlLtr).not.toContain('<w:rtl/>');
    expect(xmlLtr).not.toContain('<w:bidi/>');
  });

  it('verifies 9/9 SHA-256 desktop mirror coherence for Wave 139 deliverables', () => {
    const MIRRORS = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of ['packets-results.js', 'packets-print-cards.js', 'packets_docx.js']) {
      const rootHash = sha256(path.join(ROOT, f));
      for (const dir of MIRRORS) {
        expect(sha256(path.join(ROOT, dir, f)), `${dir}/${f}`).toBe(rootHash);
      }
    }
  });
});
