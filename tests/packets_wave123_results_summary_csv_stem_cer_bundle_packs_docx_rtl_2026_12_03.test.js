// @vitest-environment jsdom
// Wave 123 (2026-12-03):
// - Filtered subgroup sync for Results Summary CSV (#save-csv) while preserving whole-class JSON backup (#save-bundle)
// - STEM Labs CER Lab Report printable HTML parity (Practice multi-language RTL glossary + worked examples, strict Check omission) & Classroom Bundle inclusion (05-CER-Lab-Report.html + 06-CER-Lab-Report.docx)
// - Starter Pack Library Quick-Print Word (.docx) native Word <w:rtl/> multi-language glossary & Check-mode defense-in-depth
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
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
  return { w, d, downloads };
}

describe('Wave 123: Results summary CSV filter parity, STEM CER HTML + bundle parity, and Starter Packs Word RTL', () => {
  it('syncs Results Summary CSV (#save-csv) with active subgroup filter while keeping whole-class JSON backup (#save-bundle) intact', async () => {
    const { w, d, downloads } = mountPage('packets-results.html');
    const names = ['CobaltFox1', 'CobaltOwl2', 'CedarElk3', 'PineJay4', 'RiverCat5', 'StoneBat6', 'MapleDog7', 'CoralAnt8'];
    const files = names.map((nm, idx) => new w.File([JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'w123-summary-filter',
      revision: '1',
      lessonTitle: 'Circuits Practice',
      learnerName: nm,
      sessionId: `w123-s-${idx}`,
      packet: { mode: 'practice' },
      activityTitles: { stem_circuit: 'Simple Circuit Lab' },
      startedLocal: '2026-12-03T13:00:00-05:00',
      finishedLocal: '2026-12-03T13:04:00-05:00',
      durationMs: 240000,
      summary: { items: 2, done: 2, firstTry: 2, afterRetry: 0, missed: 0, practised: 0 },
      items: [{ n: 1, itemId: 'c1', activity: 'stem_circuit', word: 'Circuit Item 1', target: '1', responses: ['1'], attempts: 1, correct: true, firstTry: true, done: true, ms: 3500 }],
    })], `${nm.toLowerCase()}.json`, { type: 'application/json' }));

    const rIn = d.getElementById('files');
    Object.defineProperty(rIn, 'files', { configurable: true, value: files });
    rIn.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !!d.getElementById('group-search') && !d.getElementById('save-csv').disabled)).toBe(true);

    // 1. Unfiltered summary CSV exports all 8 rows
    d.getElementById('save-csv').click();
    expect(await until(() => downloads.length === 1)).toBe(true);
    const fullLines = (await downloads[0].text()).replace(/^\uFEFF/, '').trim().split(/\r?\n/);
    expect(fullLines.length).toBe(9);
    expect(d.getElementById('take-said').textContent).toContain('8 rows, one for each result.');

    // 2. Filtered summary CSV exports only the 2 Cobalt* students and updates status text
    const searchEl = d.getElementById('group-search');
    searchEl.value = 'Cobalt';
    searchEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => d.querySelectorAll('#group-table tbody tr').length === 2)).toBe(true);

    d.getElementById('save-csv').click();
    expect(await until(() => downloads.length === 2)).toBe(true);
    const filtText = await downloads[1].text();
    const filtLines = filtText.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
    expect(filtLines.length).toBe(3);
    expect(filtText).toContain('CobaltFox1');
    expect(filtText).toContain('CobaltOwl2');
    expect(filtText).not.toContain('CedarElk3');
    expect(d.getElementById('take-said').textContent).toContain('2 rows across 2 of 8 filtered students.');

    // 3. Whole-class JSON backup (#save-bundle) STILL saves all 8 students regardless of filter
    d.getElementById('save-bundle').click();
    expect(await until(() => downloads.length === 3)).toBe(true);
    const bundleJson = JSON.parse(await downloads[2].text());
    expect(bundleJson.sessions.length).toBe(8);
  });

  it('gives STEM Labs CER HTML Practice RTL glossary + worked examples, strips both in Check mode, and bundles 05-CER-Lab-Report.html + 06-CER-Lab-Report.docx', async () => {
    const { w, d, downloads } = mountPage('packets-stem-lab.html', {
      preload: ['packets_zip.js', 'packets_docx.js'],
    });
    expect(await until(() => !!d.getElementById('next-1') && !!w.AlloStemLabPrint)).toBe(true);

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

    // Practice mode build + CER HTML + Classroom Bundle
    d.getElementById('next-2').click();
    expect(await until(() => !d.getElementById('download-bundle').hidden)).toBe(true);

    const pracCerHtml = w.AlloStemLabPrint.buildStemCerReportHtml();
    expect(pracCerHtml).toContain('data-paper-glossary="1"');
    expect(pracCerHtml).toContain('Circuito');
    expect(pracCerHtml).toContain('dir="rtl"');
    expect(pracCerHtml).toContain('\u062a\u064a\u0627\u0631');
    expect(pracCerHtml).toContain('data-paper-examples="1"');
    expect(pracCerHtml).toContain('Worked Example Reference (Practice)');
    // Strict monochrome check: no hex colors other than #000000 / #ffffff / #808080
    const nonMonoHex = [...pracCerHtml.matchAll(/#[0-9a-fA-F]{3,6}\b/g)]
      .map((m) => m[0].toLowerCase())
      .filter((h) => !['#000', '#000000', '#fff', '#ffffff', '#808080'].includes(h));
    expect(nonMonoHex).toEqual([]);

    const beforePrac = downloads.length;
    d.getElementById('download-bundle').click();
    expect(await until(() => downloads.length > beforePrac)).toBe(true);
    const pracZip = listZipEntries(new Uint8Array(await downloads[downloads.length - 1].arrayBuffer()));
    // 2026-12-07: every Classroom Bundle now opens with 00-README.txt (buildBundleReadme, added 2026-12-06).
    expect(Object.keys(pracZip).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-Packet.html',
      '02-Worksheet-Student.html',
      '03-Worksheet-With-Key.html',
      '04-Worksheet-Editable.docx',
      '05-CER-Lab-Report.html',
      '06-CER-Lab-Report.docx',
      '07-Teacher-DI-Script.html',
    ]);
    const bundledPracCerHtml = pracZip['05-CER-Lab-Report.html'].toString('utf8');
    expect(bundledPracCerHtml).toContain('data-paper-glossary="1"');
    expect(bundledPracCerHtml).toContain('data-paper-examples="1"');
    expect(bundledPracCerHtml).toContain('\u062f\u0627\u0626\u0631\u0629 \u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629');

    const bundledPracCerXml = readZipEntryUtf8(pracZip['06-CER-Lab-Report.docx'], 'word/document.xml');
    expect(bundledPracCerXml).toContain('Worked Example Reference (Practice)');
    expect(bundledPracCerXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(bundledPracCerXml).toContain('Circuito');
    expect(bundledPracCerXml).toContain('<w:rtl/>');
    expect(bundledPracCerXml).toContain('\u062a\u064a\u0627\u0631');

    // Switch to Check (probe) mode, rebuild, and confirm strict omission across Worksheet + CER HTML + CER .docx while preserving home-language directions
    d.getElementById('back-3').click();
    const probeRadio = d.querySelector('input[name="mode"][value="probe"]');
    probeRadio.checked = true;
    probeRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('next-2').click();

    const beforeChk = downloads.length;
    d.getElementById('download-bundle').click();
    expect(await until(() => downloads.length > beforeChk)).toBe(true);
    const chkZip = listZipEntries(new Uint8Array(await downloads[downloads.length - 1].arrayBuffer()));

    const chkStudentWs = chkZip['02-Worksheet-Student.html'].toString('utf8');
    expect(chkStudentWs).not.toContain('data-paper-glossary="1"');
    expect(chkStudentWs).not.toContain('data-paper-examples="1"');
    expect(chkStudentWs).toContain('data-bilingual-lang="ar"');

    const chkWsXml = readZipEntryUtf8(chkZip['04-Worksheet-Editable.docx'], 'word/document.xml');
    expect(chkWsXml).not.toContain('Key Vocabulary / Bilingual Glossary');
    expect(chkWsXml).not.toContain('Worked Example Reference (Practice)');

    const chkCerHtml = chkZip['05-CER-Lab-Report.html'].toString('utf8');
    expect(chkCerHtml).not.toContain('data-paper-glossary="1"');
    expect(chkCerHtml).not.toContain('data-paper-examples="1"');
    expect(chkCerHtml).toContain('data-bilingual-lang="es"');
    expect(chkCerHtml).toContain('data-bilingual-lang="ar"');

    const chkCerXml = readZipEntryUtf8(chkZip['06-CER-Lab-Report.docx'], 'word/document.xml');
    expect(chkCerXml).not.toContain('Key Vocabulary / Bilingual Glossary');
    expect(chkCerXml).not.toContain('Worked Example Reference (Practice)');
  });

  it('renders native Word <w:rtl/> multi-language glossaries in Starter Pack Quick-Print .docx and omits scaffolds on Check packs', async () => {
    const { w, d } = mountPage('packets-packs.html', {
      preload: ['packets_zip.js', 'packets_docx.js'],
    });
    expect(await until(() => !d.getElementById('library').hidden && !!w.AlloPacketPacks)).toBe(true);
    const P = w.AlloPacketPacks;

    // 1. Civics Branches ES + VI + AR RTL kit renders all 3 languages with native <w:rtl/> Arabic runs
    const civDocx = await P.buildPackDocx('oer_civics_branches_g68');
    const civXml = readZipEntryUtf8(civDocx.bytes, 'word/document.xml');
    expect(civXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(civXml).toContain('Legislativo');
    expect(civXml).toContain('L\u1eadp ph\u00e1p');
    expect(civXml).toContain('<w:rtl/>');
    expect(civXml).toContain('Worked Example Reference (Practice)');

    // 2. AAC Core Board ES + AR RTL kit renders both ES + AR with native <w:rtl/>
    const aacDocx = await P.buildPackDocx('oer_aac_core_16');
    const aacXml = readZipEntryUtf8(aacDocx.bytes, 'word/document.xml');
    expect(aacXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(aacXml).toContain('<w:rtl/>');
    expect(aacXml).toContain('Worked Example Reference (Practice)');

    // 3. Check-only starter packs strictly omit glossary and worked examples even when Arabic UDL default is selected, while keeping opt-in directions
    for (const checkId of ['oer_math_check_g2_a', 'oer_maze_bench_g45_a']) {
      const chkDocx = await P.buildPackDocx(checkId, { bilingualLang: 'ar' });
      const chkXml = readZipEntryUtf8(chkDocx.bytes, 'word/document.xml');
      expect(chkXml, checkId).not.toContain('Key Vocabulary / Bilingual Glossary');
      expect(chkXml, checkId).not.toContain('Worked Example Reference (Practice)');
      expect(chkXml, checkId).toContain('\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a');
    }
  });
});
