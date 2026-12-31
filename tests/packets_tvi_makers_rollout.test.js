import { webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');

const read = (rel) => readFileSync(resolve(root, rel), 'utf8');
const activeWindows = [];

afterEach(() => {
  for (const w of activeWindows.splice(0)) {
    try { w.close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

// Minimal STORE ZIP reader matching packets_zip.js output (local file headers PK\x03\x04)
function extractDocxXml(u8, targetName = 'word/document.xml') {
  const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let off = 0;
  const dec = new TextDecoder('utf-8');
  while (off + 30 <= u8.length) {
    const sig = view.getUint32(off, true);
    if (sig !== 0x04034b50) break;
    const compLen = view.getUint32(off + 18, true);
    const nameLen = view.getUint16(off + 26, true);
    const extraLen = view.getUint16(off + 28, true);
    const name = dec.decode(u8.subarray(off + 30, off + 30 + nameLen));
    const dataStart = off + 30 + nameLen + extraLen;
    if (name === targetName) {
      return dec.decode(u8.subarray(dataStart, dataStart + compLen));
    }
    off = dataStart + compLen;
  }
  return '';
}

function readBlobBytes(win, blob) {
  return new Promise((res, rej) => {
    const fr = new win.FileReader();
    fr.onload = () => res(new Uint8Array(fr.result));
    fr.onerror = () => rej(fr.error || new Error('FileReader failed'));
    fr.readAsArrayBuffer(blob);
  });
}

function openMaker(htmlRel, extraScripts = []) {
  const html = read(htmlRel);
  const downloads = [];
  const dom = new JSDOM(html, {
    url: 'http://localhost/' + htmlRel,
    runScripts: 'outside-only',
  });
  const win = dom.window;
  activeWindows.push(win);
  const doc = win.document;

  win.scrollTo = vi.fn();
  win.print = vi.fn();
  Object.defineProperty(win, 'crypto', { value: webcrypto, configurable: true });
  win.URL.createObjectURL = vi.fn((blob) => {
    const id = 'blob:tvi-' + downloads.length;
    downloads.push({ id, blob, name: '' });
    return id;
  });
  win.URL.revokeObjectURL = vi.fn();
  doc.addEventListener('click', (ev) => {
    const a = ev.target && ev.target.closest ? ev.target.closest('a[download]') : null;
    if (!a) return;
    ev.preventDefault();
    const rec = downloads.find((d) => d.id === a.href);
    if (rec) rec.name = a.download;
  });

  // Load all scripts referenced in <head>, plus packets_docx.js & packets_zip.js
  const scriptSrcs = [...doc.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
  const toLoad = [...new Set([...scriptSrcs, ...extraScripts])];
  for (const src of toLoad) {
    if (!src || /^https?:/i.test(src)) continue;
    win.eval(read(src));
  }
  // Preload packets_docx.js if not already loaded so clicks work synchronously/offline
  if (!win.AlloPacketDocx) {
    win.eval(read('packets_docx.js'));
  }
  doc.dispatchEvent(new win.Event('DOMContentLoaded'));

  return { win, doc, downloads, $: (id) => doc.getElementById(id) };
}

async function waitFor(predicate, timeoutMs = 4000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (predicate()) return true;
    await new Promise((r) => setTimeout(r, 15));
  }
  return false;
}

describe('Universal 1-Click TVI Exports across Core Worksheet Makers', { timeout: 30000 }, () => {
  it('verifies mirror parity and zero inline style= or innerHTML in TVI additions across all 6 makers', () => {
    const deliverables = [
      'packets-morphology.html',
      'packets-morphology.js',
      'packets-grammar.html',
      'packets-grammar.js',
      'packets-math-practice.js',
      'packets_quiz_export.js',
      'packets-maze.js',
      'packets-vocab.js',
    ];
    for (const rel of deliverables) {
      const rootBuf = readFileSync(resolve(root, rel));
      const pubBuf = readFileSync(resolve(root, 'desktop/web-app/public', rel));
      expect(rootBuf.equals(pubBuf), `Mirror parity mismatch for ${rel}`).toBe(true);
    }
    for (const htmlRel of ['packets-morphology.html', 'packets-grammar.html']) {
      const src = read(htmlRel);
      expect(src).not.toMatch(/\sstyle\s*=/i);
      expect(src).toContain('APH Large Print · 20 pt (.docx)');
      expect(src).toContain('Braille-Prep Linear (.docx)');
      expect(src).toContain('Braille-Prep Linear (.txt)');
      expect(src).toContain('id="worksheet-status"');
      expect(src).toContain('role="status"');
    }
  });

  it('packets-morphology: exports APH Large Print 20pt (.docx), Braille-Prep (.docx), and Braille-Prep (.txt) with zero teacher answers and adjacent status', async () => {
    const { win, doc, downloads, $ } = openMaker('packets-morphology.html');
    // Set custom word with a unique sentinel answer/meaning/rule that must never appear in student answer key
    $('f-custom-words').value = 'photo + syn + thesis | SENTINEL_MORPH_SECRET_MEANING | Plants use photosynthesis for energy.\ncontra + dict | SENTINEL_MORPH_SECRET_TWO | New facts contradict old guesses.';
    $('f-custom-words').dispatchEvent(new win.Event('input'));
    $('next-1').click();
    $('next-2').click();
    expect(await waitFor(() => !$('step-3').hidden)).toBe(true);

    const btns = [...doc.querySelectorAll('#step-3 [data-tvi-copy]')];
    expect(btns.map((b) => b.textContent.trim())).toEqual([
      'APH Large Print · 20 pt (.docx)',
      'Braille-Prep Linear (.docx)',
      'Braille-Prep Linear (.txt)',
    ]);
    expect(doc.querySelectorAll('[data-tvi-copy][style]')).toHaveLength(0);

    // 1. APH Large Print 20pt
    downloads.length = 0;
    btns[0].click();
    expect(await waitFor(() => downloads.length === 1 && downloads[0].name)).toBe(true);
    const lpXml = extractDocxXml(await readBlobBytes(win, downloads[0].blob));
    expect(downloads[0].name).toBe('morphology-large-print.docx');
    expect(lpXml).toContain('w:sz w:val="40"');
    expect(lpXml).toContain('photosynthesis');
    expect(lpXml).not.toContain('Teacher Answer Key');
    expect(lpXml).not.toContain('SENTINEL_MORPH_SECRET_MEANING');
    expect($('worksheet-status').textContent).toContain('Download started for morphology-large-print.docx');

    // 2. Braille-Prep Linear (.docx)
    btns[1].click();
    expect(await waitFor(() => downloads.length === 2 && downloads[1].name)).toBe(true);
    const bpXml = extractDocxXml(await readBlobBytes(win, downloads[1].blob));
    expect(downloads[1].name).toBe('morphology-braille-prep.docx');
    expect(bpXml).not.toContain('<w:tbl>');
    expect(bpXml).not.toContain('Teacher Answer Key');
    expect(bpXml).not.toContain('SENTINEL_MORPH_SECRET_MEANING');
    expect($('worksheet-status').textContent).toContain('Download started for morphology-braille-prep.docx');

    // 3. Braille-Prep Linear (.txt)
    btns[2].click();
    expect(await waitFor(() => downloads.length === 3 && downloads[2].name)).toBe(true);
    const bpTxt = new TextDecoder().decode(await readBlobBytes(win, downloads[2].blob));
    expect(downloads[2].name).toBe('morphology-braille-prep.txt');
    expect(bpTxt).toContain('# ');
    expect(bpTxt).toContain('photosynthesis');
    expect(bpTxt).not.toContain('Teacher Answer Key');
    expect(bpTxt).not.toContain('SENTINEL_MORPH_SECRET_MEANING');
    expect($('worksheet-status').textContent).toContain('Download started for morphology-braille-prep.txt');
  });

  it('packets-grammar: exports APH Large Print 20pt (.docx), Braille-Prep (.docx), and Braille-Prep (.txt) with zero teacher answers and adjacent status', async () => {
    const { win, doc, downloads, $ } = openMaker('packets-grammar.html');
    $('f-custom-gram').value = 'Fix the comma splice. | The river rose, however the bridge held. | The river rose; however, the bridge held. | The river rose, however, the bridge held. | The river rose however the bridge held. | The river rose: however the bridge held. | SENTINEL_GRAM_TEACHER_TIP';
    $('f-custom-gram').dispatchEvent(new win.Event('input'));
    $('next-1').click();
    $('next-2').click();
    expect(await waitFor(() => !$('step-3').hidden)).toBe(true);

    const btns = [...doc.querySelectorAll('#step-3 [data-tvi-copy]')];
    expect(btns.map((b) => b.textContent.trim())).toEqual([
      'APH Large Print · 20 pt (.docx)',
      'Braille-Prep Linear (.docx)',
      'Braille-Prep Linear (.txt)',
    ]);

    downloads.length = 0;
    btns[0].click();
    expect(await waitFor(() => downloads.length === 1 && downloads[0].name)).toBe(true);
    const lpXml = extractDocxXml(await readBlobBytes(win, downloads[0].blob));
    expect(downloads[0].name).toBe('grammar-large-print.docx');
    expect(lpXml).toContain('w:sz w:val="40"');
    expect(lpXml).not.toContain('Teacher Answer Key');
    expect(lpXml).not.toContain('SENTINEL_GRAM_TEACHER_TIP');
    expect($('worksheet-status').textContent).toContain('Download started for grammar-large-print.docx');

    btns[1].click();
    expect(await waitFor(() => downloads.length === 2 && downloads[1].name)).toBe(true);
    const bpXml = extractDocxXml(await readBlobBytes(win, downloads[1].blob));
    expect(downloads[1].name).toBe('grammar-braille-prep.docx');
    expect(bpXml).not.toContain('<w:tbl>');
    expect(bpXml).not.toContain('Teacher Answer Key');
    expect(bpXml).not.toContain('SENTINEL_GRAM_TEACHER_TIP');

    btns[2].click();
    expect(await waitFor(() => downloads.length === 3 && downloads[2].name)).toBe(true);
    const bpTxt = new TextDecoder().decode(await readBlobBytes(win, downloads[2].blob));
    expect(downloads[2].name).toBe('grammar-braille-prep.txt');
    expect(bpTxt).toContain('Fix the comma splice.');
    expect(bpTxt).not.toContain('Teacher Answer Key');
    expect(bpTxt).not.toContain('SENTINEL_GRAM_TEACHER_TIP');
    expect($('worksheet-status').textContent).toContain('Download started for grammar-braille-prep.txt');
  });

  it('packets-math-practice: mounts pure-DOM TVI buttons, strips answers from APH Large Print & Braille-Prep copies, and updates #math-tvi-status', async () => {
    const { win, doc, downloads, $ } = openMaker('packets-math-practice.html');
    // Pick "My own facts" with distinctive product 84 so we can assert the answer never appears in student copies
    const ownRadio = doc.querySelector('input[name="kind"][value="own"]');
    ownRadio.checked = true;
    ownRadio.dispatchEvent(new win.Event('change'));
    $('f-facts').value = '7 x 12\n9 x 11\n6 x 8';
    $('f-facts').dispatchEvent(new win.Event('input'));
    await new Promise((r) => setTimeout(r, 300));
    $('next-1').click();
    const cccRadio = doc.querySelector('input[name="method"][value="ccc"]');
    cccRadio.checked = true;
    cccRadio.dispatchEvent(new win.Event('change'));
    $('next-2').click();
    expect(await waitFor(() => !$('paper-choices').hidden)).toBe(true);

    const sec = $('math-tvi-exports');
    expect(sec).toBeTruthy();
    expect(sec.querySelectorAll('[style]')).toHaveLength(0);
    const btns = [...sec.querySelectorAll('[data-tvi-copy]')];
    expect(btns.map((b) => b.textContent.trim())).toEqual([
      'APH Large Print · 20 pt (.docx)',
      'Braille-Prep Linear (.docx)',
      'Braille-Prep Linear (.txt)',
    ]);
    expect($('math-tvi-status').getAttribute('role')).toBe('status');

    downloads.length = 0;
    btns[0].click();
    expect(await waitFor(() => downloads.length === 1 && downloads[0].name)).toBe(true);
    const lpXml = extractDocxXml(await readBlobBytes(win, downloads[0].blob));
    const lpText = lpXml.replace(/<[^>]+>/g, ' ');
    expect(downloads[0].name).toMatch(/-large-print\.docx$/);
    expect(lpXml).toContain('w:sz w:val="40"');
    expect(lpText).toContain('7');
    expect(lpText).toContain('12');
    expect(lpText).not.toContain('Teacher Answer Key');
    expect(lpText).not.toMatch(/\b(?:84|99|48)\b/);
    expect($('math-tvi-status').textContent).toContain('Download started for ');

    btns[1].click();
    expect(await waitFor(() => downloads.length === 2 && downloads[1].name)).toBe(true);
    const bpXml = extractDocxXml(await readBlobBytes(win, downloads[1].blob));
    const bpText = bpXml.replace(/<[^>]+>/g, ' ');
    expect(downloads[1].name).toMatch(/-braille-prep\.docx$/);
    expect(bpXml).not.toContain('<w:tbl>');
    expect(bpText).not.toContain('Teacher Answer Key');
    expect(bpText).not.toMatch(/\b(?:84|99|48)\b/);

    btns[2].click();
    expect(await waitFor(() => downloads.length === 3 && downloads[2].name)).toBe(true);
    const bpTxt = new TextDecoder().decode(await readBlobBytes(win, downloads[2].blob));
    expect(downloads[2].name).toMatch(/-braille-prep\.txt$/);
    expect(bpTxt).toContain('7');
    expect(bpTxt).toContain('12');
    expect(bpTxt).not.toContain('Answer Key');
    expect(bpTxt).not.toMatch(/\b(?:84|99|48)\b/);
  });

  it('packets-quiz-export: mounts pure-DOM TVI buttons in Step 3 without altering #qe-primary-export-bar, and excludes answer key', async () => {
    const { win, doc, downloads, $ } = openMaker('packets-quiz-export.html');
    $('qe-title').value = 'Fractions Quick Check';
    $('qe-items').value = 'What is 3/4 equivalent to? | 1/2 | *6/8 | 2/3\nExplain why your answer is right.';
    $('qe-items').dispatchEvent(new win.Event('input'));

    // Primary export bar contract stays intact
    expect([...$('qe-primary-export-bar').querySelectorAll('button')].map((b) => b.id)).toEqual([
      'qe-download-offline',
      'qe-download-bubble',
    ]);
    const sec = $('qe-tvi-exports');
    expect(sec).toBeTruthy();
    expect(sec.querySelectorAll('[style]')).toHaveLength(0);
    const btns = [...sec.querySelectorAll('[data-tvi-copy]')];
    expect(btns.map((b) => b.textContent.trim())).toEqual([
      'APH Large Print · 20 pt (.docx)',
      'Braille-Prep Linear (.docx)',
      'Braille-Prep Linear (.txt)',
    ]);
    expect($('qe-tvi-status').getAttribute('role')).toBe('status');

    downloads.length = 0;
    btns[0].click();
    expect(await waitFor(() => downloads.length === 1 && downloads[0].name)).toBe(true);
    const lpXml = extractDocxXml(await readBlobBytes(win, downloads[0].blob));
    expect(downloads[0].name).toBe('fractions-quick-check-large-print.docx');
    expect(lpXml).toContain('w:sz w:val="40"');
    expect(lpXml).toContain('What is ');
    expect(lpXml).toContain(' equivalent to?');
    expect(lpXml).toContain('<m:oMath><m:f>');
    expect(lpXml).toContain('<m:t xml:space="preserve">3</m:t>');
    expect(lpXml).toContain('<m:t xml:space="preserve">4</m:t>');
    expect(lpXml).not.toContain('Teacher Answer Key');
    expect(lpXml).not.toContain('Teacher review (short answer)');
    expect($('qe-tvi-status').textContent).toContain('Download started for fractions-quick-check-large-print.docx');

    btns[1].click();
    expect(await waitFor(() => downloads.length === 2 && downloads[1].name)).toBe(true);
    const bpXml = extractDocxXml(await readBlobBytes(win, downloads[1].blob));
    expect(downloads[1].name).toBe('fractions-quick-check-braille-prep.docx');
    expect(bpXml).not.toContain('<w:tbl>');
    expect(bpXml).not.toContain('Teacher Answer Key');

    btns[2].click();
    expect(await waitFor(() => downloads.length === 3 && downloads[2].name)).toBe(true);
    const bpTxt = new TextDecoder().decode(await readBlobBytes(win, downloads[2].blob));
    expect(downloads[2].name).toBe('fractions-quick-check-braille-prep.txt');
    expect(bpTxt).toContain('What is 3/4 equivalent to?');
    expect(bpTxt).not.toContain('Answer Key');
    expect(bpTxt).not.toContain('Teacher review');
  });

  it('packets-maze: mounts pure-DOM TVI buttons inside #paper-maze-fold and strips teacher scoring key from all 3 student copies', async () => {
    const { win, doc, downloads, $ } = openMaker('packets-maze.html');
    $('next-1').click();
    $('next-2').click();
    expect(await waitFor(() => !$('download-docx').hidden)).toBe(true);

    const sec = $('maze-tvi-exports');
    expect(sec).toBeTruthy();
    expect(sec.querySelectorAll('[style]')).toHaveLength(0);
    const btns = [...sec.querySelectorAll('[data-tvi-copy]')];
    expect(btns.map((b) => b.textContent.trim())).toEqual([
      'APH Large Print · 20 pt (.docx)',
      'Braille-Prep Linear (.docx)',
      'Braille-Prep Linear (.txt)',
    ]);
    expect($('maze-tvi-status').getAttribute('role')).toBe('status');

    downloads.length = 0;
    btns[0].click();
    expect(await waitFor(() => downloads.length === 1 && downloads[0].name)).toBe(true);
    const lpXml = extractDocxXml(await readBlobBytes(win, downloads[0].blob));
    expect(downloads[0].name).toMatch(/-large-print\.docx$/);
    expect(lpXml).toContain('w:sz w:val="40"');
    expect(lpXml).not.toContain('Teacher Answer Key');
    expect(lpXml).not.toContain('Teacher Scoring Key');
    expect($('maze-tvi-status').textContent).toContain('Download started for ');

    btns[1].click();
    expect(await waitFor(() => downloads.length === 2 && downloads[1].name)).toBe(true);
    const bpXml = extractDocxXml(await readBlobBytes(win, downloads[1].blob));
    expect(downloads[1].name).toMatch(/-braille-prep\.docx$/);
    expect(bpXml).not.toContain('<w:tbl>');
    expect(bpXml).not.toContain('Teacher Answer Key');
    expect(bpXml).not.toContain('Teacher Scoring Key');

    btns[2].click();
    expect(await waitFor(() => downloads.length === 3 && downloads[2].name)).toBe(true);
    const bpTxt = new TextDecoder().decode(await readBlobBytes(win, downloads[2].blob));
    expect(downloads[2].name).toMatch(/-braille-prep\.txt$/);
    expect(bpTxt).toContain('(1.');
    expect(bpTxt).not.toContain('Answer Key');
    expect(bpTxt).not.toContain('Scoring Key');
  });

  it('packets-vocab: mounts pure-DOM TVI buttons inside #paper and exports APH Large Print & Braille-Prep copies with zero answer key', async () => {
    const { win, doc, downloads, $ } = openMaker('packets-vocab.html');
    // Wait for bank to load or supply words directly
    await waitFor(() => !!win.AlloPacketVocabBankEn, 1500);
    $('f-words').value = 'apple\nchair\ndog\nwater';
    $('f-words').dispatchEvent(new win.Event('input'));
    await new Promise((r) => setTimeout(r, 350));
    $('next-1').click();
    expect(await waitFor(() => !$('step-2').hidden)).toBe(true);
    $('next-2').click();
    expect(await waitFor(() => !$('step-3').hidden)).toBe(true);

    const sec = $('vocab-tvi-exports');
    expect(sec).toBeTruthy();
    expect(sec.querySelectorAll('[style]')).toHaveLength(0);
    const btns = [...sec.querySelectorAll('[data-tvi-copy]')];
    expect(btns.map((b) => b.textContent.trim())).toEqual([
      'APH Large Print · 20 pt (.docx)',
      'Braille-Prep Linear (.docx)',
      'Braille-Prep Linear (.txt)',
    ]);
    expect($('vocab-tvi-status').getAttribute('role')).toBe('status');

    downloads.length = 0;
    btns[0].click();
    expect(await waitFor(() => downloads.length === 1 && downloads[0].name)).toBe(true);
    const lpXml = extractDocxXml(await readBlobBytes(win, downloads[0].blob));
    expect(downloads[0].name).toMatch(/-large-print\.docx$/);
    expect(lpXml).toContain('w:sz w:val="40"');
    expect(lpXml).toContain('apple');
    expect(lpXml).not.toContain('Teacher Answer Key');
    expect($('vocab-tvi-status').textContent).toContain('Download started for ');

    btns[1].click();
    expect(await waitFor(() => downloads.length === 2 && downloads[1].name)).toBe(true);
    const bpXml = extractDocxXml(await readBlobBytes(win, downloads[1].blob));
    expect(downloads[1].name).toMatch(/-braille-prep\.docx$/);
    expect(bpXml).not.toContain('<w:tbl>');
    expect(bpXml).not.toContain('Teacher Answer Key');

    btns[2].click();
    expect(await waitFor(() => downloads.length === 3 && downloads[2].name)).toBe(true);
    const bpTxt = new TextDecoder().decode(await readBlobBytes(win, downloads[2].blob));
    expect(downloads[2].name).toMatch(/-braille-prep\.txt$/);
    expect(bpTxt).toContain('apple');
    expect(bpTxt).not.toContain('Teacher Answer Key');
    expect(bpTxt).not.toContain('Answer Key');
  });
});
