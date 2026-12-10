// @vitest-environment jsdom
// Wave 140 (2026-12-05):
// - 1-click Open in Add Up Results (#sc-open-results / #cat-open-results) &
//   10-language RTL-ready Word conference report (.docx) (#sc-download-docx / #cat-download-docx)
//   on live Sound Skills Check and live Adaptive Word Reading Check (hidden in Student mode,
//   preserving Save my results as the sole .btn-primary)
// - Non-quiet Check-flag parity in Results #copy-summary (studentSummaryText)
// - 9/9 SHA-256 desktop mirror verification
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync, existsSync, statSync } from 'node:fs';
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

function localFetch(url) {
  const rel = String(url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\.?\//, '').split('?')[0].split('#')[0];
  const full = path.join(ROOT, rel);
  if (rel && existsSync(full) && statSync(full).isFile()) {
    const buf = readFileSync(full);
    const txt = buf.toString('utf8');
    return Promise.resolve({
      ok: true,
      status: 200,
      headers: { get: () => null },
      text: () => Promise.resolve(txt),
      json: () => Promise.resolve(JSON.parse(txt)),
      arrayBuffer: () => Promise.resolve(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)),
    });
  }
  return Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, text: () => Promise.resolve(''), json: () => Promise.resolve({}) });
}

function mountPage(htmlFile, opts = {}) {
  const html = read(htmlFile);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  openWindows.push(w);
  const copied = [];
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: async (txt) => { copied.push(String(txt || '')); } },
  });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  if (w.HTMLMediaElement) {
    w.HTMLMediaElement.prototype.play = () => Promise.resolve();
    w.HTMLMediaElement.prototype.pause = () => {};
  }
  w.URL.createObjectURL = () => 'blob:w140';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  w.fetch = opts.useLocalFetch ? localFetch : () => Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, text: () => Promise.resolve(''), json: () => Promise.resolve({}) });
  const ctx = dom.getInternalVMContext();
  for (const pre of opts.preload || []) {
    vm.runInContext(read(pre), ctx, { filename: pre });
  }
  for (const s of scripts) {
    if (!s || /^https?:/i.test(s) || /^vendor\//i.test(s)) continue;
    const clean = s.split('?')[0];
    if ((opts.preload || []).includes(clean)) continue;
    vm.runInContext(read(clean), ctx, { filename: clean });
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, copied };
}

function makeResultsCsv(w, name, idx, flagsStr) {
  const sid = `w140-s-${idx}`;
  const header = '"format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag","digits_correct","digits_possible"';
  const rows = [header];
  for (let i = 1; i <= 6; i++) {
    const ok = i <= 4 ? 1 : 0;
    rows.push(`"alloflow-packet-result/1","${sid}","math-computation-g2","r5a3c2e10","A","check","${name}","2026-12-05T09:00:00-05:00","2026-12-05T09:02:00-05:00","120","${i}","math_computation-${i - 1}","math_computation","Math Fluency","1","10 + ${i}","${10 + i}","${ok ? 10 + i : 0}","${ok}","${ok}","1","6000","","","${ok ? 2 : 0}","2"`);
  }
  rows.push(`"#summary","${sid}","items_given=6","attempted=6","correct=4","first_try=4","accuracy_pct=67","attempt=1","title=Math Fluency check (2A)"`);
  rows.push(`"#score","${sid}","measure=math_dcpm","score=4","score_unit=digits_correct_per_minute","digits_correct=8","digits_possible=12","items_correct=4","items_attempted=6","time_limit_s=120","elapsed_s=120","hidden_s=0","completion=time","prorated=0","scoring_version=3","form_version=2","attempt=1","flags=${flagsStr}"`);
  return new w.File([rows.join('\n') + '\n'], `Math-Fluency-check-2A__${name}__2026-12-05.csv`, { type: 'text/csv' });
}

describe('Wave 140: Screener Conference .docx & 1-Click Results Handoff + Results Copy-Summary Flag Parity', () => {
  it('mounts teacher-only Open in Add Up Results and Arabic RTL Word conference report (.docx) on Sound Skills Check while keeping Student mode clean', async () => {
    const sc = mountPage('packets-sound-check.html', { preload: ['packets_docx.js'] });
    const { w, d } = sc;

    // Pick Arabic family language and run Teacher-mode check
    const langSel = d.getElementById('sc-lang');
    langSel.value = 'ar';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('sc-adj').value = 'Alpine';
    d.getElementById('sc-animal').value = 'Badger';
    d.getElementById('sc-begin').click();
    expect(await until(() => !d.getElementById('sc-run').hidden)).toBe(true);
    d.getElementById('sc-btn-quick').click();
    d.getElementById('sc-btn-missed').click();
    d.getElementById('sc-stop').click();
    expect(await until(() => !d.getElementById('sc-done').hidden)).toBe(true);

    // Single primary button invariant + teacher-only buttons visible
    const actionBtns = [...d.querySelectorAll('#sc-done .actions button, #sc-done .actions a')];
    expect(actionBtns.filter((b) => /primary/.test(b.className)).length).toBe(1);
    const openBtn = d.getElementById('sc-open-results');
    const docxBtn = d.getElementById('sc-download-docx');
    expect(openBtn && !openBtn.hidden).toBe(true);
    expect(docxBtn && !docxBtn.hidden).toBe(true);

    // 1. Word conference report (.docx) with Arabic RTL family callout
    let capturedDocx = null;
    const origBuild = w.AlloPacketDocx.buildProgressReportDocx;
    w.AlloPacketDocx.buildProgressReportDocx = (model, opts) => {
      const res = origBuild(model, opts);
      capturedDocx = { model, opts, xml: readZipEntryUtf8(res.bytes, 'word/document.xml'), filename: res.filename };
      return res;
    };
    w.AlloPacketDocx.downloadDocx = () => true;
    docxBtn.click();
    expect(await until(() => !!capturedDocx)).toBe(true);
    expect(capturedDocx.opts.singleStudent).toBe(true);
    expect(capturedDocx.opts.familyLang).toBe('ar');
    expect(capturedDocx.xml).toContain('Alpine Badger');
    expect(capturedDocx.xml).toContain('Sound Skills Check');
    expect(capturedDocx.xml).toContain('Check integrity:');
    expect(capturedDocx.xml).toContain('<w:rtl/>');
    expect(capturedDocx.xml).toContain('<w:bidi/>');
    expect(d.getElementById('sc-done-said').textContent).toContain('Downloaded sound-skills-check__alpine-badger');

    // 2. 1-click Open in Add Up Results handoff
    const redirects = [];
    w.AlloPacketHandoff.redirect = (fileObj, targetPage, hash) => {
      redirects.push({ fileObj, targetPage, hash });
      return Promise.resolve(true);
    };
    openBtn.click();
    expect(await until(() => redirects.length === 1)).toBe(true);
    expect(redirects[0].targetPage).toBe('packets-results.html');
    expect(redirects[0].hash).toBe('#import-results');
    expect(redirects[0].fileObj.name).toMatch(/\.json$/);
    const decoded = JSON.parse(new TextDecoder().decode(new Uint8Array(redirects[0].fileObj.bytes)));
    expect(decoded.kind).toBe('alloflow-take-home-result');
    expect(decoded.learner).toBe('Alpine Badger');

    // 3. Student mode hides teacher-only buttons
    d.getElementById('sc-restart').click();
    expect(await until(() => !d.getElementById('sc-setup').hidden)).toBe(true);
    const stuRadio = d.querySelector('input[name="sc-mode"][value="student"]');
    stuRadio.checked = true;
    stuRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('sc-adj').value = 'Calm';
    d.getElementById('sc-animal').value = 'Otter';
    d.getElementById('sc-begin').click();
    expect(await until(() => !d.getElementById('sc-run').hidden)).toBe(true);
    d.getElementById('sc-stop').click();
    await new Promise((r) => setTimeout(r, 760));
    d.getElementById('sc-stop').click();
    expect(await until(() => !d.getElementById('sc-done').hidden)).toBe(true);
    expect(d.getElementById('sc-open-results').hidden).toBe(true);
    expect(d.getElementById('sc-download-docx').hidden).toBe(true);
  });

  it('mounts teacher-only Open in Add Up Results and Farsi RTL Word conference report (.docx) with missed words on Adaptive Word Reading CAT', async () => {
    const cat = mountPage('packets-cat.html', { useLocalFetch: true, preload: ['packets_docx.js'] });
    const { w, d } = cat;
    expect(await until(() => !d.getElementById('cat-begin').disabled)).toBe(true);

    const adultRadio = d.querySelector('input[name="cat-mode"][value="adult"]');
    adultRadio.checked = true;
    adultRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const langSel = d.getElementById('cat-lang');
    langSel.value = 'fa';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('cat-adj').value = 'Calm';
    d.getElementById('cat-animal').value = 'Fox';
    d.getElementById('cat-begin').click();
    expect(await until(() => !d.getElementById('cat-run').hidden)).toBe(true);
    d.getElementById('cat-btn-quick').click();
    d.getElementById('cat-btn-missed').click();
    d.getElementById('cat-stop').click();
    expect(await until(() => !d.getElementById('cat-done').hidden)).toBe(true);

    const actionBtns = [...d.querySelectorAll('#cat-done .actions button, #cat-done .actions a')];
    expect(actionBtns.filter((b) => /primary/.test(b.className)).length).toBe(1);
    const openBtn = d.getElementById('cat-open-results');
    const docxBtn = d.getElementById('cat-download-docx');
    expect(openBtn && !openBtn.hidden).toBe(true);
    expect(docxBtn && !docxBtn.hidden).toBe(true);

    // 1. Word conference report (.docx) with Farsi RTL family callout & missed word
    let capturedDocx = null;
    const origBuild = w.AlloPacketDocx.buildProgressReportDocx;
    w.AlloPacketDocx.buildProgressReportDocx = (model, opts) => {
      const res = origBuild(model, opts);
      capturedDocx = { model, opts, xml: readZipEntryUtf8(res.bytes, 'word/document.xml'), filename: res.filename };
      return res;
    };
    w.AlloPacketDocx.downloadDocx = () => true;
    docxBtn.click();
    expect(await until(() => !!capturedDocx)).toBe(true);
    expect(capturedDocx.opts.singleStudent).toBe(true);
    expect(capturedDocx.opts.familyLang).toBe('fa');
    expect(capturedDocx.xml).toContain('Calm Fox');
    expect(capturedDocx.xml).toContain('Word Reading Check');
    expect(capturedDocx.xml).toContain('Check integrity:');
    expect(capturedDocx.xml).toContain('<w:rtl/>');
    expect(capturedDocx.xml).toContain('<w:bidi/>');
    expect(capturedDocx.model.studentFocus[0].missedItems.length).toBeGreaterThan(0);

    // 2. 1-click Open in Add Up Results handoff
    const redirects = [];
    w.AlloPacketHandoff.redirect = (fileObj, targetPage, hash) => {
      redirects.push({ fileObj, targetPage, hash });
      return Promise.resolve(true);
    };
    openBtn.click();
    expect(await until(() => redirects.length === 1)).toBe(true);
    expect(redirects[0].targetPage).toBe('packets-results.html');
    expect(redirects[0].hash).toBe('#import-results');
    expect(redirects[0].fileObj.name).toMatch(/\.json$/);
    const decoded = JSON.parse(new TextDecoder().decode(new Uint8Array(redirects[0].fileObj.bytes)));
    expect(decoded.kind).toBe('alloflow-take-home-result');
    expect(decoded.learner).toBe('Calm Fox');
  });

  it('includes plain-language Check notes / flags in Results #copy-summary for flagged sessions, omits for clean sessions, and verifies 9/9 SHA-256 mirrors', async () => {
    const res = mountPage('packets-results.html', { preload: ['packets_zip.js', 'packets_docx.js'] });
    const { w, d, copied } = res;

    const files = [
      makeResultsCsv(w, 'FlaggedFox', 1, 'three_consecutive_errors;paused'),
      makeResultsCsv(w, 'CleanOtter', 2, ''),
    ];
    const fIn = d.getElementById('files');
    Object.defineProperty(fIn, 'files', { configurable: true, value: files });
    fIn.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => d.querySelectorAll('#group-table tbody button').length === 2)).toBe(true);

    // 1. Flagged student: #copy-summary includes plain-language Check notes / flags
    const flagBtn = [...d.querySelectorAll('#group-table tbody button')].find((b) => b.textContent.trim() === 'FlaggedFox');
    flagBtn.click();
    expect(await until(() => !d.getElementById('copy-summary').disabled)).toBe(true);
    d.getElementById('copy-summary').click();
    expect(await until(() => copied.length === 1)).toBe(true);
    expect(copied[0]).toContain('Check notes / flags:');
    expect(copied[0]).toContain('3 consecutive errors on CBM-Maze items');
    expect(copied[0]).toContain('paused; the problem on screen at each pause was set aside');

    // 2. Clean student (CleanOtter precedes FlaggedFox alphabetically): #copy-summary omits Check notes / flags cleanly
    d.getElementById('prev-learner').click();
    expect(await until(() => (d.getElementById('copy-summary').getAttribute('aria-label') || '').includes('CleanOtter'))).toBe(true);
    d.getElementById('copy-summary').click();
    expect(await until(() => copied.length === 2)).toBe(true);
    expect(copied[1]).not.toContain('Check notes / flags:');

    // 3. 9/9 SHA-256 desktop mirror check for Wave 140 deliverables
    const MIRRORS = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of ['packets-sound-check.js', 'packets-cat.js', 'packets-results.js']) {
      const rootHash = sha256(path.join(ROOT, f));
      for (const dir of MIRRORS) {
        expect(sha256(path.join(ROOT, dir, f)), `${dir}/${f}`).toBe(rootHash);
      }
    }
  });
});
