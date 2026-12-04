// @vitest-environment jsdom
// Wave 126 (2026-12-03):
// - Filtered subgroup sync for Student Conference Handouts .zip (#export-all-student-docx)
// - Filtered subgroup sync for MTSS Screening CSV (#mtss-huddle-csv) preserving whole-class local cutpoints
// - Snake-case worked_example telemetry normalization across all multilingual family note paths (including RTL Arabic)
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
  for (const s of ['packets_zip.js', 'packets_docx.js', ...scripts]) {
    if (/^https?:/i.test(s)) continue;
    w.eval(read(s));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, downloads, getCopied: () => copiedText, resetCopied: () => { copiedText = ''; } };
}

function makeStudentFiles(w, specs) {
  return specs.map((sp, idx) => {
    const items = [];
    for (let i = 0; i < 10; i++) {
      const ok = i < sp.correct;
      items.push({
        n: i + 1,
        itemId: `q-${i + 1}`,
        activity: 'manip_fractions',
        word: `Item ${i + 1}`,
        target: '1/2',
        responses: [ok ? '1/2' : '1/3'],
        attempts: ok ? 1 : 2,
        correct: ok,
        firstTry: ok,
        done: true,
        ms: 3000,
        supports: i === 0 && sp.supports ? sp.supports : undefined,
      });
    }
    return new w.File([JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'w126-class-unit',
      revision: '1',
      lessonTitle: 'Fractions Unit Practice',
      learnerName: sp.name,
      sessionId: `w126-s-${idx}`,
      packet: { mode: 'practice' },
      activityTitles: { manip_fractions: 'Fractions' },
      startedLocal: '2026-12-03T10:00:00-05:00',
      finishedLocal: '2026-12-03T10:05:00-05:00',
      durationMs: 300000,
      summary: { items: 10, done: 10, firstTry: sp.correct, afterRetry: 0, missed: 10 - sp.correct, practised: 0 },
      items,
    })], `${sp.name.toLowerCase()}.json`, { type: 'application/json' });
  });
}

describe('Wave 126: Results Conference Pack & MTSS CSV Filter Parity + Snake-Case Worked-Example Family Notes', () => {
  it('scopes Conference Handouts .zip (#export-all-student-docx) to active subgroup and detects snake_case worked_example in RTL Arabic family notes', async () => {
    const { w, d, downloads } = mountResults();
    const roster = [
      { name: 'CobaltFox1', correct: 4, supports: { worked_example: 2 } },
      { name: 'CobaltOwl2', correct: 5, supports: { worked_example: 3 } },
      { name: 'CedarElk3', correct: 9 },
      { name: 'PineJay4', correct: 10 },
      { name: 'RiverCat5', correct: 8 },
      { name: 'StoneBat6', correct: 9 },
      { name: 'MapleDog7', correct: 7 },
      { name: 'CoralAnt8', correct: 10 },
    ];
    const rIn = d.getElementById('files');
    Object.defineProperty(rIn, 'files', { configurable: true, value: makeStudentFiles(w, roster) });
    rIn.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !!d.getElementById('group-search') && !d.getElementById('export-all-student-docx').hidden)).toBe(true);

    // 1. Unfiltered conference handouts .zip exports all 8 students with unchanged status wording
    d.getElementById('export-all-student-docx').click();
    expect(await until(() => downloads.length === 1)).toBe(true);
    const fullZip = listZipEntries(new Uint8Array(await downloads[0].arrayBuffer()));
    const fullDocxNames = Object.keys(fullZip).filter((n) => n.endsWith('-conference.docx'));
    expect(fullDocxNames.length).toBe(8);
    expect(fullZip['00-README.txt'].toString('utf8')).toContain('Students included: 8');
    expect(d.getElementById('take-said').textContent).toBe('Saved 8 student conference handouts (.zip).');

    // 2. Filter to Cobalt (2 of 8 students) and select Arabic (ar) family summary
    const langSel = d.getElementById('f-report-lang');
    langSel.value = 'ar';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const searchEl = d.getElementById('group-search');
    searchEl.value = 'Cobalt';
    searchEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => d.querySelectorAll('#group-table tbody tr').length === 2)).toBe(true);

    d.getElementById('export-all-student-docx').click();
    expect(await until(() => downloads.length === 2)).toBe(true);
    const filtZip = listZipEntries(new Uint8Array(await downloads[1].arrayBuffer()));
    const filtDocxNames = Object.keys(filtZip).filter((n) => n.endsWith('-conference.docx')).sort();
    expect(filtDocxNames).toEqual([
      '01-cobaltfox1-conference.docx',
      '02-cobaltowl2-conference.docx',
    ]);
    expect(filtZip['00-README.txt'].toString('utf8')).toContain('Students included: 2 of 8 (filtered subgroup)');
    expect(d.getElementById('take-said').textContent).toBe('Saved 2 of 8 filtered student conference handouts (.zip).');

    // Verify snake_case worked_example triggered Arabic RTL workedExampleNote inside conference .docx
    const foxXml = readZipEntryUtf8(filtZip['01-cobaltfox1-conference.docx'], 'word/document.xml');
    expect(foxXml).toContain('<w:rtl/>');
    expect(foxXml).toContain('\u0623\u0645\u062b\u0644\u0629 \u0645\u062d\u0644\u0648\u0644\u0629');

    // Verify individual student view (#learner-body) also recognizes snake_case worked_example
    const firstRowBtn = d.querySelector('#group-table tbody tr button');
    expect(firstRowBtn).toBeTruthy();
    firstRowBtn.click();
    expect(await until(() => {
      const body = d.getElementById('learner-body');
      return body && body.textContent.includes('\u0623\u0645\u062b\u0644\u0629 \u0645\u062d\u0644\u0648\u0644\u0629');
    })).toBe(true);
  });

  it('scopes MTSS Screening CSV (#mtss-huddle-csv) to active filtered subgroup while preserving whole-class Tier cutpoints', async () => {
    const { w, d, downloads } = mountResults();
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
    const rIn = d.getElementById('files');
    Object.defineProperty(rIn, 'files', { configurable: true, value: makeStudentFiles(w, roster) });
    rIn.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !!d.getElementById('mtss-huddle-csv') && !!d.getElementById('group-search'))).toBe(true);

    // 1. Unfiltered MTSS CSV exports all 8 students
    d.getElementById('mtss-huddle-csv').click();
    expect(await until(() => downloads.length === 1)).toBe(true);
    const fullCsv = (await downloads[0].text()).replace(/^\uFEFF/, '').trim();
    expect(fullCsv.split(/\r?\n/).length).toBe(9);
    expect(fullCsv).toContain('CobaltFox1,Tier 3');
    expect(fullCsv).toContain('CobaltOwl2,Tier 3');
    expect(fullCsv).toContain('PineJay4,Tier 1');

    // 2. Filtered MTSS CSV exports ONLY the 2 Cobalt students AND preserves their whole-class Tier 3 classification
    const searchEl = d.getElementById('group-search');
    searchEl.value = 'Cobalt';
    searchEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => d.querySelectorAll('#group-table tbody tr').length === 2)).toBe(true);

    d.getElementById('mtss-huddle-csv').click();
    expect(await until(() => downloads.length === 2)).toBe(true);
    const filtCsv = (await downloads[1].text()).replace(/^\uFEFF/, '').trim();
    const filtLines = filtCsv.split(/\r?\n/);
    expect(filtLines.length).toBe(3);
    expect(filtCsv).toContain('CobaltFox1,Tier 3');
    expect(filtCsv).toContain('CobaltOwl2,Tier 3');
    expect(filtCsv).not.toContain('PineJay4');
    expect(d.getElementById('take-said').textContent).toContain('2 of 8 filtered students (Tier 3: 2, Tier 2: 0, Tier 1: 0).');
  });
});
