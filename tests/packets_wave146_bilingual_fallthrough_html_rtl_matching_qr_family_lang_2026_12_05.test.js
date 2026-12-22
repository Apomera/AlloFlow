// @vitest-environment jsdom
// Wave 146 (2026-12-05):
// - Empty-string bilingualLang fallthrough fix in packets_docx.js (resolving homeLanguages when
//   bilingualLang is '' while honoring explicit 'off'|'none'|'en'), native RTL <w:rtl/>+<w:bidi/>
//   on General Handout box cards, and deduplicated RTL directions + RTL Family Note in Starter Pack
//   Quick-Print .docx (packets-packs.js)
// - Practice-only monochrome inline bilingual & RTL sub-labels in Vocabulary Part 1 Matching and
//   Read-Along Part 3 Key Words Matching printable HTML (standalone HTML & live DOM preview in
//   packets-print-cards.js + packets-print-cards.css), strictly stripped in Check ('probe') mode
// - 10-language RTL family-note selector (#f-qr-family-lang) on Sealed QR Collector (packets-qr.js),
//   pre-seeded from Classroom UDL defaults and forwarded into Word scan report (.docx)
// - 15/15 SHA-256 desktop mirror verification
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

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
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = () => 'blob:w146';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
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
  return { w, d };
}

describe('Wave 146: Empty bilingualLang Fallthrough, Starter Pack RTL Boxes, Printable HTML Inline RTL Matching, & QR 10-Language Family Notes', () => {
  it('falls through empty bilingualLang to homeLanguages across .docx builders, honors explicit "off", and emits deduplicated RTL directions & RTL Family Note on Starter Pack .docx', async () => {
    const { zip, docx } = loadDocxRuntime();

    // 1. Empty string bilingualLang:'' falls through cleanly to homeLanguages:['ar']
    const vocXml = listZipEntries(docx.buildVocabDocx({
      title: 'Ecosystem Words',
      bilingualLang: '',
      homeLanguages: ['ar'],
      matchWords: [{ num: 1, word: 'habitat', meaning: 'Natural home', answerLetter: 'A' }],
      matchDefs: [{ letter: 'A', meaning: 'Natural home' }],
    }, { zip, bilingualLang: '' }).bytes)['word/document.xml'].toString('utf8');
    expect(vocXml).toContain('Directions (Arabic)');
    expect(vocXml).toContain('<w:rtl/>');
    expect(vocXml).toContain('<w:bidi/>');

    // Explicit 'off' still disables directions even if homeLanguages is populated
    const offXml = listZipEntries(docx.buildVocabDocx({
      title: 'Ecosystem Words',
      homeLanguages: ['ar'],
      matchWords: [{ num: 1, word: 'habitat', meaning: 'Natural home', answerLetter: 'A' }],
      matchDefs: [{ letter: 'A', meaning: 'Natural home' }],
    }, { zip, bilingualLang: 'off' }).bytes)['word/document.xml'].toString('utf8');
    expect(offXml).not.toContain('Directions (Arabic)');

    // 2. Starter Pack Quick-Print .docx: Arabic UDL default emits directions ONCE (not duplicated) + RTL Family Note
    const { w } = mountPage('packets-packs.html', { preload: ['packets_docx.js'] });
    const arOut = await w.AlloPacketPacks.buildPackDocx('oer_math_facts_make10_k2', { bilingualLang: 'ar' });
    const arXml = listZipEntries(arOut.bytes)['word/document.xml'].toString('utf8');
    const dirHeading = w.AlloPacketStationBilingual.LANGUAGES.ar.strings.directions_heading;
    expect(arXml.split(dirHeading).length - 1).toBe(1);
    expect(arXml).toContain('Directions (Arabic)');
    expect(arXml).toContain(w.AlloPacketStationBilingual.LANGUAGES.ar.strings.family_note_heading);
    const famIdx = indexOfOrThrow(arXml, w.AlloPacketStationBilingual.LANGUAGES.ar.strings.family_note_heading);
    expect(arXml.slice(famIdx)).toContain('<w:rtl/>');
    expect(arXml.slice(famIdx)).toContain('<w:bidi/>');

    // 3. Bilingual Family Starter Pack with default empty UDL dropdown inherits its pack homeLanguages into .docx
    const kit = w.AlloPacketStarterPacks.PACKS.find((p) => Array.isArray(p.buildConfig && p.buildConfig.homeLanguages) && p.buildConfig.homeLanguages.includes('ar'));
    expect(kit).toBeTruthy();
    const kitOut = await w.AlloPacketPacks.buildPackDocx(kit.id);
    const kitXml = listZipEntries(kitOut.bytes)['word/document.xml'].toString('utf8');
    expect(kitXml).toContain('Instrucciones (Espa\u00f1ol)');
  });

  it('renders Practice-only monochrome inline bilingual/RTL sub-labels in Vocabulary and Read-Along printable HTML matching tables (standalone & live DOM) and strips in Check mode', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-vocab.html',
      runScripts: 'outside-only',
    });
    const w = dom.window;
    const d = w.document;
    w.scrollTo = () => {};
    openWindows.push(w);
    const ctx = dom.getInternalVMContext();
    vm.runInContext(read('packets_station_bilingual.js'), ctx, { filename: 'packets_station_bilingual.js' });
    vm.runInContext(read('packets-print-cards.js'), ctx, { filename: 'packets-print-cards.js' });
    const PC = w.AlloPacketPrintCards;
    expect(PC).toBeTruthy();

    const vocabRaw = {
      title: 'Wetland Vocabulary',
      mode: 'practice',
      bilingualLang: 'ar',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: {
        habitat: { es: 'h\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
        migration: { es: 'migraci\u00f3n', ar: '\u0647\u062c\u0631\u0629' },
      },
      workedExamples: [{ label: 'Clue Check', text: 'Match each key word to its definition.' }],
      entries: [
        { word: 'habitat', meaning: 'Natural home of a plant or animal.' },
        { word: 'migration', meaning: 'Seasonal journey between homes.' },
      ],
    };

    // 1. Vocabulary standalone printable HTML (Practice vs Check)
    const vocPracHtml = PC.buildVocabWorksheetHtml(vocabRaw, { mode: 'practice', homeLanguages: ['es', 'ar'], bilingualLang: 'ar' });
    expect(vocPracHtml).not.toMatch(/\bstyle\s*=\s*"/i);
    const vocPracDoc = new JSDOM(vocPracHtml).window.document;
    const vocMatchBi = vocPracDoc.querySelectorAll('[data-vocab-part="matching"] [data-match-bi="1"]');
    expect(vocMatchBi.length).toBe(2);
    expect(vocPracDoc.querySelector('[data-vocab-part="matching"] [lang="ar"][dir="rtl"]').textContent).toBe('\u0645\u0648\u0637\u0646');
    expect(vocPracDoc.querySelector('[data-vocab-part="matching"] [lang="es"][dir="ltr"]').textContent).toBe('h\u00e1bitat');

    const vocChkHtml = PC.buildVocabWorksheetHtml(Object.assign({}, vocabRaw, { mode: 'probe' }), { mode: 'probe', homeLanguages: ['es', 'ar'], bilingualLang: 'ar' });
    const vocChkDoc = new JSDOM(vocChkHtml).window.document;
    expect(vocChkDoc.querySelectorAll('[data-match-bi="1"]').length).toBe(0);
    expect(vocChkDoc.querySelectorAll('[data-bilingual-glossary="1"]').length).toBe(0);
    expect(vocChkDoc.querySelectorAll('[data-worked-examples="1"]').length).toBe(0);
    expect(vocChkDoc.querySelector('[data-bilingual-lang="ar"]')).not.toBeNull();

    // 2. Read-Along standalone printable HTML (Practice vs Check)
    const raRaw = {
      title: 'Wetland Homes',
      mode: 'practice',
      bilingualLang: 'ar',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: {
        habitat: { es: 'h\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
        migration: { es: 'migraci\u00f3n', ar: '\u0647\u062c\u0631\u0629' },
      },
      workedExamples: [{ label: 'Reading Strategy', text: 'Underline key facts in paragraph 1.' }],
      text: 'Birds return to the wetland habitat during spring migration.',
      wordMeanings: [
        { word: 'habitat', meaning: 'Natural home of a living thing.' },
        { word: 'migration', meaning: 'Seasonal journey between homes.' },
      ],
      questions: [{ prompt: 'Where do birds return each spring?' }],
    };
    const raPracHtml = PC.buildReadAlongWorksheetHtmlFromModel(raRaw, { mode: 'practice', homeLanguages: ['es', 'ar'], bilingualLang: 'ar' });
    expect(raPracHtml).not.toMatch(/\bstyle\s*=\s*"/i);
    const raPracDoc = new JSDOM(raPracHtml).window.document;
    expect(raPracDoc.querySelectorAll('[data-ra-part="matching"] [data-match-bi="1"]').length).toBe(2);
    expect(raPracDoc.querySelector('[data-ra-part="matching"] [lang="ar"][dir="rtl"]').textContent).toBe('\u0645\u0648\u0637\u0646');
    expect(raPracDoc.querySelector('[data-ra-part="matching"] [lang="es"][dir="ltr"]').textContent).toBe('h\u00e1bitat');

    const raChkHtml = PC.buildReadAlongWorksheetHtmlFromModel(Object.assign({}, raRaw, { mode: 'probe' }), { mode: 'probe', homeLanguages: ['es', 'ar'], bilingualLang: 'ar' });
    const raChkDoc = new JSDOM(raChkHtml).window.document;
    expect(raChkDoc.querySelectorAll('[data-match-bi="1"]').length).toBe(0);
    expect(raChkDoc.querySelectorAll('[data-bilingual-glossary="1"]').length).toBe(0);
    expect(raChkDoc.querySelectorAll('[data-worked-examples="1"]').length).toBe(0);

    // 3. Live DOM preview parity (both Vocabulary AND Read-Along worksheet drawers mounted in DOM)
    PC.openVocabWorksheet(vocabRaw);
    const vocView = PC.vocabWorksheetView();
    expect(vocView).toBeTruthy();
    const domVocBi = vocView.querySelectorAll('[data-vocab-part="matching"] .pc-match-bi[data-match-bi="1"]');
    expect(domVocBi.length).toBe(2);
    expect(vocView.querySelector('[data-vocab-part="matching"] .pc-match-bi [lang="ar"][dir="rtl"]').textContent).toBe('\u0645\u0648\u0637\u0646');

    PC.openReadAlongWorksheet(raRaw);
    const raView = PC.readAlongWorksheetView();
    expect(raView).toBeTruthy();
    const domRaBi = raView.querySelectorAll('[data-ra-part="matching"] .pc-match-bi[data-match-bi="1"]');
    expect(domRaBi.length).toBe(2);
    expect(raView.querySelector('[data-ra-part="matching"] .pc-match-bi [lang="ar"][dir="rtl"]').textContent).toBe('\u0645\u0648\u0637\u0646');
  });

  it('mounts 10-language RTL #f-qr-family-lang on Sealed QR Collector, pre-seeds from Classroom UDL defaults, forwards familyLang into .docx, and verifies 15/15 SHA-256 mirrors', async () => {
    const { w, d } = mountPage('packets-qr.html', {
      preload: ['packets_docx.js'],
      beforeScripts: (win) => {
        win.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify({ fontFamily: 'lexend', pageSize: 'letter', form: 'A', bilingualLang: 'fa' }));
      },
    });
    const QRC = w.AlloPacketQrCrypto;
    const keys = await QRC.keyFromPassword('wave146-pass');
    const pracRes = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'w146-qr-1',
      lessonId: 'vocab-pond',
      lessonTitle: 'Pond Vocabulary',
      packet: { id: 'vocab-pond', version: '1', form: 'A', mode: 'practice', title: 'Pond Vocabulary' },
      learner: 'RiverFox7',
      startedLocal: '2026-12-05T09:10:00-05:00',
      finishedLocal: '2026-12-05T09:15:00-05:00',
      durationMs: 300000,
      items: [
        { n: 1, itemId: 'v1', activity: 'vocab_meaning', word: 'habitat', target: 'home', responses: ['home'], done: true, correct: true, firstTry: true, attempts: 1, scored: true, ms: 4000, supports: { worked_example: 1 } },
      ],
    };
    const sealed = QRC.sealResult(pracRes, keys.publicKey);
    d.getElementById('unlock-password').value = 'wave146-pass';
    d.getElementById('code-input').value = sealed.code;
    d.getElementById('code-add').click();
    expect(await until(() => d.querySelectorAll('#collected-body tr').length === 1)).toBe(true);

    const langSel = d.getElementById('f-qr-family-lang');
    expect(langSel).not.toBeNull();
    // 2026-12-09: English only + 14 home languages (Lingala, Kinyarwanda, Kirundi, Pashto added).
    expect(langSel.options.length).toBe(15);
    expect(langSel.value).toBe('fa'); // Pre-seeded from Classroom UDL defaults

    let captured = null;
    const origBuild = w.AlloPacketDocx.buildProgressReportDocx;
    w.AlloPacketDocx.buildProgressReportDocx = (model, opts) => {
      const res = origBuild(model, opts);
      captured = { model, opts, xml: listZipEntries(res.bytes)['word/document.xml'].toString('utf8') };
      return res;
    };
    w.AlloPacketDocx.downloadDocx = () => true;

    // 1. Export with Farsi/Dari RTL pre-seeded
    d.getElementById('download-docx').click();
    expect(await until(() => !!captured)).toBe(true);
    expect(captured.model.familyLang).toBe('fa');
    expect(captured.opts.familyLang).toBe('fa');
    expect(captured.xml).toContain('<w:rtl/>');
    expect(captured.xml).toContain('<w:bidi/>');

    // 2. Switch to Arabic RTL and export again
    captured = null;
    langSel.value = 'ar';
    d.getElementById('download-docx').click();
    expect(await until(() => !!captured)).toBe(true);
    expect(captured.model.familyLang).toBe('ar');
    expect(captured.xml).toContain('\u0645\u0644\u062e\u0635');
    expect(captured.xml).toContain('<w:rtl/>');
    expect(captured.xml).toContain('<w:bidi/>');

    // 3. 15/15 SHA-256 desktop mirror verification for Wave 146 deliverables
    const MIRRORS = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of ['packets_docx.js', 'packets-packs.js', 'packets-print-cards.js', 'packets-print-cards.css', 'packets-qr.js']) {
      const rootHash = sha256(path.join(ROOT, f));
      for (const dir of MIRRORS) {
        expect(sha256(path.join(ROOT, dir, f)), `${dir}/${f}`).toBe(rootHash);
      }
    }
  });
});
