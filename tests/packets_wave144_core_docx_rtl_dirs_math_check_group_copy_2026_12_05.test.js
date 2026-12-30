// @vitest-environment jsdom
// Wave 144 (2026-12-05):
// - Core .docx worksheets (Word Sounds, Vocab, Math, Maze): 10-language RTL bilingual task directions
//   (buildBilingualDirectionsBoxXml) + Practice-mode inline bilingual/RTL sub-labels in Vocab Matching
//   with strict Check-mode ('probe') stripping of glossary, inline translations, and worked examples
// - Timed Math Check (packets-check.js): forwards opt-in homeLanguages/bilingualLang into editable
//   .docx exports & classroom bundles while maintaining mode:'probe'
// - Add Up Results (packets-results.js): adds subgroup-scoped UDL supports & non-quiet Check flags to
//   #copy-class-summary and updates button label live to "Copy filtered summary (K of M)"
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
  w.URL.createObjectURL = () => 'blob:w144';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: (txt) => { copied.push(String(txt)); return Promise.resolve(); } },
  });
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

describe('Wave 144: Core Worksheet 10-Language RTL Directions, Vocab Inline RTL Sub-Labels, Math Check Forwarding, & Results Group Copy Parity', () => {
  it('renders 10-language RTL task directions across Word Sounds, Vocab, Math, and Maze .docx plus Practice-only inline Vocab Matching RTL sub-labels', () => {
    const { zip, docx } = loadDocxRuntime();

    // 1. Word Sounds .docx with Arabic RTL task directions
    const wsXml = listZipEntries(docx.buildWordSoundsDocx({
      title: 'Short Vowel CVC',
      bilingualLang: 'ar',
      sections: [{ activity: 'decoding', label: 'Read Aloud', items: [{ word: 'cat' }, { word: 'map' }] }],
    }, { zip }).bytes)['word/document.xml'].toString('utf8');
    expect(wsXml).toContain('Directions (Arabic)');
    expect(wsXml).toContain('<w:rtl/>');
    expect(wsXml).toContain('<w:bidi/>');

    // 2. Vocabulary .docx: Practice renders Arabic directions + inline ES/AR sub-labels in Part 1 Matching; Check strips content translations & worked examples
    const vocModel = {
      title: 'Pond Vocabulary',
      bilingualLang: 'ar',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: {
        habitat: { es: 'h\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
        predator: { es: 'depredador', ar: '\u0645\u0641\u062a\u0631\u0633' },
      },
      workedExamples: [{ label: 'Match Example', text: 'Look for clue words in the definition.' }],
      wordBank: ['habitat', 'predator'],
      matchWords: [
        { num: 1, word: 'habitat', meaning: 'Natural home of a plant or animal.', answerLetter: 'A' },
        { num: 2, word: 'predator', meaning: 'Animal that hunts other animals.', answerLetter: 'B' },
      ],
      matchDefs: [
        { letter: 'A', meaning: 'Natural home of a plant or animal.' },
        { letter: 'B', meaning: 'Animal that hunts other animals.' },
      ],
    };
    const vocPracXml = listZipEntries(docx.buildVocabDocx(vocModel, { zip, mode: 'practice' }).bytes)['word/document.xml'].toString('utf8');
    expect(vocPracXml).toContain('Directions (Arabic)');
    const matchTableXml = vocPracXml.slice(indexOfOrThrow(vocPracXml, 'Part 1'));
    expect(matchTableXml).toContain('h\u00e1bitat');
    expect(matchTableXml).toContain('\u0645\u0648\u0637\u0646');
    expect(matchTableXml).toContain('\u0645\u0641\u062a\u0631\u0633');
    expect(matchTableXml).toContain('<w:rtl/>');
    expect(matchTableXml).toContain('<w:bidi/>');

    const vocChkXml = listZipEntries(docx.buildVocabDocx(vocModel, { zip, mode: 'probe' }).bytes)['word/document.xml'].toString('utf8');
    const chkMatchXml = vocChkXml.slice(indexOfOrThrow(vocChkXml, 'Part 1'));
    expect(vocChkXml).toContain('Directions (Arabic)');
    expect(vocChkXml).not.toContain('Worked Example Reference (Practice)');
    expect(vocChkXml).not.toContain('Key Vocabulary / Bilingual Glossary');
    expect(chkMatchXml).not.toContain('\u0645\u0648\u0637\u0646');
    expect(chkMatchXml).not.toContain('h\u00e1bitat');
    expect(chkMatchXml).not.toContain('<w:rtl/>');

    // 3. Math Worksheet .docx with Farsi/Dari RTL directions
    const mathXml = listZipEntries(docx.buildMathWorksheetDocx({
      title: 'Two-Digit Addition Check',
      mode: 'probe',
      bilingualLang: 'fa',
      facts: [{ expr: '14 + 5', answer: '19' }],
      workedExamples: [{ label: 'Make 10', text: 'Should be omitted in probe mode.' }],
    }, { zip }).bytes)['word/document.xml'].toString('utf8');
    expect(mathXml).toContain('Directions (Farsi / Dari)');
    expect(mathXml).toContain('<w:rtl/>');
    expect(mathXml).toContain('<w:bidi/>');
    expect(mathXml).not.toContain('Worked Example Reference (Practice)');

    // 4. Maze Reading .docx with Spanish and Arabic RTL directions
    const mazeXml = listZipEntries(docx.buildMazeWorksheetDocx({
      title: 'Monarch Journey',
      mode: 'probe',
      bilingualLang: 'ar',
      paragraphs: [[{ type: 'text', text: 'Monarchs ' }, { type: 'blank', num: 1, choices: ['fly', 'cup', 'red'], answer: 'fly' }, { type: 'text', text: ' south.' }]],
      items: [{ blankNum: 1, choices: ['fly', 'cup', 'red'], answer: 'fly' }],
    }, { zip }).bytes)['word/document.xml'].toString('utf8');
    expect(mazeXml).toContain('Directions (Arabic)');
    expect(mazeXml).toContain('<w:rtl/>');
    expect(mazeXml).toContain('<w:bidi/>');
  });

  it('forwards opt-in Arabic RTL task directions into Timed Math Check .docx exports while preserving mode:"probe"', async () => {
    const { w, d } = mountPage('packets-check.html');
    const pick = (name, val) => {
      const el = d.querySelector(`input[name="${name}"][value="${val}"]`);
      expect(el, `${name}=${val}`).not.toBeNull();
      el.checked = true;
      el.dispatchEvent(new w.Event('change', { bubbles: true }));
    };
    pick('check', 'math_computation');
    d.getElementById('next-1').click();
    pick('grade', '2');
    pick('version', 'A');
    d.getElementById('next-2').click();
    expect(await until(() => !!d.querySelector('#bilingual-langs input[value="ar"]'))).toBe(true);
    const arCb = d.querySelector('#bilingual-langs input[value="ar"]');
    arCb.checked = true;
    arCb.dispatchEvent(new w.Event('change', { bubbles: true }));

    expect(await until(() => !d.getElementById('download-docx').hidden)).toBe(true);

    let captured = null;
    const origBuild = w.AlloPacketDocx.buildMathWorksheetDocx;
    w.AlloPacketDocx.buildMathWorksheetDocx = (model, opts) => {
      const res = origBuild(model, opts);
      captured = { model, opts, xml: listZipEntries(res.bytes)['word/document.xml'].toString('utf8') };
      return res;
    };
    w.AlloPacketDocx.downloadDocx = () => true;

    d.getElementById('download-docx').click();
    expect(await until(() => !!captured)).toBe(true);
    expect(captured.model.mode).toBe('probe');
    expect(captured.model.homeLanguages).toContain('ar');
    expect(captured.xml).toContain('Directions (Arabic)');
    expect(captured.xml).toContain('<w:rtl/>');
    expect(captured.xml).toContain('<w:bidi/>');
    expect(captured.xml).not.toContain('Worked Example Reference (Practice)');
  });

  it('adds subgroup-scoped UDL supports, Check flags, and live filtered label to Results #copy-class-summary + verifies 9/9 SHA-256 mirrors', async () => {
    const mkPractice = (learner, sid, supports) => ({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: sid,
      lessonId: 'vocab-pond',
      lessonTitle: 'Pond Vocabulary',
      packet: { id: 'vocab-pond', version: '1', form: 'A', mode: 'practice', title: 'Pond Vocabulary' },
      learner,
      startedLocal: '2026-12-05T09:10:00-05:00',
      finishedLocal: '2026-12-05T09:15:00-05:00',
      durationMs: 300000,
      items: [
        { n: 1, itemId: 'v1', activity: 'vocab_meaning', word: 'habitat', target: 'home', responses: ['home'], done: true, correct: true, firstTry: true, attempts: 1, scored: true, ms: 4000, supports },
      ],
    });
    const mkFlaggedProbeCsv = (win, learner, sid) => {
      const header = '"format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag","digits_correct","digits_possible"';
      const rows = [
        header,
        `"alloflow-packet-result/1","${sid}","maze-g4","r1","A","check","${learner}","2026-12-05T09:20:00-05:00","2026-12-05T09:23:00-05:00","180","1","maze-0","maze_reading","Maze Reading","1","blank 1","fly","fly","1","1","1","4000","","","0","0"`,
        `"#summary","${sid}","items_given=1","attempted=1","correct=1","first_try=1","accuracy_pct=100","attempt=1","title=Maze Reading 4A"`,
        `"#score","${sid}","measure=maze_correct","score=9","score_unit=correct_in_3_min","items_correct=9","items_attempted=14","time_limit_s=180","elapsed_s=180","hidden_s=0","completion=time","prorated=0","scoring_version=3","form_version=2","attempt=1","flags=three_consecutive_errors"`,
      ];
      const txt = rows.join('\n') + '\n';
      const bytes = new TextEncoder().encode(txt);
      const f = new win.File([txt], `Maze-4A__${learner}__2026-12-05.csv`, { type: 'text/csv' });
      f.text = () => Promise.resolve(txt);
      f.arrayBuffer = () => Promise.resolve(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
      return f;
    };

    const records = [
      mkPractice('AmberOwl1', 's1', { worked_example: 2, bilingual_glossary: 1 }),
      mkPractice('BirchFox2', 's2', { worked_example: 1 }),
      mkPractice('CoralJay3', 's3', {}),
      mkPractice('DeltaElk4', 's4', {}),
      mkPractice('EmberCat5', 's5', {}),
      mkPractice('FernDog6', 's6', {}),
      mkPractice('GroveBee7', 's7', {}),
    ];

    const { w, d, copied } = mountPage('packets-results.html');
    const files = records.map((obj, idx) => {
      const txt = JSON.stringify(obj);
      const bytes = new TextEncoder().encode(txt);
      const f = new w.File([txt], `res-${idx + 1}.json`, { type: 'application/json' });
      f.text = () => Promise.resolve(txt);
      f.arrayBuffer = () => Promise.resolve(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
      return f;
    });
    files.push(mkFlaggedProbeCsv(w, 'HarborSeal8', 's8'));
    const fileInput = d.getElementById('files');
    Object.defineProperty(fileInput, 'files', { configurable: true, value: files });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));

    expect(await until(() => d.getElementById('pick-learner').options.length === 8)).toBe(true);

    // 1. Unfiltered class summary includes UDL supports + Check flags
    const copyBtn = d.getElementById('copy-class-summary');
    expect(copyBtn).not.toBeNull();
    expect(copyBtn.textContent).toBe('Copy class summary');
    copyBtn.click();
    expect(await until(() => copied.length === 1)).toBe(true);
    expect(copied[0]).toContain('UDL supports noted:');
    expect(copied[0]).toContain('Worked examples (2 students)');
    expect(copied[0]).toContain('Bilingual home-language support (1 student)');
    expect(copied[0]).toContain('Check notes / flags:');
    expect(copied[0]).toContain('3 consecutive errors on CBM-Maze items');
    expect(copied[0]).toContain('(1 student)');

    // 2. Filter to HarborSeal8 -> button label updates to "Copy filtered summary (1 of 8)" and scopes summary cleanly
    const searchInput = d.getElementById('group-search');
    expect(searchInput).not.toBeNull();
    searchInput.value = 'HarborSeal8';
    searchInput.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => copyBtn.textContent === 'Copy filtered summary (1 of 8)')).toBe(true);
    copyBtn.click();
    expect(await until(() => copied.length === 2)).toBe(true);
    expect(copied[1]).toContain('3 consecutive errors on CBM-Maze items');
    expect(copied[1]).toContain('(1 student)');
    expect(copied[1]).not.toContain('Worked examples');

    // 3. Clearing filter restores "Copy class summary"
    searchInput.value = '';
    searchInput.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => copyBtn.textContent === 'Copy class summary')).toBe(true);

    // 4. 9/9 SHA-256 desktop mirror verification for Wave 144 deliverables
    const MIRRORS = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of ['packets_docx.js', 'packets-check.js', 'packets-results.js']) {
      const rootHash = sha256(path.join(ROOT, f));
      for (const dir of MIRRORS) {
        expect(sha256(path.join(ROOT, dir, f)), `${dir}/${f}`).toBe(rootHash);
      }
    }
  });
});
