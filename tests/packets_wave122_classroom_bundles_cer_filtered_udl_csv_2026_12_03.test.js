// @vitest-environment jsdom
// Wave 122 (2026-12-03):
// - Classroom bundle .zip parity across Read-Along (06-Cornell-Notes.docx worked examples + multi-language RTL), STEM Labs CER Lab Report .docx (Practice worked examples + RTL + Check omission), and all-Check Unit Playlist mode guard
// - Filtered group scope in Results UDL CSV export (saveUdlCsv synced with #group-search / MTSS tier filters while preserving 13-column schema)
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import zlib from 'node:zlib';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function readZipEntryBytes(bytes, entryName) {
  const buf = Buffer.from(bytes);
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
    if (name === entryName) {
      return method === 8 ? zlib.inflateRawSync(raw) : raw;
    }
    off = dataStart + compSize;
  }
  return null;
}

function readZipEntryUtf8(bytes, entryName) {
  const raw = readZipEntryBytes(bytes, entryName);
  return raw ? raw.toString('utf8') : '';
}

async function until(fn, timeoutMs = 3500) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 20));
  }
  return fn();
}

function mountPage(htmlFile, { preload = [] } = {}) {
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
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = (blob) => {
    downloads.push(blob);
    return `blob:w122-${downloads.length}`;
  };
  w.URL.revokeObjectURL = () => {};
  for (const s of [...preload, ...scripts]) {
    if (!s || /^https?:/.test(s) || /^vendor\//i.test(s)) continue;
    w.eval(read(s));
  }
  if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, downloads };
}

describe('Wave 122: Classroom Bundle Parity, STEM CER Lab Report .docx, and Filtered Subgroup UDL CSV', () => {
  it('includes Practice worked examples and multi-language RTL glossary in Read-Along bundled 06-Cornell-Notes.docx and guards all-Check Unit Playlist mode', async () => {
    // 1. Static parity check on Read-Along bundle and Playlist all-Check mode
    const raSrc = read('packets-read-along.js');
    const cnIdx = indexOfOrThrow(raSrc, "filename: '06-Cornell-Notes.docx'");
    expect(cnIdx).toBeGreaterThan(0);
    const cnBlock = raSrc.slice(cnIdx - 500, cnIdx + 40);
    // 2026-12-07: since 2026-12-06 a Check bundle leaves both out of the Cornell notes (check parity); Practice still has them.
    expect(cnBlock).toContain('workedExamples: isCheckBundleCn ? undefined : RA_CORNELL_WORKED_EXAMPLES,');
    expect(cnBlock).toContain('homeLanguages: cleanHomeLanguages(state.homeLanguages)');
    expect(cnBlock).toContain('bilingualGlossary: isCheckBundleCn ? undefined : cleanGlossaryObj(state.bilingualGlossary),');
    expect(raSrc).toContain("var isCheckBundleCn = cnPayload.mode === 'probe';");

    const plSrc = read('packets-playlist.js');
    expect(plSrc).toContain("mode: allCheckStages ? 'probe' : 'practice'");

    // 2. Live Read-Along classroom bundle .zip unzip & inspect 06-Cornell-Notes.docx
    const { w, d, downloads } = mountPage('packets-read-along.html', {
      preload: ['packets_zip.js', 'packets_docx.js', 'packets-print-cards.js'],
    });
    const titleEl = d.getElementById('f-title');
    const textEl = d.getElementById('f-text');
    titleEl.value = 'Why Seasons Change';
    titleEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    textEl.value = 'Earth travels in a wide orbit around the sun every year.\n\nBecause Earth tilts on its axis, sunlight strikes each hemisphere at different angles.';
    textEl.dispatchEvent(new w.Event('input', { bubbles: true }));

    const cbs = [...d.querySelectorAll('#bilingual-langs input[type="checkbox"]')];
    for (const cb of cbs) {
      if (cb.value === 'es' || cb.value === 'ar') {
        cb.checked = true;
        cb.dispatchEvent(new w.Event('change', { bubbles: true }));
      }
    }
    const gBox = d.getElementById('f-glossary');
    gBox.value = 'Orbit | es:\u00d3rbita | ar:\u0645\u062f\u0627\u0631\nAxis | es:Eje | ar:\u0645\u062d\u0648\u0631';
    gBox.dispatchEvent(new w.Event('input', { bubbles: true }));

    // Trigger bundle download via button after building packet (save button or step build)
    const stepTabs = [...d.querySelectorAll('.step-tab, [data-go]')];
    const lastTab = stepTabs.find((b) => b.getAttribute('data-go') === '3' || b.getAttribute('data-go') === '4');
    if (lastTab) lastTab.click();
    const bundleBtn = d.getElementById('download-bundle');
    expect(await until(() => bundleBtn && !bundleBtn.hidden && !bundleBtn.disabled)).toBe(true);
    const beforeLen = downloads.length;
    bundleBtn.click();
    expect(await until(() => downloads.length > beforeLen)).toBe(true);

    const zipBlob = downloads[downloads.length - 1];
    const zipBytes = new Uint8Array(await zipBlob.arrayBuffer());
    const cornellDocxBytes = readZipEntryBytes(zipBytes, '06-Cornell-Notes.docx');
    expect(cornellDocxBytes).not.toBeNull();
    const cornellXml = readZipEntryUtf8(cornellDocxBytes, 'word/document.xml');
    expect(cornellXml).toContain('Worked Example Reference (Practice)');
    expect(cornellXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(cornellXml).toContain('\u00d3rbita');
    expect(cornellXml).toContain('<w:rtl/>');
    expect(cornellXml).toContain('\u0645\u062f\u0627\u0631');
  });

  it('includes Practice worked examples and multi-language RTL glossary in STEM CER Lab Report .docx and omits both in Check mode', async () => {
    const { w, d } = mountPage('packets-stem-lab.html', {
      preload: ['packets_zip.js', 'packets_docx.js'],
    });
    let captured = null;
    w.AlloPacketDocx.downloadDocx = (res) => { captured = res; return true; };

    d.getElementById('next-1').click();
    const cbs = [...d.querySelectorAll('#bilingual-langs input[type="checkbox"]')];
    for (const cb of cbs) {
      if (cb.value === 'es' || cb.value === 'ar') {
        cb.checked = true;
        cb.dispatchEvent(new w.Event('change', { bubbles: true }));
      }
    }
    const gBox = d.getElementById('f-glossary');
    gBox.value = 'Circuit | es:Circuito | ar:\u062f\u0627\u0626\u0631\u0629 \u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629\nCurrent | es:Corriente | ar:\u062a\u064a\u0627\u0631';
    gBox.dispatchEvent(new w.Event('input', { bubbles: true }));

    // Build in Practice mode and export CER .docx
    d.getElementById('next-2').click();
    expect(await until(() => !d.getElementById('download-cer-docx').hidden)).toBe(true);
    d.getElementById('download-cer-docx').click();
    expect(await until(() => !!captured)).toBe(true);
    const pracXml = readZipEntryUtf8(captured.bytes, 'word/document.xml');
    expect(pracXml).toContain('Worked Example Reference (Practice)');
    expect(pracXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(pracXml).toContain('Circuito');
    expect(pracXml).toContain('<w:rtl/>');
    expect(pracXml).toContain('\u062a\u064a\u0627\u0631');

    // Switch to Check (probe) mode, rebuild, and re-export CER .docx
    captured = null;
    d.getElementById('back-3').click();
    const probeRadio = d.querySelector('input[name="mode"][value="probe"]');
    expect(probeRadio).not.toBeNull();
    probeRadio.checked = true;
    probeRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('next-2').click();
    d.getElementById('download-cer-docx').click();
    expect(await until(() => !!captured)).toBe(true);
    const chkXml = readZipEntryUtf8(captured.bytes, 'word/document.xml');
    expect(chkXml).not.toContain('Worked Example Reference (Practice)');
    expect(chkXml).not.toContain('Key Vocabulary / Bilingual Glossary');
  });

  it('scopes Results UDL CSV export to the active filtered learner group while preserving the 13-column schema and full-class default', async () => {
    const { w, d, downloads } = mountPage('packets-results.html');
    const names = ['CobaltFox1', 'CobaltOwl2', 'CedarElk3', 'PineJay4', 'RiverCat5', 'StoneBat6', 'MapleDog7', 'CoralAnt8'];
    const files = names.map((nm, idx) => new w.File([JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'w122-udl-filter',
      revision: '1',
      lessonTitle: 'Fractions Practice',
      learnerName: nm,
      sessionId: `w122-s-${idx}`,
      packet: { mode: 'practice' },
      activityTitles: { manip_fractions: 'Fractions' },
      startedLocal: '2026-12-03T12:00:00-05:00',
      finishedLocal: '2026-12-03T12:04:00-05:00',
      durationMs: 240000,
      summary: { items: 2, done: 2, firstTry: 2, afterRetry: 0, missed: 0, practised: 0 },
      items: [{ n: 1, itemId: 'f1', activity: 'manip_fractions', word: '1/2', target: '1/2', responses: ['1/2'], attempts: 1, correct: true, firstTry: true, done: true, ms: 4000, supports: { workedExample: 2, bilingualBridge: 1 } }],
    })], `${nm.toLowerCase()}.json`, { type: 'application/json' }));

    const rIn = d.getElementById('files');
    Object.defineProperty(rIn, 'files', { configurable: true, value: files });
    rIn.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !!d.getElementById('group-search') && !d.getElementById('save-udl-csv').disabled)).toBe(true);

    // 1. Unfiltered export includes all 8 students (13 columns)
    d.getElementById('save-udl-csv').click();
    expect(await until(() => downloads.length === 1)).toBe(true);
    const fullCsv = (await downloads[0].text()).replace(/^\uFEFF/, '').trim().split(/\r?\n/);
    expect(fullCsv.length).toBe(9);
    expect(fullCsv[0].split(',').length).toBe(13);

    // 2. Filtered export includes ONLY the 2 Cobalt* students and updates status text cleanly
    const searchEl = d.getElementById('group-search');
    searchEl.value = 'Cobalt';
    searchEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => {
      const we = d.querySelector('[data-group-worked-examples="1"]');
      return we && we.textContent.includes('2 students (4 views)');
    })).toBe(true);

    d.getElementById('save-udl-csv').click();
    expect(await until(() => downloads.length === 2)).toBe(true);
    const filtCsv = (await downloads[1].text()).replace(/^\uFEFF/, '').trim().split(/\r?\n/);
    expect(filtCsv.length).toBe(3);
    expect(filtCsv[0].split(',').length).toBe(13);
    const joined = filtCsv.join('\n');
    expect(joined).toContain('"CobaltFox1"');
    expect(joined).toContain('"CobaltOwl2"');
    expect(joined).not.toContain('"CedarElk3"');
    expect(joined).toContain('Bilingual bridge (1)');
    expect(d.getElementById('take-said').textContent).toContain('2 of 8 filtered students');
  });
});
