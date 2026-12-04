// @vitest-environment jsdom
// Wave 125 (2026-12-03):
// - Complete Check-mode glossary & worked-example parity across Vocabulary (packets-vocab.js),
//   Unit Playlists (packets-playlist.js all-Check live preview/passport/DOCX/outline), and
//   Word Sounds (packets-make.js packetOptions defense-in-depth)
// - Accurate offline page-size ("about X.X MB") verification across Packets HTML maker pages
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import zlib from 'node:zlib';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function listZipEntries(bytes) {
  const buf = Buffer.from(bytes);
  const out = {};
  let off = 0;
  while (off + 30 <= buf.length) {
    if (buf.readUInt32LE(off) !== 0x04034b50) break;
    const method = buf.readUInt16LE(off + 8);
    const compSize = buf.readUInt32LE(off + 18);
    const nameLen = buf.readUInt16LE(off + 26);
    const extraLen = buf.readUInt16LE(off + 28);
    const name = buf.slice(off + 30, off + 30 + nameLen).toString('utf8');
    const dataStart = off + 30 + nameLen + extraLen;
    const raw = buf.slice(dataStart, dataStart + compSize);
    out[name] = method === 8 ? zlib.inflateRawSync(raw) : raw;
    off = dataStart + compSize;
  }
  return out;
}

function readZipEntryUtf8(bytes, entryName) {
  const map = listZipEntries(bytes);
  return map[entryName] ? map[entryName].toString('utf8') : '';
}

async function until(fn, timeoutMs = 4500) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 20));
  }
  return fn();
}

function mountPage(htmlFile, { preload = [], seedStorage = null } = {}) {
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
  const downloads = [];
  let copiedText = '';
  if (seedStorage && typeof seedStorage === 'object') {
    for (const [k, v] of Object.entries(seedStorage)) {
      w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    }
  }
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
  w.URL.createObjectURL = (blob) => {
    downloads.push(blob);
    return `blob:mock-${downloads.length}`;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  w.fetch = async (url) => {
    const rel = String(url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\.\//, '');
    const txt = read(rel);
    return {
      ok: true,
      status: 200,
      text: async () => txt,
      json: async () => JSON.parse(txt),
    };
  };
  for (const s of [...preload, ...scripts]) {
    if (/^https?:/i.test(s)) continue;
    w.eval(read(s));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, downloads, getCopied: () => copiedText, resetCopied: () => { copiedText = ''; } };
}

describe('Wave 125: Complete Check-Mode Parity Across Vocabulary, Unit Playlists, Word Sounds, & Offline MB Copy', () => {
  it('omits bilingual glossary from Vocabulary Check packets, Frayer/worksheet bundle, and voc-copy-summary while keeping Practice RTL intact', async () => {
    const ctx = mountPage('packets-vocab.html', {
      preload: ['packets_zip.js', 'packets_docx.js'],
    });
    const { w, d, downloads } = ctx;
    expect(await until(() => !!d.getElementById('f-words') && !!d.getElementById('next-1'))).toBe(true);

    // Enter 4 dictionary vocabulary words and wait for 250ms parser debounce
    const wordsEl = d.getElementById('f-words');
    wordsEl.value = 'habitat, predator, prey, cell';
    wordsEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 320));

    d.getElementById('next-1').click();
    expect(await until(() => !d.getElementById('step-2').hidden)).toBe(true);
    d.getElementById('next-2').click();
    expect(await until(() => !d.getElementById('step-3').hidden)).toBe(true);

    const cbs = [...d.querySelectorAll('#bilingual-langs input[type="checkbox"]')];
    for (const cb of cbs) {
      if (cb.value === 'es' || cb.value === 'ar') {
        cb.checked = true;
        cb.dispatchEvent(new w.Event('change', { bubbles: true }));
      }
    }
    const gBox = d.getElementById('f-glossary');
    gBox.value = 'habitat | es:h\u00e1bitat | ar:\u0645\u0648\u0637\u0646\npredator | es:depredador | ar:\u0645\u0641\u062a\u0631\u0633';
    gBox.dispatchEvent(new w.Event('input', { bubbles: true }));

    // 1. Practice mode: summary mentions Glossary: 2 terms
    const pracRadio = d.querySelector('input[name="mode"][value="practice"]');
    pracRadio.checked = true;
    pracRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !!d.getElementById('voc-copy-summary'))).toBe(true);

    ctx.resetCopied();
    d.getElementById('voc-copy-summary').click();
    expect(await until(() => ctx.getCopied().length > 0)).toBe(true);
    expect(ctx.getCopied()).toMatch(/Glossary:\s*2\s*terms/i);

    // 2. Switch to Check mode (keeping #f-glossary populated!)
    const chkRadio = d.querySelector('input[name="mode"][value="check"]');
    chkRadio.checked = true;
    chkRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => (d.getElementById('summary-facts')?.textContent || '').includes('A check.'))).toBe(true);

    ctx.resetCopied();
    d.getElementById('voc-copy-summary').click();
    expect(await until(() => ctx.getCopied().length > 0)).toBe(true);
    expect(ctx.getCopied()).not.toMatch(/Glossary:/i);

    const beforeChkZip = downloads.length;
    d.getElementById('download-bundle').click();
    expect(await until(() => downloads.length > beforeChkZip)).toBe(true);
    const chkZip = listZipEntries(new Uint8Array(await downloads[downloads.length - 1].arrayBuffer()));

    const chkInteractive = chkZip['01-Interactive-Packet.html'].toString('utf8');
    expect(chkInteractive).not.toContain('\u0645\u0648\u0637\u0646');
    const chkFrayerHtml = chkZip['09-Frayer-Model.html'].toString('utf8');
    expect(chkFrayerHtml).not.toContain('data-paper-glossary="1"');
    expect(chkFrayerHtml).not.toContain('data-paper-examples="1"');
    const chkFrayerXml = readZipEntryUtf8(chkZip['10-Frayer-Model.docx'], 'word/document.xml');
    expect(chkFrayerXml).not.toContain('Key Vocabulary / Bilingual Glossary');
    expect(chkFrayerXml).not.toContain('Worked Example Reference (Practice)');
  });

  it('omits glossary and worked examples across Unit Playlist live preview, Passport HTML, Word .docx, and outline when all stages are Check', async () => {
    // 1. Practice Playlist: glossary + worked examples appear in live preview, Passport HTML, DOCX, and outline
    const pracCtx = mountPage('packets-playlist.html', {
      preload: ['packets_zip.js', 'packets_docx.js'],
    });
    expect(await until(() => !!pracCtx.d.getElementById('next-1') && !!pracCtx.w.AlloPlaylistPrint)).toBe(true);
    pracCtx.d.getElementById('next-1').click();
    const pracCbs = [...pracCtx.d.querySelectorAll('#bilingual-langs input[type="checkbox"]')];
    for (const cb of pracCbs) {
      if (cb.value === 'es' || cb.value === 'ar') {
        cb.checked = true;
        cb.dispatchEvent(new pracCtx.w.Event('change', { bubbles: true }));
      }
    }
    const pracG = pracCtx.d.getElementById('f-glossary');
    pracG.value = 'Fraction | es:Fracci\u00f3n | ar:\u0643\u0633\u0631\nCircuit | es:Circuito | ar:\u062f\u0627\u0626\u0631\u0629';
    pracG.dispatchEvent(new pracCtx.w.Event('input', { bubbles: true }));
    pracCtx.d.getElementById('next-2').click();
    expect(await until(() => !!pracCtx.d.getElementById('pl-copy-outline'))).toBe(true);

    expect(pracCtx.d.getElementById('paper-pl-sheet').querySelector('[data-paper-glossary="1"]')).toBeTruthy();
    const pracPassport = pracCtx.w.AlloPlaylistPrint.buildPrintablePassportHtml();
    expect(pracPassport).toContain('data-paper-glossary="1"');
    expect(pracPassport).toContain('\u0643\u0633\u0631');
    const pracDocxPayload = pracCtx.w.AlloPlaylistPrint.buildDocxPayload();
    expect(pracDocxPayload.mode).toBe('practice');
    expect(pracDocxPayload.bilingualGlossary).toBeTruthy();

    // 2. All-Check Playlist: live preview, Passport HTML, DOCX payload, and Copy unit outline omit glossary & worked examples
    const chkStages = [
      { id: 'st_maze_monarch_g45', source: 'maze', activity: 'maze_reading', domain: 'Reading', label: 'Maze Reading Check', mode: 'probe', starterId: 'g4_5_monarch_journey' },
      { id: 'st_stem_circuit_series', source: 'stemLab', activity: 'stem_circuit', domain: 'STEM', label: 'Circuits Quick Check', mode: 'probe', starterId: 'circuit_series_basics' },
    ];
    const chkCtx = mountPage('packets-playlist.html', {
      preload: ['packets_zip.js', 'packets_docx.js'],
      seedStorage: {
        'alloflow-packets-playlist/1': {
          title: 'All-Check Unit Benchmark',
          arcId: '',
          stages: chkStages,
          adaptiveScaffold: false,
          homeLanguages: ['es', 'ar'],
          glossaryText: 'Fraction | es:Fracci\u00f3n | ar:\u0643\u0633\u0631\nCircuit | es:Circuito | ar:\u062f\u0627\u0626\u0631\u0629',
          stationMode: false,
          qrPublicKey: '',
          wsFont: 'arial',
          wsPageSize: 'letter',
        },
      },
    });
    expect(await until(() => !!chkCtx.d.getElementById('next-1') && !!chkCtx.w.AlloPlaylistPrint)).toBe(true);
    chkCtx.d.getElementById('next-1').click();
    chkCtx.d.getElementById('next-2').click();
    expect(await until(() => !!chkCtx.d.getElementById('pl-copy-outline'))).toBe(true);

    const chkSheet = chkCtx.d.getElementById('paper-pl-sheet');
    expect(chkSheet.querySelector('[data-paper-glossary="1"]')).toBeNull();
    expect(chkSheet.querySelector('[data-paper-examples="1"]')).toBeNull();

    const chkPassport = chkCtx.w.AlloPlaylistPrint.buildPrintablePassportHtml();
    expect(chkPassport).not.toContain('data-paper-glossary="1"');
    expect(chkPassport).not.toContain('data-paper-examples="1"');
    expect(chkPassport).not.toContain('\u0643\u0633\u0631');

    const chkPayload = chkCtx.w.AlloPlaylistPrint.buildDocxPayload();
    expect(chkPayload.mode).toBe('probe');
    expect(chkPayload.bilingualGlossary).toBeUndefined();
    expect(chkPayload.workedExamples).toBeUndefined();

    chkCtx.resetCopied();
    chkCtx.d.getElementById('pl-copy-outline').click();
    expect(await until(() => chkCtx.getCopied().length > 0)).toBe(true);
    expect(chkCtx.getCopied()).not.toMatch(/Glossary:/i);
    expect(chkCtx.getCopied()).toContain('Check integrity:');
  });

  it('guards Word Sounds packetOptions bilingualGlossary in Check mode and verifies accurate offline MB copy across maker pages', () => {
    const makeSrc = read('packets-make.js');
    const optIdx = makeSrc.indexOf('function packetOptions(');
    expect(optIdx).toBeGreaterThan(0);
    const optSlice = makeSrc.slice(optIdx, optIdx + 700);
    expect(optSlice).toContain("isCheckHelp");
    expect(optSlice).toContain("!isCheckHelp && Object.keys(glossObj).length > 0");

    const auditedPages = [
      'packets-aac.html',
      'packets-choice.html',
      'packets-compile.html',
      'packets-life-skills.html',
      'packets-manipulatives.html',
      'packets-math-practice.html',
      'packets-maze.html',
      'packets-packs.html',
      'packets-playlist.html',
      'packets-sel.html',
      'packets-stem-lab.html',
    ];
    for (const page of auditedPages) {
      const html = read(page);
      const mbMatch = html.match(/about\s+([0-9.]+)\s+MB/i);
      expect(mbMatch, `${page} has offline MB copy`).toBeTruthy();
      const refs = [...html.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)="([^"]+)"/gi)]
        .map((m) => m[1])
        .filter((r) => !/^https?:/i.test(r) && !r.startsWith('#') && !r.startsWith('data:') && existsSync(path.join(ROOT, r)));
      const totalBytes = [page, ...refs].reduce((sum, f) => sum + statSync(path.join(ROOT, f)).size, 0);
      const actualMb = totalBytes / (1024 * 1024);
      expect(Math.abs(Number(mbMatch[1]) - actualMb), `${page} MB accuracy (${mbMatch[1]} vs ${actualMb.toFixed(2)})`).toBeLessThan(0.15);
    }
  });
});
