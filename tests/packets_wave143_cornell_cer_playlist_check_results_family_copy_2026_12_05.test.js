// @vitest-environment jsdom
// Wave 143 (2026-12-05):
// - Cornell Notes & CER Lab Report .docx: Check-mode ('probe') guards on bilingual directions boxes,
//   plus Practice-mode cue-word bilingual & Arabic RTL sub-labels inside the Cornell Cues column
// - Unit Playlist Passport (live preview, printable HTML, & .docx): stage-level [CHECK] vs [PRACTICE]
//   badges, Check-stage integrity cues, Check-stage checkboxes, and 10-language RTL unit directions
// - Add Up Results (packets-results.js): 1-click 10-language RTL Copy family message (#copy-family-note)
//   with live #f-report-lang label sync, RTL fallback textarea, & #copy-learner-summary family parity
// - 9/9 SHA-256 desktop mirror verification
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
  const copied = [];
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = () => 'blob:w143';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  if (opts.disableClipboard) {
    Object.defineProperty(w.navigator, 'clipboard', { configurable: true, value: undefined });
    d.execCommand = () => false;
  } else {
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (txt) => { copied.push(String(txt)); return Promise.resolve(); } },
    });
  }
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
  return { w, d, copied };
}

describe('Wave 143: Cornell/CER Check Guards & RTL Cues, Playlist Stage Check Badges, & Results 10-Language Family Message Copy', () => {
  it('adds Practice cue-word Arabic RTL sub-labels to Cornell Notes .docx and Check-guards bilingual directions on both Cornell Notes and CER Lab Reports', () => {
    const { zip, docx } = loadDocxRuntime();

    const cornellModel = {
      title: 'Wetland Habitats',
      bilingualLang: 'ar',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: {
        habitat: { es: 'h\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
        migration: { es: 'migraci\u00f3n', ar: '\u0647\u062c\u0631\u0629' },
      },
      vocabWords: [
        { word: 'habitat', meaning: 'The natural home of a plant or animal.' },
        { word: 'migration', meaning: 'Seasonal travel from one region to another.' },
      ],
      workedExamples: [
        { label: 'Cornell Evidence Example', text: 'Cue: "wetland" -> Evidence: "Reeds slow down floodwater."' },
      ],
    };

    // 1. Practice Cornell Notes includes cue-word RTL sub-labels inside the table, Arabic directions, & worked examples
    const pracCorn = docx.buildCornellNotesDocx(cornellModel, { zip, mode: 'practice' });
    const pracCornXml = listZipEntries(pracCorn.bytes)['word/document.xml'].toString('utf8');
    const cueTableXml = pracCornXml.slice(indexOfOrThrow(pracCornXml, 'Cues &amp; Key Words'));
    expect(cueTableXml).toContain('h\u00e1bitat');
    expect(cueTableXml).toContain('\u0645\u0648\u0637\u0646');
    expect(cueTableXml).toContain('\u0647\u062c\u0631\u0629');
    expect(cueTableXml).toContain('<w:rtl/>');
    expect(cueTableXml).toContain('<w:bidi/>');
    expect(pracCornXml).toContain('Directions (Arabic)');
    expect(pracCornXml).toContain('Worked Example Reference (Practice)');

    // 2. Check ('probe') Cornell Notes keeps opt-in UI directions while stripping glossary, cue sub-labels, and worked examples
    const chkCorn = docx.buildCornellNotesDocx(cornellModel, { zip, mode: 'probe' });
    const chkCornXml = listZipEntries(chkCorn.bytes)['word/document.xml'].toString('utf8');
    const chkCueTable = chkCornXml.slice(indexOfOrThrow(chkCornXml, 'Cues &amp; Key Words'));
    expect(chkCornXml).toContain('Directions (Arabic)');
    expect(chkCornXml).not.toContain('\u0645\u0648\u0637\u0646');
    expect(chkCornXml).not.toContain('h\u00e1bitat');
    expect(chkCornXml).not.toContain('Worked Example Reference (Practice)');
    expect(chkCornXml).not.toContain('Key Vocabulary / Bilingual Glossary');
    expect(chkCueTable).not.toContain('<w:rtl/>');

    // 3. CER Lab Report: Practice includes Arabic directions, glossary & worked examples; Check ('probe') preserves UI directions while stripping glossary & worked examples
    const cerModel = {
      title: 'Series Circuit Investigation',
      activity: 'stem_circuit',
      bilingualLang: 'ar',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: { circuit: { es: 'circuito', ar: '\u062f\u0627\u0626\u0631\u0629 \u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629' } },
      workedExamples: [{ label: 'CER Model', text: 'Claim -> Evidence -> Reasoning.' }],
    };
    const pracCerXml = listZipEntries(docx.buildCerLabReportDocx(cerModel, { zip, mode: 'practice' }).bytes)['word/document.xml'].toString('utf8');
    expect(pracCerXml).toContain('Directions (Arabic)');
    expect(pracCerXml).toContain('\u062f\u0627\u0626\u0631\u0629');
    expect(pracCerXml).toContain('<w:rtl/>');
    expect(pracCerXml).toContain('Worked Example Reference (Practice)');

    const chkCerXml = listZipEntries(docx.buildCerLabReportDocx(cerModel, { zip, mode: 'probe' }).bytes)['word/document.xml'].toString('utf8');
    expect(chkCerXml).toContain('Directions (Arabic)');
    expect(chkCerXml).not.toContain('\u062f\u0627\u0626\u0631\u0629');
    expect(chkCerXml).not.toContain('Key Vocabulary / Bilingual Glossary');
    expect(chkCerXml).not.toContain('Worked Example Reference (Practice)');
  });

  it('renders stage-level [CHECK] vs [PRACTICE] badges, integrity cues, and 10-language RTL directions in Unit Playlist Passports (.docx & HTML)', () => {
    const { zip, docx } = loadDocxRuntime();

    // 1. Mixed Practice + Check Unit Playlist Passport (.docx)
    const mixedRes = docx.buildPlaylistPassportDocx({
      title: 'Fractions & Reading Fluency Unit',
      mode: 'practice',
      homeLanguages: ['ar'],
      stages: [
        { label: 'Fraction Bars Warm-Up', domain: 'Math', mode: 'practice', itemCount: 6 },
        { label: 'CBM-Maze Reading Check', domain: 'Reading', mode: 'probe', itemCount: 15 },
      ],
    }, { zip });
    const mixedXml = listZipEntries(mixedRes.bytes)['word/document.xml'].toString('utf8');
    expect(mixedXml).toContain('Unit Directions (Arabic)');
    expect(mixedXml).toContain('<w:rtl/>');
    expect(mixedXml).toContain('<w:bidi/>');
    expect(mixedXml).toContain('[PRACTICE]');
    expect(mixedXml).toContain('[CHECK]');
    expect(mixedXml).toContain('Check stage: hints, worked examples, and bilingual glossary are omitted.');
    expect(mixedXml).toContain('Finished stage');
    expect(mixedXml).toContain('Checked feedback');
    expect(mixedXml).toContain('Finished check');
    expect(mixedXml).toContain('Saved / scanned result');

    // 2. Check-only Unit Playlist Passport (.docx) omits bilingual directions & home-language note
    const checkOnlyRes = docx.buildPlaylistPassportDocx({
      title: 'Fall Benchmark Checks',
      mode: 'probe',
      homeLanguages: ['ar'],
      stages: [
        { label: 'CBM-Maze Reading Check', domain: 'Reading', mode: 'probe', itemCount: 15 },
      ],
    }, { zip });
    const checkOnlyXml = listZipEntries(checkOnlyRes.bytes)['word/document.xml'].toString('utf8');
    expect(checkOnlyXml).not.toContain('Unit Directions (Arabic)');
    expect(checkOnlyXml).not.toContain('Home-language directions available');
    expect(checkOnlyXml).not.toContain('<w:rtl/>');
    expect(checkOnlyXml).toContain('[CHECK]');
    expect(checkOnlyXml).toContain('Check stage: hints, worked examples, and bilingual glossary are omitted.');

    // 3. Live packets-playlist.html Check-stage markup in buildPrintablePassportHtml
    const { w } = mountPage('packets-playlist.html');
    const api = w.AlloPlaylistPrint;
    expect(api && typeof api.buildPrintablePassportHtml === 'function').toBe(true);
    const html = api.buildPrintablePassportHtml({
      stages: [
        { label: 'Word Sounds Practice', domain: 'Literacy', mode: 'practice', itemCount: 8 },
        { label: 'Maze Reading Check', domain: 'Reading', activity: 'maze_reading', mode: 'probe', itemCount: 12 },
      ],
    });
    expect(html).toContain('data-stage-mode="practice"');
    expect(html).toContain('data-stage-mode="check"');
    expect(html).toContain('Check stage: hints, worked examples, and bilingual glossary are omitted.');
    expect(html).toContain('Saved / scanned result');
  });

  it('adds 1-click 10-language RTL Copy family message (#copy-family-note) and family parity on #copy-learner-summary in Add Up Results + verifies 9/9 SHA-256 mirrors', async () => {
    const sampleResults = [
      {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 'w143-res-1',
        lessonId: 'vocab-pond',
        lessonTitle: 'Pond Vocabulary',
        packet: { id: 'vocab-pond', version: '1', form: 'A', mode: 'practice', title: 'Pond Vocabulary' },
        learner: 'CedarFox5',
        startedLocal: '2026-12-05T09:10:00-05:00',
        finishedLocal: '2026-12-05T09:15:00-05:00',
        durationMs: 300000,
        items: [
          { n: 1, itemId: 'v1', activity: 'vocab_meaning', word: 'habitat', target: 'home', responses: ['home'], done: true, correct: true, firstTry: true, attempts: 1, scored: true, ms: 4000, supports: { worked_example: 2 } },
          { n: 2, itemId: 'v2', activity: 'vocab_meaning', word: 'shelter', target: 'cover', responses: ['cover'], done: true, correct: true, firstTry: true, attempts: 1, scored: true, ms: 4500, supports: { slow_audio: 1 } },
        ],
      },
    ];

    const makeJsonFile = (win, obj, name) => {
      const text = JSON.stringify(obj);
      const bytes = new TextEncoder().encode(text);
      const f = new win.File([text], name, { type: 'application/json' });
      f.text = () => Promise.resolve(text);
      f.arrayBuffer = () => Promise.resolve(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
      return f;
    };

    const { w, d, copied } = mountPage('packets-results.html');
    const files1 = sampleResults.map((obj, idx) => makeJsonFile(w, obj, `result-${idx + 1}.json`));
    const fileInput = d.getElementById('files');
    Object.defineProperty(fileInput, 'files', { configurable: true, value: files1 });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));

    expect(await until(() => d.getElementById('pick-learner').options.length > 0)).toBe(true);
    const learnerRadio = d.querySelector('input[name="view"][value="learner"]');
    learnerRadio.checked = true;
    learnerRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !!d.getElementById('copy-family-note'))).toBe(true);

    // 1. English default family message copy
    const famBtn = d.getElementById('copy-family-note');
    expect(famBtn.textContent).toBe('Copy family message');
    expect(famBtn.getAttribute('data-family-lang')).toBe('en');
    famBtn.click();
    expect(await until(() => copied.length === 1)).toBe(true);
    expect(copied[0]).toContain('Family Summary \u2014 CedarFox5');
    expect(copied[0]).toContain('Study supports used during practice:');
    expect(copied[0]).toContain('Worked examples (2 uses)');
    expect(copied[0]).toContain('Code name only.');

    // 2. Switch #f-report-lang to Arabic (ar) -> button label updates live, copies localized Arabic family message
    const langSel = d.getElementById('f-report-lang');
    langSel.value = 'ar';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(famBtn.textContent).toBe('Copy family message (Arabic)');
    expect(famBtn.getAttribute('data-family-lang')).toBe('ar');
    famBtn.click();
    expect(await until(() => copied.length === 2)).toBe(true);
    expect(copied[1]).toContain('\u0645\u0644\u062e\u0635 \u0644\u0644\u0639\u0627\u0626\u0644\u0629 \u2014 CedarFox5');
    expect(copied[1]).toContain('\u0623\u062f\u0648\u0627\u062a \u0627\u0644\u062f\u0639\u0645 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645\u0629 \u0641\u064a \u0627\u0644\u062a\u062f\u0631\u064a\u0628:');
    expect(copied[1]).toContain('\u0623\u0645\u062b\u0644\u0629 \u0645\u062d\u0644\u0648\u0644\u0629');

    // 3. Copy student note (#copy-learner-summary) includes localized Arabic note when ar is selected, omits when English only
    d.getElementById('copy-learner-summary').click();
    expect(await until(() => copied.length === 3)).toBe(true);
    expect(copied[2]).toContain('\u0645\u0644\u062e\u0635 \u0644\u0644\u0639\u0627\u0626\u0644\u0629');
    langSel.value = '';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(famBtn.textContent).toBe('Copy family message');
    d.getElementById('copy-learner-summary').click();
    expect(await until(() => copied.length === 4)).toBe(true);
    expect(copied[3]).not.toContain('\u0645\u0644\u062e\u0635 \u0644\u0644\u0639\u0627\u0626\u0644\u0629');

    // 4. Manual-copy fallback sets dir="rtl" when clipboard is unavailable for Farsi (fa)
    const fb = mountPage('packets-results.html', { disableClipboard: true });
    const fi2 = fb.d.getElementById('files');
    Object.defineProperty(fi2, 'files', { configurable: true, value: sampleResults.map((obj, idx) => makeJsonFile(fb.w, obj, `result-${idx + 1}.json`)) });
    fi2.dispatchEvent(new fb.w.Event('change', { bubbles: true }));
    expect(await until(() => fb.d.getElementById('pick-learner').options.length > 0)).toBe(true);
    const lr2 = fb.d.querySelector('input[name="view"][value="learner"]');
    lr2.checked = true;
    lr2.dispatchEvent(new fb.w.Event('change', { bubbles: true }));
    expect(await until(() => !!fb.d.getElementById('copy-family-note'))).toBe(true);
    fb.d.getElementById('f-report-lang').value = 'fa';
    fb.d.getElementById('f-report-lang').dispatchEvent(new fb.w.Event('change', { bubbles: true }));
    fb.d.getElementById('copy-family-note').click();
    const ta = fb.d.querySelector('#copy-learner-box textarea');
    expect(ta).not.toBeNull();
    expect(ta.getAttribute('dir')).toBe('rtl');
    expect(ta.value).toContain('\u062e\u0644\u0627\u0635\u0647 \u0628\u0631\u0627\u06cc \u062e\u0627\u0646\u0648\u0627\u062f\u0647');

    // 9/9 SHA-256 desktop mirror verification for Wave 143 deliverables
    const MIRRORS = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of ['packets_docx.js', 'packets-playlist.js', 'packets-results.js']) {
      const rootHash = sha256(path.join(ROOT, f));
      for (const dir of MIRRORS) {
        expect(sha256(path.join(ROOT, dir, f)), `${dir}/${f}`).toBe(rootHash);
      }
    }
  });
});
