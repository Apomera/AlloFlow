// @vitest-environment jsdom
// Wave 124 (2026-12-03):
// - End-to-end Check-mode (probe) bilingual glossary & worked-example omission parity across
//   Choice Boards, Life Skills, Math Manipulatives, STEM Labs, and CBM-Maze:
//   interactive packet HTML, Step 3 live paper preview, printable worksheet HTML, Word .docx,
//   classroom bundle .zip, and Copy activity summary — while preserving Practice ES+AR RTL
//   glossaries and opt-in home-language directions in Check mode.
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

function selectEsArAndGlossary(w, d, glossaryLines) {
  const cbs = [...d.querySelectorAll('#bilingual-langs input[type="checkbox"]')];
  for (const cb of cbs) {
    if (cb.value === 'es' || cb.value === 'ar') {
      cb.checked = true;
      cb.dispatchEvent(new w.Event('change', { bubbles: true }));
    }
  }
  const gBox = d.getElementById('f-glossary');
  gBox.value = glossaryLines;
  gBox.dispatchEvent(new w.Event('input', { bubbles: true }));
}

function setMode(w, d, modeVal) {
  const radio = d.querySelector(`input[name="mode"][value="${modeVal}"]`);
  expect(radio, `mode radio ${modeVal}`).toBeTruthy();
  radio.checked = true;
  radio.dispatchEvent(new w.Event('change', { bubbles: true }));
}

async function runMakerCheckSweep({
  htmlFile,
  sheetId,
  glossaryLines,
  esTerm,
  arTerm,
  studentWsName,
  docxName,
  pickCheckCapable,
}) {
  const ctx = mountPage(htmlFile, {
    // 2026-12-14: since 12-12 (fa4ff5a8f9) the Practice bundle of the Choice and Maze makers also lazy-loads
    // packets-print-cards.js (for 05-Teacher-Script.html); jsdom loads no script tag, so it is preloaded like the other two.
    preload: ['packets_zip.js', 'packets_docx.js', 'packets-print-cards.js'],
  });
  const { w, d, downloads } = ctx;
  expect(await until(() => !!d.getElementById('next-1'))).toBe(true);

  if (pickCheckCapable) pickCheckCapable(w, d);

  // Move to Step 2, enable ES + AR and type a bilingual glossary
  d.getElementById('next-1').click();
  expect(await until(() => !!d.getElementById('f-glossary'))).toBe(true);
  selectEsArAndGlossary(w, d, glossaryLines);

  // 1. Practice mode: glossary (ES + AR RTL) appears in live preview, bundle HTML, bundle .docx, and summary
  setMode(w, d, 'practice');
  d.getElementById('next-2').click();
  expect(await until(() => !d.getElementById('download-bundle').hidden)).toBe(true);

  const pracSheet = d.getElementById(sheetId);
  expect(pracSheet.querySelector('[data-paper-glossary="1"]'), `${htmlFile} practice preview glossary`).toBeTruthy();
  expect(pracSheet.textContent, `${htmlFile} practice preview AR`).toContain(arTerm);
  expect(pracSheet.textContent, `${htmlFile} practice preview ES`).toContain(esTerm);

  const pracCopyBtn = d.querySelector('[data-copy-activity-summary="1"]');
  expect(pracCopyBtn, `${htmlFile} copy summary btn`).toBeTruthy();
  ctx.resetCopied();
  pracCopyBtn.click();
  expect(await until(() => ctx.getCopied().length > 0)).toBe(true);
  expect(ctx.getCopied(), `${htmlFile} practice summary glossary`).toMatch(/Glossary:\s*2\s*terms/i);

  const beforePracZip = downloads.length;
  d.getElementById('download-bundle').click();
  expect(await until(() => downloads.length > beforePracZip)).toBe(true);
  const pracZip = listZipEntries(new Uint8Array(await downloads[downloads.length - 1].arrayBuffer()));
  const pracStudentHtml = pracZip[studentWsName].toString('utf8');
  expect(pracStudentHtml, `${htmlFile} practice student HTML glossary`).toContain('data-paper-glossary="1"');
  expect(pracStudentHtml, `${htmlFile} practice student HTML AR`).toContain(arTerm);
  const pracDocxXml = readZipEntryUtf8(pracZip[docxName], 'word/document.xml');
  expect(pracDocxXml, `${htmlFile} practice docx glossary`).toContain('Key Vocabulary / Bilingual Glossary');
  expect(pracDocxXml, `${htmlFile} practice docx RTL`).toContain('<w:rtl/>');
  expect(pracDocxXml, `${htmlFile} practice docx AR`).toContain(arTerm);

  // 2. Switch to Check (probe) mode (keeping #f-glossary populated!) and rebuild
  d.getElementById('back-3').click();
  setMode(w, d, 'probe');
  d.getElementById('next-2').click();
  expect(await until(() => !d.getElementById('download-bundle').hidden)).toBe(true);

  // Live preview: NO glossary and NO worked examples, while home-language directions stay available
  const chkSheet = d.getElementById(sheetId);
  expect(chkSheet.querySelector('[data-paper-glossary="1"]'), `${htmlFile} check preview omits glossary`).toBeNull();
  expect(chkSheet.querySelector('[data-paper-examples="1"]'), `${htmlFile} check preview omits examples`).toBeNull();
  expect(chkSheet.textContent, `${htmlFile} check preview no AR gloss term`).not.toContain(arTerm);
  expect(chkSheet.querySelector('[data-bilingual-lang="ar"]'), `${htmlFile} check preview keeps AR directions`).toBeTruthy();

  // Copy summary: omits Glossary count in Check mode
  ctx.resetCopied();
  d.querySelector('[data-copy-activity-summary="1"]').click();
  expect(await until(() => ctx.getCopied().length > 0)).toBe(true);
  expect(ctx.getCopied(), `${htmlFile} check summary omits glossary`).not.toMatch(/Glossary:/i);

  // Classroom bundle .zip: interactive HTML, printable HTML, AND Word .docx strictly omit glossary & worked examples
  const beforeChkZip = downloads.length;
  d.getElementById('download-bundle').click();
  expect(await until(() => downloads.length > beforeChkZip)).toBe(true);
  const chkZip = listZipEntries(new Uint8Array(await downloads[downloads.length - 1].arrayBuffer()));

  const chkInteractive = chkZip['01-Interactive-Packet.html'].toString('utf8');
  expect(chkInteractive, `${htmlFile} check interactive no AR gloss term`).not.toContain(arTerm);
  if (w.AlloPacketsVerify && typeof w.AlloPacketsVerify.verifyPacket === 'function') {
    const rep = w.AlloPacketsVerify.verifyPacket(chkInteractive);
    expect(rep.ok, `${htmlFile} check interactive closed`).toBe(true);
    expect(rep.about && rep.about.bilingualGlossaryCount ? rep.about.bilingualGlossaryCount : 0, `${htmlFile} check verify glossary count`).toBe(0);
  }

  const chkStudentHtml = chkZip[studentWsName].toString('utf8');
  expect(chkStudentHtml, `${htmlFile} check student HTML omits glossary`).not.toContain('data-paper-glossary="1"');
  expect(chkStudentHtml, `${htmlFile} check student HTML omits examples`).not.toContain('data-paper-examples="1"');
  expect(chkStudentHtml, `${htmlFile} check student HTML no AR gloss term`).not.toContain(arTerm);
  expect(chkStudentHtml, `${htmlFile} check student HTML keeps AR directions`).toContain('data-bilingual-lang="ar"');

  const chkDocxXml = readZipEntryUtf8(chkZip[docxName], 'word/document.xml');
  expect(chkDocxXml, `${htmlFile} check docx omits glossary`).not.toContain('Key Vocabulary / Bilingual Glossary');
  expect(chkDocxXml, `${htmlFile} check docx omits examples`).not.toContain('Worked Example Reference (Practice)');
  expect(chkDocxXml, `${htmlFile} check docx no AR gloss term`).not.toContain(arTerm);
}

describe('Wave 124: Check-mode bilingual glossary omission parity across five makers', () => {
  it('enforces Practice RTL glossary and zero Check-mode glossary leakage across Choice Boards, Life Skills, and Math Manipulatives', async () => {
    await runMakerCheckSweep({
      htmlFile: 'packets-choice.html',
      sheetId: 'paper-choice-sheet',
      glossaryLines: 'Producer | es:Productor | ar:\u0645\u0646\u062a\u062c\nConsumer | es:Consumidor | ar:\u0645\u0633\u062a\u0647\u0644\u0643',
      esTerm: 'Productor',
      arTerm: '\u0645\u0646\u062a\u062c',
      studentWsName: '02-Worksheet-Student.html',
      docxName: '04-Worksheet-Editable.docx',
      pickCheckCapable: (_w, d) => {
        const sortCard = d.querySelector('[data-activity="concept_sort"]') || d.querySelector('input[value="concept_sort"]');
        if (sortCard) sortCard.click();
      },
    });

    await runMakerCheckSweep({
      htmlFile: 'packets-life-skills.html',
      sheetId: 'paper-ls-sheet',
      glossaryLines: 'Budget | es:Presupuesto | ar:\u0645\u064a\u0632\u0627\u0646\u064a\u0629\nReceipt | es:Recibo | ar:\u0625\u064a\u0635\u0627\u0644',
      esTerm: 'Presupuesto',
      arTerm: '\u0645\u064a\u0632\u0627\u0646\u064a\u0629',
      studentWsName: '02-Worksheet-Student.html',
      docxName: '04-Worksheet-Editable.docx',
    });

    await runMakerCheckSweep({
      htmlFile: 'packets-manipulatives.html',
      sheetId: 'paper-manip-sheet',
      glossaryLines: 'Fraction | es:Fracci\u00f3n | ar:\u0643\u0633\u0631\nDenominator | es:Denominador | ar:\u0645\u0642\u0627\u0645',
      esTerm: 'Fracci\u00f3n',
      arTerm: '\u0643\u0633\u0631',
      studentWsName: '02-Worksheet-Student.html',
      docxName: '04-Worksheet-Editable.docx',
    });
  });

  it('enforces Practice RTL glossary and zero Check-mode glossary leakage across STEM Labs and CBM-Maze including live previews', async () => {
    await runMakerCheckSweep({
      htmlFile: 'packets-stem-lab.html',
      sheetId: 'paper-stem-sheet',
      glossaryLines: 'Circuit | es:Circuito | ar:\u062f\u0627\u0626\u0631\u0629 \u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629\nVoltage | es:Voltaje | ar:\u0627\u0644\u062c\u0647\u062f',
      esTerm: 'Circuito',
      arTerm: '\u0627\u0644\u062c\u0647\u062f',
      studentWsName: '02-Worksheet-Student.html',
      docxName: '04-Worksheet-Editable.docx',
    });

    await runMakerCheckSweep({
      htmlFile: 'packets-maze.html',
      sheetId: 'paper-maze-sheet',
      glossaryLines: 'Passage | es:Pasaje | ar:\u0646\u0635 \u0642\u0631\u0627\u0626\u064a\nContext | es:Contexto | ar:\u0627\u0644\u0633\u064a\u0627\u0642',
      esTerm: 'Pasaje',
      arTerm: '\u0627\u0644\u0633\u064a\u0627\u0642',
      studentWsName: '02-Maze-Student-Worksheet.html',
      docxName: '04-Maze-Editable.docx',
    });
  });
});
