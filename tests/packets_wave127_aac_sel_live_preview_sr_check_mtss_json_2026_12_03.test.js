// @vitest-environment jsdom
// Wave 127 (2026-12-03):
// - AAC (#print-board-preview) & SEL (#paper-sel-sheet) Step 3 live paper preview WYSIWYG parity
//   (multi-language RTL bilingual glossary + How to Use / Model Example cards matching HTML & .docx)
// - Symbol Runner Check-mode bilingualGlossary guard in buildPacket() + summary/HTML/DOCX parity
// - Results MTSS Triage JSON (#export-mtss) filtered subgroup parity preserving whole-class cutpoints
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
  w.URL.createObjectURL = (blob) => {
    downloads.push(blob);
    return `blob:mock-${downloads.length}`;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  w.fetch = async (url) => {
    const rel = String(url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\.\//, '');
    const txt = read(rel);
    return { ok: true, status: 200, text: async () => txt, json: async () => JSON.parse(txt) };
  };
  for (const s of [...preload, ...scripts]) {
    if (/^https?:/i.test(s)) continue;
    w.eval(read(s));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, downloads, getCopied: () => copiedText, resetCopied: () => { copiedText = ''; } };
}

describe('Wave 127: AAC/SEL Live Preview WYSIWYG Parity, Symbol Runner Check Guard, & MTSS Triage JSON Subgroup Sync', () => {
  it('renders RTL bilingual glossary and How-to-Use model examples in AAC and SEL Step 3 live paper previews matching HTML & .docx', async () => {
    // 1. AAC live preview (#print-board-preview) + .docx RTL
    const aac = mountPage('packets-aac.html', { preload: ['packets_zip.js', 'packets_docx.js'] });
    expect(await until(() => !!aac.d.getElementById('next-1'))).toBe(true);
    aac.d.getElementById('next-1').click();
    for (const cb of [...aac.d.querySelectorAll('#bilingual-langs input[type="checkbox"]')]) {
      if (cb.value === 'es' || cb.value === 'ar') {
        cb.checked = true;
        cb.dispatchEvent(new aac.w.Event('change', { bubbles: true }));
      }
    }
    const aacG = aac.d.getElementById('f-glossary');
    aacG.value = 'Help | es:Ayuda | ar:\u0645\u0633\u0627\u0639\u062f\u0629\nBreak | es:Descanso | ar:\u0627\u0633\u062a\u0631\u0627\u062d\u0629';
    aacG.dispatchEvent(new aac.w.Event('input', { bubbles: true }));
    aac.d.getElementById('next-2').click();
    expect(await until(() => !!aac.d.querySelector('#print-board-preview [data-paper-examples="1"]'))).toBe(true);

    const aacPreview = aac.d.getElementById('print-board-preview');
    expect(aacPreview.querySelector('[data-paper-glossary="1"]')).toBeTruthy();
    expect(aacPreview.querySelector('[dir="rtl"]')).toBeTruthy();
    expect(aacPreview.textContent).toContain('\u0645\u0633\u0627\u0639\u062f\u0629');
    expect(aacPreview.textContent).toContain('How to Use / Model Example');
    expect(aacPreview.textContent).toContain('Model a Core + Fringe Phrase');

    // 2. SEL live preview (#paper-sel-sheet)
    const sel = mountPage('packets-sel.html', { preload: ['packets_zip.js', 'packets_docx.js'] });
    expect(await until(() => !!sel.d.getElementById('next-1'))).toBe(true);
    sel.d.getElementById('next-1').click();
    for (const cb of [...sel.d.querySelectorAll('#bilingual-langs input[type="checkbox"]')]) {
      if (cb.value === 'es' || cb.value === 'ar') {
        cb.checked = true;
        cb.dispatchEvent(new sel.w.Event('change', { bubbles: true }));
      }
    }
    const selG = sel.d.getElementById('f-glossary');
    selG.value = 'Calm | es:Calma | ar:\u0647\u062f\u0648\u0621\nFocus | es:Enfoque | ar:\u062a\u0631\u0643\u064a\u0632';
    selG.dispatchEvent(new sel.w.Event('input', { bubbles: true }));
    sel.d.getElementById('next-2').click();
    expect(await until(() => !!sel.d.querySelector('#paper-sel-sheet [data-paper-examples="1"]'))).toBe(true);

    const selPreview = sel.d.getElementById('paper-sel-sheet');
    expect(selPreview.querySelector('[data-paper-glossary="1"]')).toBeTruthy();
    expect(selPreview.querySelector('[dir="rtl"]')).toBeTruthy();
    expect(selPreview.textContent).toContain('\u0647\u062f\u0648\u0621');
    expect(selPreview.textContent).toContain('How to Use / Model Example');
    expect(selPreview.textContent).toContain('First-Then Step Model');
  });

  it('guards Symbol Runner buildPacket() bilingualGlossary in Check mode alongside bundle HTML/DOCX and summary', async () => {
    const srSrc = read('packets-symbol-runner.js');
    expect(srSrc).toContain("bilingualGlossary: pMode !== 'check' && Object.keys(activeGlossaryObj()).length ? activeGlossaryObj() : undefined");

    const ctx = mountPage('packets-symbol-runner.html', { preload: ['packets_zip.js', 'packets_docx.js'] });
    const { w, d, downloads } = ctx;
    expect(await until(() => !!d.getElementById('f-glossary') && !!d.getElementById('download-bundle'))).toBe(true);

    for (const cb of [...d.querySelectorAll('#bilingual-langs input[type="checkbox"]')]) {
      if (cb.value === 'es' || cb.value === 'ar') {
        cb.checked = true;
        cb.dispatchEvent(new w.Event('change', { bubbles: true }));
      }
    }
    const gBox = d.getElementById('f-glossary');
    gBox.value = 'Letter | es:Letra | ar:\u062d\u0631\u0641\nSound | es:Sonido | ar:\u0635\u0648\u062a';
    gBox.dispatchEvent(new w.Event('input', { bubbles: true }));

    // Switch to Check mode and download Classroom Bundle .zip
    const chkRadio = d.querySelector('input[name="packet-mode"][value="check"], input[name="sr-packet-mode"][value="check"]');
    expect(chkRadio).toBeTruthy();
    chkRadio.checked = true;
    chkRadio.dispatchEvent(new w.Event('change', { bubbles: true }));

    const before = downloads.length;
    d.getElementById('download-bundle').click();
    expect(await until(() => downloads.length > before)).toBe(true);
    const zipMap = listZipEntries(new Uint8Array(await downloads[downloads.length - 1].arrayBuffer()));
    const interactiveEntry = Object.keys(zipMap).find((k) => k.endsWith('.html') && k.startsWith('01-'));
    const printEntry = Object.keys(zipMap).find((k) => k.endsWith('.html') && k.startsWith('02-'));
    const docxEntry = Object.keys(zipMap).find((k) => k.endsWith('.docx'));
    expect(interactiveEntry && printEntry && docxEntry).toBeTruthy();

    // 2026-12-14: was not.toContain('\u062d\u0631\u0641'). The Arabic screen labels a Check file may carry ("home-language UI
    // directions remain allowed", word_sounds_take_home_loader.js) now hold that word inside longer ones
    // (first_letter_hint, hear_letter: cf737513fd, fa4ff5a8f9). What must stay out is the teacher's glossary, so the
    // test now looks for it as a Practice file embeds it: its key, and each typed term as a whole JSON value.
    const checkHtml = zipMap[interactiveEntry].toString('utf8');
    expect(checkHtml).toContain('"homeLanguages":["es","ar"]');
    expect(checkHtml).not.toContain('"bilingualGlossary"');
    for (const term of ['\u062d\u0631\u0641', '\u0635\u0648\u062a', 'Letra', 'Sonido']) expect(checkHtml).not.toContain(`"${term}"`);
    expect(checkHtml.split('"glossary":').length).toBe(2);
    expect(checkHtml).toContain('"glossary":{}');
    expect(zipMap[printEntry].toString('utf8')).not.toContain('data-paper-glossary="1"');
    expect(zipMap[printEntry].toString('utf8')).not.toContain('data-paper-examples="1"');
    const docxXml = readZipEntryUtf8(zipMap[docxEntry], 'word/document.xml');
    expect(docxXml).not.toContain('Key Vocabulary / Bilingual Glossary');
    expect(docxXml).not.toContain('Worked Example Reference (Practice)');
  });

  it('scopes Results MTSS Triage JSON (#export-mtss) to active filtered subgroup while preserving whole-class local cutpoints', async () => {
    const { w, d, downloads } = mountPage('packets-results.html', { preload: ['packets_zip.js', 'packets_docx.js'] });
    const roster = [
      { name: 'CobaltFox1', correct: 4 },
      { name: 'CobaltOwl2', correct: 5 },
      { name: 'CedarElk3', correct: 9 },
      { name: 'PineJay4', correct: 10 },
      { name: 'RiverCat5', correct: 8 },
      { name: 'StoneBat6', correct: 9 },
      { name: 'MapleDog7', correct: 7 },
      { name: 'CoralAnt8', correct: 10 },
    ];
    const files = roster.map((sp, idx) => new w.File([JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'w127-mtss-json',
      revision: '1',
      lessonTitle: 'Fractions Unit Practice',
      learnerName: sp.name,
      sessionId: `w127-s-${idx}`,
      packet: { mode: 'practice' },
      activityTitles: { manip_fractions: 'Fractions' },
      startedLocal: '2026-12-03T11:00:00-05:00',
      finishedLocal: '2026-12-03T11:05:00-05:00',
      durationMs: 300000,
      summary: { items: 10, done: 10, firstTry: sp.correct, afterRetry: 0, missed: 10 - sp.correct, practised: 0 },
      items: Array.from({ length: 10 }, (_, i) => ({
        n: i + 1, itemId: `q-${i + 1}`, activity: 'manip_fractions', word: `Item ${i + 1}`, target: '1/2',
        responses: [i < sp.correct ? '1/2' : '1/3'], attempts: i < sp.correct ? 1 : 2,
        correct: i < sp.correct, firstTry: i < sp.correct, done: true, ms: 3000,
      })),
    })], `${sp.name.toLowerCase()}.json`, { type: 'application/json' }));

    const rIn = d.getElementById('files');
    Object.defineProperty(rIn, 'files', { configurable: true, value: files });
    rIn.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !!d.getElementById('export-mtss') && !!d.getElementById('group-search'))).toBe(true);

    // 1. Unfiltered MTSS JSON exports all 8 students without filteredSubgroup
    d.getElementById('export-mtss').click();
    expect(await until(() => downloads.length === 1)).toBe(true);
    const fullJson = JSON.parse(await downloads[0].text());
    expect(fullJson.students.length).toBe(8);
    expect(fullJson.summary.totalStudents).toBe(8);
    expect(fullJson.filteredSubgroup).toBeUndefined();

    // 2. Filtered MTSS JSON exports ONLY the 2 Cobalt students with preserved class-normed Tier 3
    const searchEl = d.getElementById('group-search');
    searchEl.value = 'Cobalt';
    searchEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => d.querySelectorAll('#group-table tbody tr').length === 2)).toBe(true);

    d.getElementById('export-mtss').click();
    expect(await until(() => downloads.length === 2)).toBe(true);
    const filtJson = JSON.parse(await downloads[1].text());
    expect(filtJson.students.map((s) => s.studentCode).sort()).toEqual(['CobaltFox1', 'CobaltOwl2']);
    expect(filtJson.students.every((s) => s.suggestedTier === 3)).toBe(true);
    expect(filtJson.summary.totalStudents).toBe(2);
    expect(filtJson.summary.tier3).toBe(2);
    expect(filtJson.filteredSubgroup).toEqual({ included: 2, totalClass: 8 });
    expect(d.getElementById('take-said').textContent).toContain('2 of 8 filtered students (Tier 1: 0, Tier 2: 0, Tier 3: 2).');
  });
});
