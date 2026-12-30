// @vitest-environment jsdom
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
  return { w, d, downloads, getCopied: () => copiedText };
}

function makeMathAndLitFiles(w) {
  const roster = [
    { name: 'CobaltFox1', date: '2026-12-10', correct: 2 },
    { name: 'CobaltOwl2', date: '2026-12-11', correct: 2 },
    { name: 'CedarElk3', date: '2026-12-11', correct: 3 },
    { name: 'PineJay4', date: '2026-12-12', correct: 2 },
    { name: 'RiverCat5', date: '2026-12-12', correct: 3 },
    { name: 'StoneBat6', date: '2026-12-12', correct: 1 },
  ];
  return roster.map((sp, idx) => {
    const items = [
      { n: 1, itemId: 'm-1', activity: 'math_computation', word: '6 + 7', target: '13', responses: [sp.correct >= 1 ? '13' : '12'], attempts: sp.correct >= 1 ? 1 : 2, correct: sp.correct >= 1, firstTry: sp.correct >= 1, done: true, ms: 3000 },
      { n: 2, itemId: 'm-2', activity: 'math_computation', word: '5 + 4', target: '9', responses: [sp.correct >= 2 ? '9' : '8'], attempts: sp.correct >= 2 ? 1 : 2, correct: sp.correct >= 2, firstTry: sp.correct >= 2, done: true, ms: 2000 },
      { n: 3, itemId: 'm-3', activity: 'math_computation', word: '8 + 5', target: '13', responses: [sp.correct >= 3 ? '13' : '11'], attempts: sp.correct >= 3 ? 1 : 2, correct: sp.correct >= 3, firstTry: sp.correct >= 3, done: true, ms: 2200 },
    ];
    return new w.File([JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'k5-math-unit',
      revision: '1',
      lessonTitle: 'Math Fact Practice',
      learnerName: sp.name,
      sessionId: `k5-s-${idx}`,
      packet: { mode: 'practice' },
      activityTitles: { math_computation: 'Math Facts' },
      startedLocal: `${sp.date}T10:00:00-05:00`,
      finishedLocal: `${sp.date}T10:05:00-05:00`,
      durationMs: 300000,
      summary: { items: 3, done: 3, firstTry: sp.correct, afterRetry: 0, missed: 3 - sp.correct, practised: 0 },
      items,
    })], `${sp.name.toLowerCase()}.json`, { type: 'application/json' });
  });
}

describe('K-5 / Math / Literacy Conference Profiles ZIP Binder', () => {
  it('bundles per-student bilingual family profiles, MTSS brief, CSVs, and README in one offline ZIP', async () => {
    const { w, d, downloads, getCopied } = mountResults();
    const input = d.getElementById('files');
    expect(input).toBeTruthy();

    const files = makeMathAndLitFiles(w);
    Object.defineProperty(input, 'files', { configurable: true, value: files });
    input.dispatchEvent(new w.Event('change', { bubbles: true }));

    const zipBtn = await until(() => d.querySelector('button[data-group-mastery-profiles-zip]'));
    expect(zipBtn).toBeTruthy();

    const langSel = d.querySelector('select[data-group-family-lang]');
    if (langSel && [...langSel.options].some((o) => o.value === 'es')) {
      langSel.value = 'es';
    }

    const before = downloads.length;
    zipBtn.click();
    await until(() => downloads.length > before, 4500);
    expect(downloads.length).toBe(before + 1);

    const blob = downloads[downloads.length - 1];
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const entries = listZipEntries(bytes);
    const names = Object.keys(entries);

    expect(names).toContain('README-class-conferences.txt');
    expect(names).toContain('group-math-family-mastery.csv');
    expect(names.some((n) => n.endsWith('.html') && n.includes('family_profile'))).toBe(true);

    const profileName = names.find((n) => n.includes('family_profile'));
    const profileHtml = entries[profileName].toString('utf8');
    expect(profileHtml).toContain("connect-src 'none'");

    const spark = d.querySelector('svg[data-bucket-sparkline]');
    expect(spark).toBeTruthy();
    expect(spark.querySelector('polyline')).toBeTruthy();

    const copyBtn = d.querySelector('button[data-group-mastery-copy]');
    expect(copyBtn).toBeTruthy();
    copyBtn.click();
    await until(() => getCopied().length > 0, 2000);
    expect(getCopied()).toContain('Mastery Huddle Brief');
  });
});
