// @vitest-environment jsdom
// Wave 147 (2026-12-05):
// - Printable HTML Frayer Models (packets-print-cards.js): Practice-only monochrome inline bilingual
//   & RTL sub-labels inside .frayer-center (data-frayer-bi="1", zero inline style="") + Check-mode
//   glossary leak guard (stripping glossary, inline translations, and worked examples in Check mode)
// - Printable HTML Cornell Notes (packets-read-along.js): Practice-only monochrome inline bilingual
//   & RTL cue-word sub-labels in the Cues & Key Words column (data-cornell-cue-bi="1", zero inline
//   style="") + Check-mode guard keeping opt-in RTL task directions intact
// - Sealed QR Collector (packets-qr.js): 1-click Conference handouts (.zip) (#download-qr-student-handouts)
//   grouping multi-scan students into individual editable single-student .docx conference handouts
//   with Practice supports, missed/retry review items, Check flags, 10-language RTL family notes,
//   and 00-README.txt + 9/9 SHA-256 desktop mirror verification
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
      i = dataStart + compSize - 1;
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
  const downloads = [];
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  const blobs = new Map();
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    const id = `blob:w147-${++seq}`;
    blobs.set(id, blob);
    return id;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    downloads.push({ name: this.download, href: this.href, blob: blobs.get(this.href) || null });
  };
  w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}), text: () => Promise.resolve('{}') });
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
  return { w, d, downloads };
}

describe('Wave 147: Frayer & Cornell HTML Inline RTL Sub-Labels + Check Guards, and Sealed QR Student Conference Handouts (.zip)', () => {
  it('renders Practice-only monochrome inline bilingual/RTL Target Word sub-labels in Frayer HTML and strips glossary/translations/worked examples in Check mode', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-vocab.html',
      runScripts: 'outside-only',
    });
    const w = dom.window;
    w.scrollTo = () => {};
    openWindows.push(w);
    const ctx = dom.getInternalVMContext();
    vm.runInContext(read('packets_station_bilingual.js'), ctx, { filename: 'packets_station_bilingual.js' });
    vm.runInContext(read('packets-print-cards.js'), ctx, { filename: 'packets-print-cards.js' });
    const PC = w.AlloPacketPrintCards;

    const raw = {
      title: 'Wetland Frayer Models',
      mode: 'practice',
      bilingualLang: 'ar',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: {
        habitat: { es: 'h\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
        migration: { es: 'migraci\u00f3n', ar: '\u0647\u062c\u0631\u0629' },
      },
      entries: [
        { word: 'habitat', meaning: 'Natural home of a plant or animal.' },
        { word: 'migration', meaning: 'Seasonal journey between homes.' },
      ],
    };

    const pracHtml = PC.buildVocabFrayerHtml(raw, { mode: 'practice', bilingualLang: 'ar', homeLanguages: ['es', 'ar'] });
    expect(pracHtml).not.toMatch(/\bstyle\s*=\s*"/i);
    const pracDoc = new JSDOM(pracHtml).window.document;
    expect(pracDoc.querySelectorAll('.frayer-center [data-frayer-bi="1"]').length).toBe(2);
    expect(pracDoc.querySelector('.frayer-center [lang="ar"][dir="rtl"]').textContent).toBe('\u0645\u0648\u0637\u0646');
    expect(pracDoc.querySelector('.frayer-center [lang="es"][dir="ltr"]').textContent).toBe('h\u00e1bitat');
    expect(pracDoc.querySelector('[data-bilingual-glossary="1"]')).not.toBeNull();
    expect(pracDoc.querySelector('[data-paper-examples="1"]')).not.toBeNull();

    const chkHtml = PC.buildVocabFrayerHtml(Object.assign({}, raw, { mode: 'probe' }), { mode: 'probe', bilingualLang: 'ar', homeLanguages: ['es', 'ar'] });
    const chkDoc = new JSDOM(chkHtml).window.document;
    expect(chkDoc.querySelectorAll('[data-frayer-bi="1"]').length).toBe(0);
    expect(chkDoc.querySelectorAll('[data-bilingual-glossary="1"]').length).toBe(0);
    expect(chkDoc.querySelectorAll('[data-paper-examples="1"]').length).toBe(0);
    expect(chkDoc.querySelector('[data-bilingual-lang="ar"]')).not.toBeNull();
  });

  it('renders Practice-only monochrome inline bilingual/RTL cue-word sub-labels in Read-Along Cornell Notes HTML and strips in Check mode while preserving RTL directions', () => {
    const { w } = mountPage('packets-read-along.html');
    const cornellOpts = {
      title: 'Wetland Migration',
      mode: 'practice',
      homeLanguages: ['ar', 'es'],
      bilingualGlossary: {
        habitat: { es: 'h\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
        migration: { es: 'migraci\u00f3n', ar: '\u0647\u062c\u0631\u0629' },
      },
      vocabWords: [
        { word: 'habitat', meaning: 'Natural home of a plant or animal.' },
        { word: 'migration', meaning: 'Seasonal journey.' },
      ],
    };

    const pracHtml = w.AlloReadAlongPrint.buildReadAlongCornellHtml(cornellOpts);
    expect(pracHtml).not.toMatch(/\bstyle\s*=\s*"/i);
    const pracDoc = new JSDOM(pracHtml).window.document;
    expect(pracDoc.querySelector('.cn-bilingual-box[lang="ar"][dir="rtl"]')).not.toBeNull();
    expect(pracDoc.querySelectorAll('.cn-col-cue [data-cornell-cue-bi="1"]').length).toBe(2);
    expect(pracDoc.querySelector('.cn-col-cue [lang="ar"][dir="rtl"]').textContent).toBe('\u0645\u0648\u0637\u0646');
    expect(pracDoc.querySelector('.cn-col-cue [lang="es"][dir="ltr"]').textContent).toBe('h\u00e1bitat');
    expect(pracDoc.querySelector('[data-paper-glossary="1"]')).not.toBeNull();
    expect(pracDoc.querySelector('[data-paper-examples="1"]')).not.toBeNull();

    const chkHtml = w.AlloReadAlongPrint.buildReadAlongCornellHtml(Object.assign({}, cornellOpts, { mode: 'probe' }));
    const chkDoc = new JSDOM(chkHtml).window.document;
    expect(chkDoc.querySelector('.cn-bilingual-box[lang="ar"][dir="rtl"]')).not.toBeNull();
    expect(chkDoc.querySelectorAll('[data-cornell-cue-bi="1"]').length).toBe(0);
    expect(chkDoc.querySelectorAll('[data-paper-glossary="1"]').length).toBe(0);
    expect(chkDoc.querySelectorAll('[data-paper-examples="1"]').length).toBe(0);
  });

  it('exports 1-click per-student Word conference handouts (.zip) from Sealed QR Collector with RTL family notes, multi-scan grouping, and 9/9 SHA-256 mirrors', async () => {
    const { w, d, downloads } = mountPage('packets-qr.html', { preload: ['packets_docx.js'] });
    const QRC = w.AlloPacketQrCrypto;
    const keys = await QRC.keyFromPassword('wave147-pass');

    const resA1 = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'w147-a1',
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
    const resA2 = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'w147-a2',
      lessonId: 'maze-g4',
      lessonTitle: 'CBM-Maze 4A',
      packet: { id: 'maze-g4', version: '1', form: 'A', mode: 'probe', title: 'CBM-Maze 4A' },
      learner: 'BlueJay2',
      startedLocal: '2026-12-05T09:20:00-05:00',
      finishedLocal: '2026-12-05T09:23:00-05:00',
      durationMs: 180000,
      score: { measure: 'maze_correct', score: 12, scoreUnit: 'correct_in_3_min', itemsCorrect: 12, itemsAttempted: 15, timeLimitS: 180, elapsedS: 180, flags: ['three_consecutive_errors'] },
      items: [],
    };
    const resB1 = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'w147-b1',
      lessonId: 'vocab-pond',
      lessonTitle: 'Pond Vocabulary',
      packet: { id: 'vocab-pond', version: '1', form: 'A', mode: 'practice', title: 'Pond Vocabulary' },
      learner: 'CedarOwl9',
      startedLocal: '2026-12-05T09:12:00-05:00',
      finishedLocal: '2026-12-05T09:16:00-05:00',
      durationMs: 240000,
      items: [
        { n: 1, itemId: 'v1', activity: 'vocab_meaning', word: 'habitat', target: 'home', responses: ['home'], done: true, correct: true, firstTry: true, attempts: 1, scored: true, ms: 3500, supports: {} },
      ],
    };

    const s1 = QRC.sealResult(resA1, keys.publicKey);
    const s2 = QRC.sealResult(resA2, keys.publicKey);
    const s3 = QRC.sealResult(resB1, keys.publicKey);

    d.getElementById('unlock-password').value = 'wave147-pass';
    d.getElementById('code-input').value = `${s1.code}\n${s2.code}\n${s3.code}`;
    d.getElementById('code-add').click();
    expect(await until(() => d.querySelectorAll('#collected-body tr').length === 3)).toBe(true);

    // Select Arabic RTL family note & download per-student conference handouts .zip
    d.getElementById('f-qr-family-lang').value = 'ar';
    const zipBtn = d.getElementById('download-qr-student-handouts');
    expect(zipBtn).not.toBeNull();
    zipBtn.click();
    expect(await until(() => Boolean(downloads.length === 1 && downloads[0].blob))).toBe(true);

    expect(downloads[0].name).toMatch(/^sealed-qr-conference-handouts__\d{4}-\d{2}-\d{2}\.zip$/);
    const zipBytes = new Uint8Array(await downloads[0].blob.arrayBuffer());
    const outer = listZipEntries(zipBytes);
    const names = Object.keys(outer).sort();
    expect(names).toEqual(['00-README.txt', '01-bluejay2-conference.docx', '02-cedarowl9-conference.docx']);

    const readme = outer['00-README.txt'].toString('utf8');
    expect(readme).toContain('Students included: 2');
    expect(readme).toContain('Family note language: ar');

    // Inspect BlueJay2's grouped single-student .docx (2 scans: Practice + Check + Arabic RTL family note)
    const blueXml = listZipEntries(outer['01-bluejay2-conference.docx'])['word/document.xml'].toString('utf8');
    expect(blueXml).toContain('BlueJay2');
    expect(blueXml).not.toContain('CedarOwl9');
    expect(blueXml).toContain('Pond Vocabulary');
    expect(blueXml).toContain('CBM-Maze 4A');
    expect(blueXml).toContain('Worked example');
    expect(blueXml).toContain('predator (missed)');
    expect(blueXml).toContain('three_consecutive_errors');
    expect(blueXml).toContain('\u0645\u0644\u062e\u0635');
    expect(blueXml).toContain('<w:rtl/>');
    expect(blueXml).toContain('<w:bidi/>');
    expect(d.getElementById('collect-status').textContent).toContain('2 student handouts');

    // 9/9 SHA-256 desktop mirror verification for Wave 147 deliverables
    const MIRRORS = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of ['packets-print-cards.js', 'packets-read-along.js', 'packets-qr.js']) {
      const rootHash = sha256(path.join(ROOT, f));
      for (const dir of MIRRORS) {
        expect(sha256(path.join(ROOT, dir, f)), `${dir}/${f}`).toBe(rootHash);
      }
    }
  });
});
