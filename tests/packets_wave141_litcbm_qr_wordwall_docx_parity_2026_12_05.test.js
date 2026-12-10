// @vitest-environment jsdom
// Wave 141 (2026-12-05):
// - Literacy CBM Examiner: 10-language RTL scored Word conference report (.docx)
//   (#f-lit-family-lang + #lit-cbm-conference-docx), completing 3/3 live screener parity
// - Sealed QR Collector: 1-click editable Word scan report (.docx) (#download-docx)
// - My Pictures: editable 4-up Classroom Word Wall (.docx) (#download-word-wall-docx)
// - 9/9 SHA-256 desktop mirror verification
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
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

function listZipEntries(zipBytes) {
  const buf = Buffer.from(zipBytes);
  const out = Object.create(null);
  for (let i = 0; i < buf.length - 30; i++) {
    if (buf[i] === 0x50 && buf[i + 1] === 0x4b && buf[i + 2] === 0x03 && buf[i + 3] === 0x04) {
      const comp = buf.readUInt16LE(i + 8);
      const compSize = buf.readUInt32LE(i + 18);
      const nameLen = buf.readUInt16LE(i + 26);
      const extraLen = buf.readUInt16LE(i + 28);
      const nameStart = i + 30;
      const name = buf.subarray(nameStart, nameStart + nameLen).toString('utf8');
      const dataStart = nameStart + nameLen + extraLen;
      if (comp === 0) out[name] = buf.subarray(dataStart, dataStart + compSize);
    }
  }
  return out;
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
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = () => 'blob:w141';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  if (typeof opts.beforeScripts === 'function') opts.beforeScripts(w, d);
  const ctx = dom.getInternalVMContext();
  for (const pre of opts.preload || []) {
    vm.runInContext(read(pre), ctx, { filename: pre });
  }
  for (const s of scripts) {
    if (!s || /^https?:/i.test(s) || /^vendor\//i.test(s)) continue;
    const clean = s.split('?')[0];
    if ((opts.preload || []).includes(clean)) continue;
    if ((opts.skipScripts || []).includes(clean)) continue;
    vm.runInContext(read(clean), ctx, { filename: clean });
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d };
}

// Minimal valid 1x1 PNG data URI
const SAMPLE_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';

describe('Wave 141: Literacy CBM Conference .docx, Sealed QR Scan Report .docx & Classroom Word Wall .docx Parity', () => {
  it('builds a scored 10-language Arabic RTL Conference Handout (.docx) on Literacy CBM Examiner with WCPM, miscues, and Check integrity cue', async () => {
    const { w, d } = mountPage('packets-literacy-cbm.html');

    // Select Grade 3-5 ORF (142-word passage), fill student, examiner, miscues, and Arabic family language
    const gradeSel = d.getElementById('f-lit-grade');
    gradeSel.value = '3-5';
    gradeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('f-lit-learner').value = 'RiverFox4';
    d.getElementById('f-lit-examiner').value = 'Ms. Rivera';
    d.getElementById('f-lit-date').value = '2026-12-05';
    d.getElementById('f-lit-attempted').value = '92';
    d.getElementById('f-lit-errors').value = '4';
    d.getElementById('f-lit-sub').value = '2';
    d.getElementById('f-lit-om').value = '1';
    d.getElementById('f-lit-told').value = '1';
    d.getElementById('f-lit-sc').value = '3';
    d.getElementById('f-lit-seconds').value = '60';

    const langSel = d.getElementById('f-lit-family-lang');
    expect(langSel).not.toBeNull();
    expect(langSel.options.length).toBe(15); // English only + 14 languages (2026-12-09: + Lingala, Kinyarwanda, Kirundi, Pashto)
    langSel.value = 'ar';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));

    const confBtn = d.getElementById('lit-cbm-conference-docx');
    expect(confBtn).not.toBeNull();

    let captured = null;
    const origBuild = w.AlloPacketDocx.buildProgressReportDocx;
    w.AlloPacketDocx.buildProgressReportDocx = (model, opts) => {
      const res = origBuild(model, opts);
      captured = { model, opts, xml: listZipEntries(res.bytes)['word/document.xml'].toString('utf8'), filename: res.filename };
      return res;
    };
    w.AlloPacketDocx.downloadDocx = () => true;

    confBtn.click();
    expect(await until(() => !!captured)).toBe(true);
    expect(captured.opts.singleStudent).toBe(true);
    expect(captured.opts.familyLang).toBe('ar');
    expect(captured.filename).toContain('literacy-cbm-orf__riverfox4__2026-12-05.docx');
    expect(captured.xml).toContain('RiverFox4');
    expect(captured.xml).toContain('Ms. Rivera');
    expect(captured.model.rows[0].correct).toBe(88);
    expect(captured.model.rows[0].percent).toBe(96);
    expect(captured.xml).toContain('88 ');
    expect(captured.xml).toContain('96% accuracy');
    expect(captured.xml).toContain('Miscues: Sub 2, Om 1, Ins 0, Told 1, SC 3');
    expect(captured.xml).toContain('Check integrity: hints, worked examples, and bilingual glossary omitted during timed CBM screening.');
    expect(captured.xml).toContain('<w:rtl/>');
    expect(captured.xml).toContain('<w:bidi/>');
    expect(d.getElementById('lit-cbm-copy-score-said').textContent).toContain('Downloaded literacy-cbm-orf__riverfox4');
  });

  it('builds a 1-click editable Class Scan Summary (.docx) on Sealed QR Collector preserving Practice supports and Check flags', async () => {
    const { w, d } = mountPage('packets-qr.html', { preload: ['packets_docx.js'] });
    const QRC = w.AlloPacketQrCrypto;
    const keys = await QRC.keyFromPassword('wave141-pass');

    // Unlock a Practice result (with worked_example support) + a Check ('probe') result (with Check flag)
    const pracRes = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'w141-qr-1',
      lessonId: 'vocab-pond',
      lessonTitle: 'Pond Vocabulary',
      packet: { id: 'vocab-pond', version: '1', form: 'A', mode: 'practice', title: 'Pond Vocabulary' },
      learner: 'BlueJay2',
      startedLocal: '2026-12-05T09:10:00-05:00',
      finishedLocal: '2026-12-05T09:15:00-05:00',
      durationMs: 300000,
      items: [
        { n: 1, itemId: 'v1', activity: 'vocab_meaning', word: 'habitat', target: 'home', responses: ['home'], done: true, correct: true, firstTry: true, attempts: 1, scored: true, ms: 4000, supports: { worked_example: 1 } },
        { n: 2, itemId: 'v2', activity: 'vocab_meaning', word: 'predator', target: 'hunter', responses: ['plant'], done: true, correct: false, firstTry: false, attempts: 2, scored: true, ms: 6000, supports: {} },
      ],
    };
    const probeRes = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'w141-qr-2',
      lessonId: 'maze-g4',
      lessonTitle: 'CBM-Maze Reading 4A',
      packet: { id: 'maze-g4', version: '1', form: 'A', mode: 'probe', title: 'CBM-Maze Reading 4A' },
      learner: 'CedarOwl9',
      startedLocal: '2026-12-05T09:20:00-05:00',
      finishedLocal: '2026-12-05T09:23:00-05:00',
      durationMs: 180000,
      score: { measure: 'maze_correct', score: 11, scoreUnit: 'correct_in_3_min', itemsCorrect: 11, itemsAttempted: 15, timeLimitS: 180, elapsedS: 180, flags: ['three_consecutive_errors'] },
      items: [],
    };

    const sealed1 = QRC.sealResult(pracRes, keys.publicKey);
    const sealed2 = QRC.sealResult(probeRes, keys.publicKey);

    d.getElementById('unlock-password').value = 'wave141-pass';
    d.getElementById('code-input').value = `${sealed1.code}\n${sealed2.code}`;
    d.getElementById('code-add').click();
    expect(await until(() => d.querySelectorAll('#collected-body tr').length === 2)).toBe(true);

    const docxBtn = d.getElementById('download-docx');
    expect(docxBtn).not.toBeNull();

    let captured = null;
    const origBuild = w.AlloPacketDocx.buildProgressReportDocx;
    w.AlloPacketDocx.buildProgressReportDocx = (model, opts) => {
      const res = origBuild(model, opts);
      captured = { model, opts, xml: listZipEntries(res.bytes)['word/document.xml'].toString('utf8'), filename: res.filename };
      return res;
    };
    w.AlloPacketDocx.downloadDocx = () => true;

    docxBtn.click();
    expect(await until(() => !!captured)).toBe(true);
    expect(captured.filename).toMatch(/^sealed-qr-scan-report__\d{4}-\d{2}-\d{2}\.docx$/);
    expect(captured.model.summary.students).toBe(2);
    expect(captured.model.summary.files).toBe(2);
    expect(captured.xml).toContain('Sealed QR Class Scan Summary');
    expect(captured.xml).toContain('BlueJay2');
    expect(captured.xml).toContain('CedarOwl9');
    expect(captured.xml).toContain('Worked example');
    expect(captured.xml).toContain('three_consecutive_errors');
    expect(captured.xml).toContain('predator (missed)');
    expect(captured.xml).not.toContain('[object Object]');
    expect(d.getElementById('collect-status').textContent).toContain('Downloaded sealed-qr-scan-report__');
  });

  it('builds an editable 4-per-page Classroom Word Wall (.docx) with embedded PNGs, Lexend font, and A4 size on My Pictures and verifies 9/9 SHA-256 mirrors', async () => {
    const saved = {
      habitat: { word: 'habitat', picture: { dataUri: SAMPLE_PNG, credit: { own: true } } },
      shelter: { word: 'shelter', picture: { dataUri: SAMPLE_PNG, credit: { own: true } } },
    };
    const mockStore = {
      supported: true,
      available: () => Promise.resolve(true),
      list: () => Promise.resolve(Object.keys(saved).map((k) => ({ word: k, picture: true, audio: false }))),
      getMany: (words) => Promise.resolve(Object.fromEntries(words.map((k) => [k, saved[k]]))),
      get: (k) => Promise.resolve(saved[k] || null),
      put: (k, v) => { saved[k] = Object.assign({ word: k }, v); return Promise.resolve(saved[k]); },
      remove: () => Promise.resolve(),
      clear: () => Promise.resolve(),
      onChange: () => () => {},
      creditLine: (c) => (c && c.own ? 'Teacher-uploaded picture' : ''),
    };

    const { w, d } = mountPage('packets-pictures.html', {
      preload: ['packets_zip.js', 'packets_docx.js'],
      skipScripts: ['packets_my_words.js'],
      beforeScripts: (win) => {
        win.AlloPacketMyWords = mockStore;
      },
    });

    const fontSel = d.getElementById('f-pic-font');
    const pageSel = d.getElementById('f-pic-page-size');
    fontSel.value = 'lexend';
    pageSel.value = 'a4';

    const wallDocxBtn = d.getElementById('download-word-wall-docx');
    expect(wallDocxBtn).not.toBeNull();

    let captured = null;
    const origCards = w.AlloPacketDocx.buildWordCardsDocx;
    w.AlloPacketDocx.buildWordCardsDocx = (model, opts) => {
      const res = origCards(model, opts);
      const entries = listZipEntries(res.bytes);
      captured = {
        model,
        opts,
        filename: res.filename,
        xml: entries['word/document.xml'].toString('utf8'),
        stylesXml: entries['word/styles.xml'].toString('utf8'),
        mediaKeys: Object.keys(entries).filter((k) => k.startsWith('word/media/')),
      };
      return res;
    };
    w.AlloPacketDocx.downloadDocx = () => true;

    wallDocxBtn.click();
    expect(await until(() => !!captured)).toBe(true);
    expect(captured.filename).toBe('classroom-word-wall.docx');
    expect(captured.opts.size).toBe(4);
    expect(captured.opts.pageSize).toBe('a4');
    expect(captured.opts.fontFamily).toBe('Lexend');
    expect(captured.xml).toContain('habitat');
    expect(captured.xml).toContain('shelter');
    expect(captured.xml).toContain('w:w="11906" w:h="16838"'); // A4 dimensions
    expect(captured.stylesXml).toContain('Lexend');
    expect(captured.mediaKeys.length).toBeGreaterThanOrEqual(1);

    // 9/9 SHA-256 desktop mirror verification for Wave 141 deliverables
    const MIRRORS = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of ['packets-literacy-cbm.js', 'packets-qr.js', 'packets-pictures.js']) {
      const rootHash = sha256(path.join(ROOT, f));
      for (const dir of MIRRORS) {
        expect(sha256(path.join(ROOT, dir, f)), `${dir}/${f}`).toBe(rootHash);
      }
    }
  });
});
