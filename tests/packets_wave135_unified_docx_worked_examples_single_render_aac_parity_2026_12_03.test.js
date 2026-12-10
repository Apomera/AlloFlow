// @vitest-environment jsdom
// Wave 135 (2026-12-03):
// - Unified native workedExamples routing in Life Skills, Manipulatives, and STEM Labs .docx payloads
// - Defensive single-render & Check-mode guard in buildGeneralHandoutDocx()
// - AAC Word .docx How to Use / Model Example + RTL glossary parity & SHA-256 mirror coherence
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
  w.URL.createObjectURL = () => 'blob:w135';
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

describe('Wave 135: Unified Native .docx Worked Examples, Single-Render Guard, & AAC .docx Parity', () => {
  it('routes Practice workedExamples natively (rendered exactly once with RTL glossary) and strips in Check mode across Life Skills, Manipulatives, STEM Labs, and Choice', () => {
    const arTerm = '\u0643\u0633\u0631';
    const gloss = { Concept: { es: 'Concepto', ar: arTerm } };

    const makers = [
      {
        name: 'Life Skills',
        file: 'packets-life-skills.html',
        build: (w, mode) => {
          const st = w.AlloPacketLifeSkills.STARTER_SETS[0];
          const cfg = { activity: st.activity, title: st.title, mode, items: st.items, homeLanguages: ['es', 'ar'], bilingualGlossary: gloss };
          return {
            payload: w.AlloLifeSkillsPrint.buildDocxPayload(cfg),
            opts: w.AlloLifeSkillsPrint.buildDocxOptions(cfg),
          };
        },
      },
      {
        name: 'Manipulatives',
        file: 'packets-manipulatives.html',
        build: (w, mode) => {
          const st = w.AlloPacketManipulatives.STARTER_SETS[0];
          const cfg = { activity: st.activity, title: st.title, mode, items: st.items, homeLanguages: ['es', 'ar'], bilingualGlossary: gloss };
          return {
            payload: w.AlloManipulativesPrint.buildDocxPayload(cfg),
            opts: w.AlloManipulativesPrint.buildDocxOptions(cfg),
          };
        },
      },
      {
        name: 'STEM Labs',
        file: 'packets-stem-lab.html',
        build: (w, mode) => {
          const st = w.AlloPacketStemLab.starters()[0];
          const cfg = { activity: st.activity, title: st.title, mode, items: st.items, homeLanguages: ['es', 'ar'], bilingualGlossary: gloss };
          return {
            payload: w.AlloStemLabPrint.buildDocxPayload(cfg),
            opts: w.AlloStemLabPrint.buildDocxOptions(cfg),
          };
        },
      },
      {
        name: 'Choice Boards',
        file: 'packets-choice.html',
        docxFn: 'buildChoiceWorksheetDocx',
        build: (w, mode) => {
          const tpl = w.AlloPacketChoice.templateById('sci_states_matter_sort');
          const cfg = { activity: 'concept_sort', title: tpl.title, mode, items: [tpl.item], homeLanguages: ['es', 'ar'], bilingualGlossary: gloss };
          return {
            payload: w.AlloChoicePrint.buildDocxPayload(cfg),
            opts: w.AlloChoicePrint.buildDocxOptions(cfg),
          };
        },
      },
    ];

    makers.forEach((m) => {
      const { w } = mountPage(m.file, { preload: ['packets_zip.js', 'packets_docx.js'] });
      const docxMethod = m.docxFn || 'buildGeneralHandoutDocx';

      // 1. Practice mode: native workedExamples, zero manual duplicate section, rendered ONCE in XML + RTL glossary
      const prac = m.build(w, 'practice');
      expect(Array.isArray(prac.payload.workedExamples) && prac.payload.workedExamples.length > 0, `${m.name} practice workedExamples`).toBe(true);
      if (Array.isArray(prac.payload.sections)) {
        expect(prac.payload.sections.some((s) => /Worked Example Reference/i.test(String(s.heading || ''))), `${m.name} no manual section`).toBe(false);
      }
      const pracDocx = w.AlloPacketDocx[docxMethod](prac.payload, Object.assign({}, prac.opts, { zip: w.AlloPacketZip }));
      const pracXml = readZipEntryUtf8(pracDocx.bytes, 'word/document.xml');
      expect((pracXml.match(/Worked Example Reference \(Practice\)/g) || []).length, `${m.name} single worked example box`).toBe(1);
      expect(pracXml, `${m.name} RTL glossary`).toContain('<w:rtl/>');
      expect(pracXml, `${m.name} Arabic term`).toContain(arTerm);

      // 2. Check mode ('probe'): zero workedExamples, zero glossary in payload AND XML
      const chk = m.build(w, 'probe');
      expect(chk.payload.workedExamples, `${m.name} check workedExamples`).toBeUndefined();
      expect(chk.payload.bilingualGlossary, `${m.name} check glossary`).toBeUndefined();
      const chkDocx = w.AlloPacketDocx[docxMethod](chk.payload, Object.assign({}, chk.opts, { zip: w.AlloPacketZip }));
      const chkXml = readZipEntryUtf8(chkDocx.bytes, 'word/document.xml');
      expect((chkXml.match(/Worked Example Reference \(Practice\)/g) || []).length, `${m.name} check zero examples`).toBe(0);
      expect(chkXml, `${m.name} check zero Arabic glossary`).not.toContain(arTerm);
    });
  });

  it('enforces defensive single-render & Check-mode stripping inside buildGeneralHandoutDocx() and verifies AAC .docx parity + SHA-256 mirrors', () => {
    // 1. Defensive buildGeneralHandoutDocx() guard even when a caller supplies BOTH workedExamples and a manual section
    const { w: aacW, d: aacD } = mountPage('packets-aac.html', { preload: ['packets_zip.js', 'packets_docx.js'] });
    const dupModel = {
      title: 'Direct Caller Guard Test',
      mode: 'practice',
      workedExamples: [{ label: 'Model', text: 'Parallel step-by-step sample.' }],
      sections: [
        { heading: 'Worked Example Reference (Practice)', type: 'boxes', items: [{ title: 'Legacy', detail: 'Duplicate box text.' }] },
        { heading: 'Questions', type: 'questions', items: [{ prompt: 'Solve 1 + 1.' }] },
      ],
    };
    const pXml = readZipEntryUtf8(aacW.AlloPacketDocx.buildGeneralHandoutDocx(dupModel, { zip: aacW.AlloPacketZip }).bytes, 'word/document.xml');
    expect((pXml.match(/Worked Example Reference \(Practice\)/g) || []).length).toBe(1);
    expect(pXml).toContain('Parallel step-by-step sample.');
    expect(pXml).not.toContain('Duplicate box text.');

    const cXml = readZipEntryUtf8(
      aacW.AlloPacketDocx.buildGeneralHandoutDocx(Object.assign({}, dupModel, { mode: 'probe' }), { zip: aacW.AlloPacketZip }).bytes,
      'word/document.xml'
    );
    expect(cXml).not.toContain('Worked Example Reference (Practice)');
    expect(cXml).not.toContain('Duplicate box text.');

    // 2. AAC Word .docx parity: How to Use / Model Example + ES/AR RTL glossary
    for (const cb of aacD.querySelectorAll('#bilingual-langs input[type="checkbox"]')) {
      if (cb.value === 'es' || cb.value === 'ar') {
        cb.checked = true;
        cb.dispatchEvent(new aacW.Event('change', { bubbles: true }));
      }
    }
    const gEl = aacD.getElementById('f-glossary');
    if (gEl) {
      gEl.value = 'Help | es:Ayuda | ar:\u0645\u0633\u0627\u0639\u062f\u0629';
      gEl.dispatchEvent(new aacW.Event('input', { bubbles: true }));
    }
    const aacModel = aacW.AlloPacketAacMaker.buildAacDocxModel();
    expect(aacModel && Array.isArray(aacModel.modelExamples) && aacModel.modelExamples.length).toBe(2);
    const aacDocx = aacW.AlloPacketDocx.buildAacBoardDocx(aacModel, { zip: aacW.AlloPacketZip });
    const aacXml = readZipEntryUtf8(aacDocx.bytes, 'word/document.xml');
    expect((aacXml.match(/How to Use \/ Model Example/g) || []).length).toBe(1);
    expect(aacXml).toContain('Model a Core + Fringe Phrase');
    expect(aacXml).toContain('Partner-Assisted Scanning Tip');
    expect(aacXml).toContain('<w:rtl/>');
    expect(aacXml).toContain('\u0645\u0633\u0627\u0639\u062f\u0629');

    // 3. SHA-256 mirror coherence across all 3 desktop targets for Wave 135 deliverables
    const targets = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    ['packets-life-skills.js', 'packets-manipulatives.js', 'packets-stem-lab.js', 'packets_docx.js'].forEach((f) => {
      const rootHash = sha256(path.join(ROOT, f));
      targets.forEach((dir) => {
        expect(sha256(path.join(ROOT, dir, f)), `${dir}/${f}`).toBe(rootHash);
      });
    });
  });
});
