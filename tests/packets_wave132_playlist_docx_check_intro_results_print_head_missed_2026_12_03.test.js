// @vitest-environment jsdom
// Wave 132 (2026-12-03):
// - Unit Playlist Word .docx (buildPlaylistPassportDocx) Check-mode intro parity with live preview & printable HTML
// - Results printed header (#print-head) and "Most missed" (#group-missed) filtered-subgroup parity
// - SHA-256 desktop mirror coherence across all 3 mirror targets
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import path from 'node:path';
import zlib from 'node:zlib';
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

function readZipEntryUtf8(zipBytes, entryName) {
  const buf = Buffer.from(zipBytes);
  let off = 0;
  while (off + 30 <= buf.length && buf.readUInt32LE(off) === 0x04034b50) {
    const method = buf.readUInt16LE(off + 8);
    const compSize = buf.readUInt32LE(off + 18);
    const nameLen = buf.readUInt16LE(off + 26);
    const extraLen = buf.readUInt16LE(off + 28);
    const name = buf.subarray(off + 30, off + 30 + nameLen).toString('utf8');
    const dataStart = off + 30 + nameLen + extraLen;
    if (name === entryName) {
      const raw = buf.subarray(dataStart, dataStart + compSize);
      return (method === 8 ? zlib.inflateRawSync(raw) : raw).toString('utf8');
    }
    off = dataStart + compSize;
  }
  return '';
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
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = () => 'blob:w132';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  w.fetch = async (url) => {
    const rel = String(url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\.\//, '');
    const txt = read(rel);
    return { ok: true, status: 200, text: async () => txt, json: async () => JSON.parse(txt) };
  };
  for (const s of [...preload, ...scripts]) {
    if (!s || /^https?:/i.test(s) || /^vendor\//i.test(s)) continue;
    w.eval(read(s));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d };
}

describe('Wave 132: Playlist .docx Check-Mode Intro Parity & Results Print Header / Missed Items Subgroup Filtering', () => {
  it('renders Practice adaptive/RTL scaffolds vs Check-mode integrity intro inside buildPlaylistPassportDocx()', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only' });
    const w = dom.window;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.eval(read('packets_zip.js'));
    w.eval(read('packets_docx.js'));

    const baseModel = {
      title: 'Ecosystems Unit Playlist',
      stages: [
        { label: 'Maze Reading', domain: 'Reading', itemCount: 6 },
        { label: 'Area Geometry', domain: 'STEM', itemCount: 4 },
      ],
      adaptiveScaffold: true,
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: { Area: { es: '\u00c1rea', ar: '\u0627\u0644\u0645\u0633\u0627\u062d\u0629' } },
      workedExamples: [{ label: 'Model', text: 'Multiply length by width to find area.' }],
    };

    // 1. Practice mode includes adaptive-hints intro, RTL Arabic glossary, and worked example
    const pracRes = w.AlloPacketDocx.buildPlaylistPassportDocx(
      Object.assign({}, baseModel, { mode: 'practice' }),
      { zip: w.AlloPacketZip }
    );
    const pracXml = readZipEntryUtf8(pracRes.bytes, 'word/document.xml');
    expect(pracXml).toContain('Step-by-step hints and stretch challenges are turned on.');
    expect(pracXml).not.toContain('Check mode: hints, worked examples, and bilingual glossary are omitted.');
    expect(pracXml).toContain('<w:rtl/>');
    expect(pracXml).toContain('\u0627\u0644\u0645\u0633\u0627\u062d\u0629');
    expect(pracXml).toContain('Multiply length by width to find area.');

    // 2. Check mode suppresses adaptive-hints intro even if adaptiveScaffold: true, adds Check-mode intro, and omits glossary/examples
    const chkRes = w.AlloPacketDocx.buildPlaylistPassportDocx(
      Object.assign({}, baseModel, { mode: 'probe' }),
      { zip: w.AlloPacketZip }
    );
    const chkXml = readZipEntryUtf8(chkRes.bytes, 'word/document.xml');
    expect(chkXml).toContain('Check mode: hints, worked examples, and bilingual glossary are omitted.');
    expect(chkXml).not.toContain('Step-by-step hints and stretch challenges are turned on.');
    expect(chkXml).not.toContain('\u0627\u0644\u0645\u0633\u0627\u062d\u0629');
    expect(chkXml).not.toContain('Multiply length by width to find area.');
  });

  it('updates #print-head and #group-missed live when filtering by subgroup in packets-results.html and verifies SHA-256 mirrors', async () => {
    const { w, d } = mountPage('packets-results.html', { preload: ['packets_zip.js', 'packets_docx.js'] });

    const makeVocabFile = (name, idx, missedWord) => {
      const words = ['habitat', 'glacier', 'erosion', 'orbit'];
      const items = words.map((word, i) => {
        const miss = word === missedWord;
        return {
          n: i + 1,
          itemId: `voc-${i + 1}`,
          activity: 'vocab_meaning',
          word,
          target: word,
          responses: [miss ? 'wrong-word' : word],
          attempts: miss ? 2 : 1,
          correct: !miss,
          firstTry: !miss,
          done: true,
          ms: 3000,
        };
      });
      return new w.File([JSON.stringify({
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        lessonId: 'w132-vocab-unit',
        revision: '1',
        lessonTitle: 'Earth Science Vocabulary',
        learnerName: name,
        sessionId: `w132-s-${idx}`,
        packet: { mode: 'practice' },
        activityTitles: { vocab_meaning: 'Vocabulary Meaning' },
        startedLocal: '2026-12-03T10:00:00-05:00',
        finishedLocal: '2026-12-03T10:04:00-05:00',
        durationMs: 240000,
        summary: { items: 4, done: 4, firstTry: 3, afterRetry: 0, missed: 1, practised: 0 },
        items,
      })], `${name.toLowerCase()}.json`, { type: 'application/json' });
    };

    const files = [
      makeVocabFile('AmberFox1', 1, 'habitat'),
      makeVocabFile('AmberOwl2', 2, 'habitat'),
      makeVocabFile('CedarElk3', 3, 'glacier'),
      makeVocabFile('CedarJay4', 4, 'glacier'),
      makeVocabFile('CedarCat5', 5, 'glacier'),
      makeVocabFile('CedarBat6', 6, 'glacier'),
      makeVocabFile('CedarDog7', 7, 'glacier'),
      makeVocabFile('CedarAnt8', 8, 'glacier'),
    ];
    const fIn = d.getElementById('files');
    Object.defineProperty(fIn, 'files', { configurable: true, value: files });
    fIn.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !!d.getElementById('group-search') && !!d.getElementById('group-missed') && !d.getElementById('group-missed').hidden)).toBe(true);

    // 1. Unfiltered state: exact whole-class print header and missed items (6 of 8 glacier, 2 of 8 habitat)
    const headUnfilt = d.getElementById('print-head').textContent;
    expect(headUnfilt).toContain('The group.');
    expect(headUnfilt).not.toContain('filtered:');
    const missedUnfilt = d.getElementById('group-missed').textContent;
    expect(missedUnfilt).toContain('Most missed across the group');
    expect(missedUnfilt).toContain('glacier');
    expect(missedUnfilt).toContain('6 of 8');
    expect(missedUnfilt).toContain('habitat');
    expect(missedUnfilt).toContain('2 of 8');

    // 2. Filter to Amber (2 of 8): print header & missed items immediately reflect ONLY Amber subgroup
    const searchEl = d.getElementById('group-search');
    searchEl.value = 'Amber';
    searchEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => d.getElementById('print-head').textContent.includes('filtered: 2 of 8 students'))).toBe(true);

    const missedFilt = d.getElementById('group-missed').textContent;
    expect(missedFilt).toContain('Most missed across this filtered group (2 of 8 students)');
    expect(missedFilt).toContain('habitat');
    expect(missedFilt).toContain('2 of 2');
    expect(missedFilt).toContain('AmberFox1');
    expect(missedFilt).not.toContain('glacier');
    expect(missedFilt).not.toContain('CedarElk3');

    // 3. Zero-match search hides #group-missed and shows 0 of 8 in #print-head
    searchEl.value = 'NoSuchStudentXYZ';
    searchEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => d.getElementById('group-missed').hidden === true)).toBe(true);
    expect(d.getElementById('print-head').textContent).toContain('The group (filtered: 0 of 8 students).');

    // 4. Clearing filter restores whole-class header & missed items
    d.getElementById('group-search-clear').click();
    expect(await until(() => !d.getElementById('group-missed').hidden && !d.getElementById('print-head').textContent.includes('filtered:'))).toBe(true);
    expect(d.getElementById('group-missed').textContent).toContain('Most missed across the group');
    expect(d.getElementById('group-missed').textContent).toContain('6 of 8');

    // 5. Verify SHA-256 mirror coherence across all 3 desktop targets for Wave 132 deliverables
    const targets = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    ['packets_docx.js', 'packets-results.js'].forEach((f) => {
      const rootHash = sha256(path.join(ROOT, f));
      targets.forEach((dir) => {
        expect(sha256(path.join(ROOT, dir, f))).toBe(rootHash);
      });
    });
  });
});
