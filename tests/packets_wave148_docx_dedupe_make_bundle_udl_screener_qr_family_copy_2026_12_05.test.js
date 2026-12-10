// @vitest-environment jsdom
// Wave 148 (2026-12-05):
// - Deduplicates bilingual task-directions box in buildGeneralHandoutDocx() (packets_docx.js) when a
//   maker provides an explicit 'Home-Language Directions' section (Compile, Life Skills, Manipulatives,
//   STEM Labs) while preserving single-render native RTL directions elsewhere
// - Word Sounds Classroom Bundle (packets-make.js): threads active UDL print options (fontFamily,
//   pageSize, bilingualLang, selfReflection) from live drawer / Classroom UDL defaults / Step 2
//   homeLanguages into all HTML and .docx worksheets plus 07-Word-Cards.docx
// - Shared 10-language family-note copy helper (AlloPacketHandoff.formatFamilySummaryLines in
//   packets_handoff.js) wired into Copy score summary / Copy scan summary across Sound Skills Check,
//   Word Reading CAT, Literacy CBM, and Sealed QR Collector (keeping English-only byte-for-byte unchanged)
// - 21/21 SHA-256 desktop mirror verification across all 7 modified deliverables
import { describe, expect, it, afterEach } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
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

async function until(fn, timeoutMs = 5000) {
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

function loadDocxRuntime() {
  const sandbox = { window: null, globalThis: null, self: null, TextEncoder, TextDecoder, Uint8Array, ArrayBuffer, DataView, Math, Date, JSON, Object, Array, String, Number, Boolean, RegExp, Error, Promise };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(read('packets_zip.js'), sandbox, { filename: 'packets_zip.js' });
  vm.runInContext(read('packets_docx.js'), sandbox, { filename: 'packets_docx.js' });
  return { zip: sandbox.AlloPacketZip, docx: sandbox.AlloPacketDocx };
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
  const copied = [];
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  const blobs = new Map();
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    const id = `blob:w148-${++seq}`;
    blobs.set(id, blob);
    return id;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    downloads.push({ name: this.download, href: this.href, blob: blobs.get(this.href) || null });
  };
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: (txt) => { copied.push(String(txt)); return Promise.resolve(); } },
  });
  w.fetch = (url) => {
    const clean = String(url || '').replace(/^https?:\/\/[^/]+\//i, '').replace(/^\.\//, '').split('?')[0];
    const abs = path.join(ROOT, clean);
    if (clean && existsSync(abs)) {
      const txt = readFileSync(abs, 'utf8');
      return Promise.resolve({
        ok: true,
        status: 200,
        text: () => Promise.resolve(txt),
        json: () => Promise.resolve(JSON.parse(txt)),
      });
    }
    return Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}), text: () => Promise.resolve('{}') });
  };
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
  return { w, d, downloads, copied };
}

describe('Wave 148: General Handout Directions Deduplication, Word Sounds Bundle UDL Parity, & 10-Language Family Note Copy Parity', () => {
  it('avoids duplicate bilingual directions when General Handout has an explicit Home-Language Directions section and still renders once when absent', () => {
    const { zip, docx } = loadDocxRuntime();

    // 1. Explicit 'Home-Language Directions' section (as built by Compile / Life Skills / Manipulatives / STEM Labs)
    const explicitXml = listZipEntries(docx.buildGeneralHandoutDocx({
      title: 'Budgeting Practice',
      homeLanguages: ['ar'],
      bilingualLang: 'ar',
      sections: [
        {
          heading: 'Home-Language Directions',
          type: 'boxes',
          columns: 1,
          items: [{ title: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', detail: '\u0627\u0642\u0631\u0623 \u0643\u0644 \u0633\u0624\u0627\u0644 \u0628\u0639\u0646\u0627\u064a\u0629.' }],
        },
        { heading: 'Questions', type: 'questions', items: [{ prompt: 'How much change from $5?' }] },
      ],
    }, { zip }).bytes)['word/document.xml'].toString('utf8');
    expect(explicitXml.split('\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)').length - 1).toBe(1);
    expect(explicitXml).not.toContain('Directions (Arabic)');
    expect(explicitXml).toContain('<w:rtl/>');
    expect(explicitXml).toContain('<w:bidi/>');

    // 2. No explicit section (e.g., Focus & UDL Toolkits / Starter Pack Quick-Print): emits built-in RTL box once
    const autoXml = listZipEntries(docx.buildGeneralHandoutDocx({
      title: 'Calm Reset Toolkit',
      homeLanguages: ['ar'],
      sections: [{ heading: 'Checklist', type: 'checklist', items: ['Take 3 deep breaths'] }],
    }, { zip }).bytes)['word/document.xml'].toString('utf8');
    expect(autoXml).toContain('Directions (Arabic)');
    expect(autoXml.split('\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)').length - 1).toBe(1);
    expect(autoXml).toContain('<w:rtl/>');
    expect(autoXml).toContain('<w:bidi/>');
  });

  it('threads active UDL print options (Lexend, A4, Arabic RTL directions) into Word Sounds Classroom Bundle HTML and .docx exports', async () => {
    const { w, d, downloads } = mountPage('packets-make.html', {
      preload: ['packets_docx.js'],
      beforeScripts: (win) => {
        win.AlloPacketAudioKit = { getMp3: () => Promise.resolve(false) };
        win.OfflineAudioContext = class {
          constructor() {
            this.destination = {};
          }
          decodeAudioData() {
            return Promise.resolve({
              numberOfChannels: 1,
              length: 16,
              duration: 0.05,
              sampleRate: 22050,
              getChannelData: () => new Float32Array(16),
            });
          }
          createBufferSource() {
            return { buffer: null, connect() {}, start() {} };
          }
          startRendering() {
            return Promise.resolve({ getChannelData: () => new Float32Array(16) });
          }
        };
        win.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify({
          fontFamily: 'lexend',
          pageSize: 'a4',
          form: 'A',
          bilingualLang: 'ar',
        }));
      },
    });

    expect(await until(() => Boolean(d.getElementById('quick-make') && d.getElementById('loading').hidden))).toBe(true);
    const picBox = d.getElementById('f-pictures');
    if (picBox) {
      picBox.checked = false;
      picBox.dispatchEvent(new w.Event('change', { bubbles: true }));
    }
    d.getElementById('quick-make').click();
    expect(await until(() => Boolean(d.getElementById('download-bundle') && !d.getElementById('download-bundle').hidden), 12000)).toBe(true);

    d.getElementById('download-bundle').click();
    expect(await until(() => Boolean(downloads.length === 1 && downloads[0].blob))).toBe(true);
    expect(downloads[0].name).toMatch(/-classroom-bundle\.zip$/);

    const zipBytes = new Uint8Array(await downloads[0].blob.arrayBuffer());
    const entries = listZipEntries(zipBytes);
    expect(entries['02-Worksheet-Scaffolded.html']).toBeTruthy();
    expect(entries['05-Worksheet-Scaffolded.docx']).toBeTruthy();
    expect(entries['07-Word-Cards.docx']).toBeTruthy();

    // HTML worksheet carries Lexend + A4 + Arabic RTL directions
    const scaffHtml = entries['02-Worksheet-Scaffolded.html'].toString('utf8');
    expect(scaffHtml).toContain('Lexend');
    expect(scaffHtml).toContain('size:A4');
    expect(scaffHtml).toContain('data-bilingual-lang="ar"');
    expect(scaffHtml).toContain('dir="rtl"');

    // .docx worksheet carries Lexend + A4 + Arabic RTL directions
    const scaffDocx = listZipEntries(entries['05-Worksheet-Scaffolded.docx']);
    const scaffDocXml = scaffDocx['word/document.xml'].toString('utf8');
    const scaffStylesXml = scaffDocx['word/styles.xml'].toString('utf8');
    expect(scaffStylesXml).toContain('Lexend');
    expect(scaffDocXml).toContain('w:w="11906"');
    expect(scaffDocXml).toContain('Directions (Arabic)');
    expect(scaffDocXml).toContain('<w:rtl/>');
    expect(scaffDocXml).toContain('<w:bidi/>');

    // 07-Word-Cards.docx also honors Lexend + A4
    const cardsDocx = listZipEntries(entries['07-Word-Cards.docx']);
    expect(cardsDocx['word/styles.xml'].toString('utf8')).toContain('Lexend');
    expect(cardsDocx['word/document.xml'].toString('utf8')).toContain('w:w="11906"');
  });

  it('appends 10-language family notes via AlloPacketHandoff.formatFamilySummaryLines across Screeners & Sealed QR summaries (keeping English unchanged) + verifies 21/21 SHA-256 mirrors', async () => {
    // 1. Direct unit check across all 10 curated languages + worked-example support framing
    const { w: litW, d: litD, copied: litCopied } = mountPage('packets-literacy-cbm.html');
    const H = litW.AlloPacketHandoff;
    expect(typeof H.formatFamilySummaryLines).toBe('function');
    expect(H.formatFamilySummaryLines('')).toEqual([]);
    for (const code of ['es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw', 'fa']) {
      const lines = H.formatFamilySummaryLines(code, { supports: ['Worked example (1)', 'Read aloud'] });
      expect(lines.length, code).toBe(4);
    }

    // 2. Literacy CBM #lit-cbm-copy-score: English-only unchanged; Arabic appends RTL family note; Examiner Script stays English-only
    const gradeSel = litD.getElementById('f-lit-grade');
    gradeSel.value = '3-5';
    gradeSel.dispatchEvent(new litW.Event('change', { bubbles: true }));
    litD.getElementById('f-lit-learner').value = 'RiverFox4';
    litD.getElementById('f-lit-attempted').value = '90';
    litD.getElementById('f-lit-attempted').dispatchEvent(new litW.Event('input', { bubbles: true }));

    const litLangSel = litD.getElementById('f-lit-family-lang');
    litLangSel.value = '';
    litD.getElementById('lit-cbm-copy-score').click();
    expect(await until(() => litCopied.length === 1)).toBe(true);
    expect(litCopied[0]).toContain('RiverFox4');
    expect(litCopied[0]).not.toContain('\u0645\u0644\u062e\u0635');

    litLangSel.value = 'ar';
    litD.getElementById('lit-cbm-copy-score').click();
    expect(await until(() => litCopied.length === 2)).toBe(true);
    expect(litCopied[1]).toContain('\u0645\u0644\u062e\u0635 \u0644\u0644\u0639\u0627\u0626\u0644\u0629 (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)');

    // Examiner script MUST NOT receive the family note
    litD.getElementById('lit-cbm-copy-script').click();
    expect(await until(() => litCopied.length === 3)).toBe(true);
    expect(litCopied[2]).not.toContain('\u0645\u0644\u062e\u0635');

    // 3. Sealed QR Collector #copy-collected-summary: Spanish appends family note + Practice worked-example framing
    const { w: qrW, d: qrD, copied: qrCopied } = mountPage('packets-qr.html');
    const QRC = qrW.AlloPacketQrCrypto;
    const keys = await QRC.keyFromPassword('wave148-pass');
    const pracRes = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'w148-qr-1',
      lessonId: 'vocab-pond',
      lessonTitle: 'Pond Vocabulary',
      packet: { id: 'vocab-pond', version: '1', form: 'A', mode: 'practice', title: 'Pond Vocabulary' },
      learner: 'CedarOwl9',
      startedLocal: '2026-12-05T09:10:00-05:00',
      finishedLocal: '2026-12-05T09:15:00-05:00',
      durationMs: 300000,
      items: [
        { n: 1, itemId: 'v1', activity: 'vocab_meaning', word: 'habitat', target: 'home', responses: ['home'], done: true, correct: true, firstTry: true, attempts: 1, scored: true, ms: 4000, supports: { worked_example: 1 } },
      ],
    };
    const sealed = QRC.sealResult(pracRes, keys.publicKey);
    qrD.getElementById('unlock-password').value = 'wave148-pass';
    qrD.getElementById('code-input').value = sealed.code;
    qrD.getElementById('code-add').click();
    expect(await until(() => qrD.querySelectorAll('#collected-body tr').length === 1)).toBe(true);

    const qrLangSel = qrD.getElementById('f-qr-family-lang');
    qrLangSel.value = '';
    qrD.getElementById('copy-collected-summary').click();
    expect(await until(() => qrCopied.length === 1)).toBe(true);
    expect(qrCopied[0]).not.toContain('Resumen para la familia');

    qrLangSel.value = 'es';
    qrD.getElementById('copy-collected-summary').click();
    expect(await until(() => qrCopied.length === 2)).toBe(true);
    expect(qrCopied[1]).toContain('Family Summary / Resumen para la familia');
    expect(qrCopied[1]).toContain('ejemplos resueltos paso a paso');

    // 4. 21/21 SHA-256 desktop mirror verification for Wave 148 deliverables
    const MIRRORS = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    const FILES = [
      'packets_docx.js',
      'packets-make.js',
      'packets_handoff.js',
      'packets-sound-check.js',
      'packets-cat.js',
      'packets-literacy-cbm.js',
      'packets-qr.js',
    ];
    for (const f of FILES) {
      const rootHash = sha256(path.join(ROOT, f));
      for (const dir of MIRRORS) {
        expect(sha256(path.join(ROOT, dir, f)), `${dir}/${f}`).toBe(rootHash);
      }
    }
  });
});
