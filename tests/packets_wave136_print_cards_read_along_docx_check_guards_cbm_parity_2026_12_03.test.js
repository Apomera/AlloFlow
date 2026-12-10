// Wave 136: Read-Along Print & Export Parity (HTML, Live Preview, .docx),
// Timed Check & Literacy CBM Check-Integrity Copy Parity, and Platform-Wide
// Specialized .docx Builder Check-Mode Defense-in-Depth (12/12 builders).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const sha256 = (f) => createHash('sha256').update(readFileSync(path.join(ROOT, f))).digest('hex');

function mountPage(htmlFile, extra = {}) {
  const html = read(htmlFile);
  const dom = new JSDOM(html, {
    url: `https://alloflow.example/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const copied = [];
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: (txt) => {
        copied.push(String(txt));
        return Promise.resolve();
      },
    },
  });
  if (!w.URL.createObjectURL) w.URL.createObjectURL = () => 'blob:mock';
  if (!w.URL.revokeObjectURL) w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  const ctx = dom.getInternalVMContext();
  for (const f of extra.preload || []) {
    vm.runInContext(read(f), ctx, { filename: f });
  }
  const scripts = [...w.document.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
  for (const src of scripts) {
    if (!src || /^https?:/i.test(src)) continue;
    const clean = src.split('?')[0];
    if ((extra.preload || []).includes(clean)) continue;
    vm.runInContext(read(clean), ctx, { filename: clean });
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, w, d: w.document, copied };
}

function readZipEntryUtf8(zipBytes, entryName) {
  const buf = Buffer.from(zipBytes);
  const nameBytes = Buffer.from(entryName, 'utf8');
  for (let i = 0; i < buf.length - 30; i++) {
    if (buf[i] === 0x50 && buf[i + 1] === 0x4b && buf[i + 2] === 0x03 && buf[i + 3] === 0x04) {
      const comp = buf.readUInt16LE(i + 8);
      const compSize = buf.readUInt32LE(i + 18);
      const nameLen = buf.readUInt16LE(i + 26);
      const extraLen = buf.readUInt16LE(i + 28);
      const nameStart = i + 30;
      if (nameLen === nameBytes.length && buf.subarray(nameStart, nameStart + nameLen).equals(nameBytes)) {
        const dataStart = nameStart + nameLen + extraLen;
        if (comp !== 0) throw new Error('Expected stored entry for ' + entryName);
        return buf.subarray(dataStart, dataStart + compSize).toString('utf8');
      }
    }
  }
  return null;
}

describe('Wave 136: Read-Along Print-Cards Parity, Check/CBM Copy Parity & 12-Builder .docx Check Guards', () => {
  const arTerm = '\u0627\u0644\u062f\u0644\u064a\u0644';
  const gloss = {
    evidence: { es: 'evidencia', ar: arTerm },
    habitat: { es: 'h\u00e1bitat', ar: '\u0627\u0644\u0645\u0648\u0637\u0646' },
  };
  const customEx = [
    { label: 'Model Strategy', text: 'Parallel example: Identify the key detail first, then verify against the prompt.' },
  ];

  it('brings Read-Along Print & Export HTML, Live DOM Preview, and .docx to full Practice RTL glossary + worked-example parity and Check-mode omission (plus WS/Vocab live preview)', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://alloflow.example/packets-read-along.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    w.scrollTo = () => {};
    const ctx = dom.getInternalVMContext();
    for (const f of ['packets_zip.js', 'packets_docx.js', 'packets-print-cards.js']) {
      vm.runInContext(read(f), ctx, { filename: f });
    }
    const PC = w.AlloPacketPrintCards;
    const DOCX = w.AlloPacketDocx;
    const ZIP = w.AlloPacketZip;

    const baseRa = {
      title: 'Pond Habitat Reading',
      sentences: [
        { text: 'Frogs live in a pond habitat with clean water.' },
        { text: 'Look for evidence of plant growth near the shore.' },
      ],
      customSupports: [{ line: 0, quote: 'habitat', text: 'The natural home of an animal or plant.' }],
      questions: [{ prompt: 'Where do frogs live?', kind: 'open' }],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: gloss,
    };

    // 1. Practice mode: HTML + Live DOM Preview + .docx
    const pracModel = PC.buildReadAlongWorksheetModel(baseRa, { mode: 'practice' });
    expect(pracModel.mode).toBe('practice');
    expect(pracModel.homeLanguages).toEqual(['es', 'ar']);
    expect(pracModel.bilingualGlossary).toBeTruthy();
    expect(pracModel.workedExamples.length).toBeGreaterThan(0);

    const pracHtml = PC.buildReadAlongWorksheetHtml(pracModel);
    expect(pracHtml).toContain('data-bilingual-glossary="1"');
    expect(pracHtml).toContain('dir="rtl"');
    expect(pracHtml).toContain(arTerm);
    expect(pracHtml).toContain('data-paper-examples="1"');
    expect(pracHtml).toContain('Worked Example Reference (Practice)');

    PC.openReadAlongWorksheet(Object.assign({}, baseRa, { mode: 'practice' }));
    const raView = PC.readAlongWorksheetView();
    const raGlossaryDom = raView.querySelector('[data-bilingual-glossary="1"]');
    const raExamplesDom = raView.querySelector('[data-paper-examples="1"]');
    expect(raGlossaryDom).not.toBeNull();
    expect(raGlossaryDom.querySelector('[dir="rtl"]')).not.toBeNull();
    expect(raGlossaryDom.textContent).toContain(arTerm);
    expect(raExamplesDom).not.toBeNull();
    expect(raExamplesDom.textContent).toContain('Worked Example Reference (Practice)');

    const pracDocxModel = PC.buildReadAlongDocxModel(pracModel);
    expect(pracDocxModel.homeLanguages).toEqual(['es', 'ar']);
    expect(pracDocxModel.bilingualGlossary).toBeTruthy();
    expect(pracDocxModel.workedExamples.length).toBeGreaterThan(0);
    const pracDocx = DOCX.buildReadAlongDocx(pracDocxModel, { zip: ZIP });
    const pracXml = readZipEntryUtf8(pracDocx.bytes, 'word/document.xml');
    expect(pracXml).toContain('<w:rtl/>');
    expect(pracXml).toContain(arTerm);
    expect((pracXml.match(/Worked Example Reference \(Practice\)/g) || []).length).toBe(1);

    // 2. Check mode ('probe' & 'check'): strictly omitted across HTML, Live DOM Preview, and .docx
    for (const checkMode of ['probe', 'check']) {
      const chkModel = PC.buildReadAlongWorksheetModel(Object.assign({}, baseRa, { mode: checkMode }));
      expect(chkModel.mode).toBe('probe');
      expect(chkModel.bilingualGlossary).toBeNull();
      expect(chkModel.workedExamples).toEqual([]);

      const chkHtml = PC.buildReadAlongWorksheetHtml(chkModel);
      expect(chkHtml).not.toContain('data-bilingual-glossary="1"');
      expect(chkHtml).not.toContain(arTerm);
      expect(chkHtml).not.toContain('Worked Example Reference (Practice)');

      PC.openReadAlongWorksheet(Object.assign({}, baseRa, { mode: checkMode }));
      const chkView = PC.readAlongWorksheetView();
      expect(chkView.querySelector('[data-bilingual-glossary="1"]')).toBeNull();
      expect(chkView.querySelector('[data-paper-examples="1"]')).toBeNull();

      const chkDocxModel = PC.buildReadAlongDocxModel(chkModel);
      const chkDocx = DOCX.buildReadAlongDocx(chkDocxModel, { zip: ZIP });
      const chkXml = readZipEntryUtf8(chkDocx.bytes, 'word/document.xml');
      expect(chkXml).not.toContain(arTerm);
      expect(chkXml).not.toContain('Worked Example Reference (Practice)');
    }

    // 3. Live DOM preview parity on Vocabulary & Word Sounds sheets
    PC.openVocabWorksheet({
      title: 'Science Vocabulary',
      entries: [
        { word: 'habitat', meaning: 'natural home of a living thing' },
        { word: 'evidence', meaning: 'facts that support a claim' },
      ],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: gloss,
      mode: 'practice',
    });
    const vocView = PC.vocabWorksheetView();
    expect(vocView.querySelector('[data-bilingual-glossary="1"]')).not.toBeNull();
    expect(vocView.querySelector('[data-bilingual-glossary="1"]').textContent).toContain(arTerm);
    expect(vocView.querySelector('[data-paper-examples="1"]')).not.toBeNull();
  });

  it('adds Check integrity copy lines to Timed Math Check and Literacy CBM examiner script, and tags untimed Math Check .docx exports with mode:"probe"', async () => {
    // 1. Timed Math Check: summary copy includes Check integrity + untimed .docx passes mode:'probe'
    const { w: cw, d: cd, copied: chkCopied } = mountPage('packets-check.html', {
      preload: ['packets_zip.js', 'packets_docx.js'],
    });
    const pick = (name, val) => {
      const r = cd.querySelector(`input[name="${name}"][value="${val}"]`);
      expect(r, `${name}=${val}`).toBeTruthy();
      r.checked = true;
      r.dispatchEvent(new cw.Event('change', { bubbles: true }));
    };
    pick('check', 'math_computation');
    cd.getElementById('next-1').click();
    pick('grade', '2');
    pick('version', 'A');
    const untimedBox = cd.getElementById('f-untimed');
    if (untimedBox) {
      untimedBox.checked = true;
      untimedBox.dispatchEvent(new cw.Event('change', { bubbles: true }));
    }
    cd.getElementById('next-2').click();
    await new Promise((r) => setTimeout(r, 120));

    const copyBtn = cd.getElementById('chk-copy-summary');
    expect(copyBtn).not.toBeNull();
    copyBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(chkCopied.length).toBeGreaterThan(0);
    expect(chkCopied[chkCopied.length - 1]).toContain('Check integrity: hints, worked examples, and bilingual glossary omitted during Check mode.');

    // Verify untimed Math Check .docx explicitly passes mode:'probe'
    const capturedModels = [];
    const origMathDocx = cw.AlloPacketDocx.buildMathWorksheetDocx;
    cw.AlloPacketDocx.buildMathWorksheetDocx = (model, opts) => {
      capturedModels.push({ model, opts });
      return origMathDocx(model, opts);
    };
    cw.AlloPacketDocx.downloadDocx = () => true;
    const dlDocxBtn = cd.getElementById('download-docx');
    expect(dlDocxBtn).not.toBeNull();
    dlDocxBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(capturedModels.length).toBeGreaterThan(0);
    expect(capturedModels[0].model.mode).toBe('probe');
    expect(capturedModels[0].model.timeLimitSeconds).toBe(0);

    // 2. Literacy CBM Examiner script copy includes Check integrity line
    const { d: ld, copied: litCopied } = mountPage('packets-literacy-cbm.html');
    const copyScriptBtn = ld.getElementById('lit-cbm-copy-script');
    expect(copyScriptBtn).not.toBeNull();
    copyScriptBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(litCopied.length).toBeGreaterThan(0);
    expect(litCopied[litCopied.length - 1]).toContain('Check integrity: hints, worked examples, and bilingual glossary omitted during timed CBM screening.');
  });

  it('enforces Practice single-render + RTL glossary and zero Check-mode leakage across all 12 specialized .docx builders and verifies 12/12 SHA-256 desktop mirrors', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://alloflow.example/',
      runScripts: 'outside-only',
    });
    const ctx = dom.getInternalVMContext();
    vm.runInContext(read('packets_zip.js'), ctx, { filename: 'packets_zip.js' });
    vm.runInContext(read('packets_docx.js'), ctx, { filename: 'packets_docx.js' });
    const DOCX = dom.window.AlloPacketDocx;
    const ZIP = dom.window.AlloPacketZip;

    const cases = [
      {
        name: 'buildWordSoundsDocx',
        fn: 'buildWordSoundsDocx',
        model: () => ({
          title: 'Word Sounds',
          sections: [{ activity: 'read_aloud', label: 'Read Words', directions: 'Read each word.', items: [{ word: 'cat' }] }],
        }),
      },
      {
        name: 'buildVocabDocx',
        fn: 'buildVocabDocx',
        model: () => ({
          title: 'Vocab',
          entries: [{ word: 'habitat', meaning: 'natural home' }],
          matchWords: [{ num: 1, word: 'habitat', answerLetter: 'A', meaning: 'natural home' }],
          matchDefs: [{ letter: 'A', meaning: 'natural home' }],
        }),
      },
      {
        name: 'buildReadAlongDocx',
        fn: 'buildReadAlongDocx',
        model: () => ({
          title: 'Read Along',
          paragraphs: [{ text: 'Frogs live in ponds.' }],
        }),
      },
      {
        name: 'buildMathWorksheetDocx',
        fn: 'buildMathWorksheetDocx',
        model: () => ({
          title: 'Math Practice',
          timeLimitSeconds: 0,
          facts: [{ a: 3, b: 4, op: '+', answer: 7 }],
        }),
      },
      {
        name: 'buildMazeWorksheetDocx',
        fn: 'buildMazeWorksheetDocx',
        model: () => ({
          title: 'Maze Passage',
          passageTitle: 'Pond Life',
          paragraphs: ['Frogs live in [ponds|shoes|cars] near grass.'],
        }),
      },
      {
        name: 'buildChoiceWorksheetDocx',
        fn: 'buildChoiceWorksheetDocx',
        passExInOpts: true,
        model: () => ({
          title: 'Concept Sort',
          activity: 'concept_sort',
          categories: [{ id: 'a', label: 'Living' }, { id: 'b', label: 'Nonliving' }],
          cards: [{ text: 'Frog', category: 'a' }, { text: 'Rock', category: 'b' }],
        }),
      },
      {
        name: 'buildGeneralHandoutDocx',
        fn: 'buildGeneralHandoutDocx',
        model: () => ({
          title: 'General Handout',
          sections: [{ heading: 'Part 1', type: 'bullets', items: ['Sample item'] }],
        }),
      },
      {
        name: 'buildSymbolRunnerDocx',
        fn: 'buildSymbolRunnerDocx',
        model: () => ({
          title: 'Symbol Runner',
          includeGrid: true,
          symbols: ['A', 'B', 'C', 'D', 'E'],
          gridRows: [['A', 'B', 'C', 'D', 'E']],
        }),
      },
      {
        name: 'buildPlaylistPassportDocx',
        fn: 'buildPlaylistPassportDocx',
        model: () => ({
          title: 'Unit Playlist',
          stages: [{ title: 'Stage 1', kind: 'math_practice', mode: 'practice', itemCount: 5 }],
        }),
      },
      {
        name: 'buildVocabFrayerDocx',
        fn: 'buildVocabFrayerDocx',
        model: () => ({
          title: 'Frayer Model',
          entries: [{ word: 'habitat', meaning: 'natural home' }],
        }),
      },
      {
        name: 'buildCornellNotesDocx',
        fn: 'buildCornellNotesDocx',
        model: () => ({
          title: 'Cornell Notes',
          cues: ['What is a habitat?'],
        }),
      },
      {
        name: 'buildCerLabReportDocx',
        fn: 'buildCerLabReportDocx',
        model: () => ({
          title: 'CER Lab Report',
          question: 'How does light affect plant growth?',
        }),
      },
    ];

    for (const c of cases) {
      // Practice: RTL glossary + single Worked Example Reference (Practice)
      const pracModel = Object.assign(c.model(), {
        mode: 'practice',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: gloss,
        workedExamples: c.passExInOpts ? undefined : customEx,
      });
      const pracOpts = Object.assign({ zip: ZIP }, c.passExInOpts ? { workedExamples: customEx } : {});
      const pracOut = DOCX[c.fn](pracModel, pracOpts);
      const pracXml = readZipEntryUtf8(pracOut.bytes, 'word/document.xml');
      expect((pracXml.match(/Worked Example Reference \(Practice\)/g) || []).length, `${c.name} practice single example`).toBe(1);
      expect(pracXml, `${c.name} practice RTL`).toContain('<w:rtl/>');
      expect(pracXml, `${c.name} practice Arabic term`).toContain(arTerm);

      // Check variants: model.mode='probe', model.mode='check', model.packetMode='probe', opts.helpPlan.mode='check'
      const checkVariants = [
        { mPatch: { mode: 'probe' }, oPatch: {} },
        { mPatch: { mode: 'check' }, oPatch: {} },
        { mPatch: { packetMode: 'probe' }, oPatch: {} },
        { mPatch: {}, oPatch: { helpPlan: { mode: 'check' } } },
      ];
      for (const v of checkVariants) {
        const chkModel = Object.assign(c.model(), {
          homeLanguages: ['es', 'ar'],
          bilingualGlossary: gloss,
          workedExamples: customEx,
        }, v.mPatch);
        const chkOpts = Object.assign({ zip: ZIP, bilingualGlossary: gloss, workedExamples: customEx }, v.oPatch);
        const chkOut = DOCX[c.fn](chkModel, chkOpts);
        const chkXml = readZipEntryUtf8(chkOut.bytes, 'word/document.xml');
        expect((chkXml.match(/Worked Example Reference \(Practice\)/g) || []).length, `${c.name} check zero examples`).toBe(0);
        expect(chkXml, `${c.name} check zero Arabic term`).not.toContain(arTerm);
      }
    }

    // 12/12 SHA-256 desktop mirror verification for Wave 136 deliverables
    const MIRRORS = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of ['packets-print-cards.js', 'packets-check.js', 'packets-literacy-cbm.js', 'packets_docx.js']) {
      const rootHash = sha256(f);
      for (const dir of MIRRORS) {
        expect(sha256(path.join(dir, f)), `${dir}/${f}`).toBe(rootHash);
      }
    }
  });
});
