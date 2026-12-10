// Wave 137: Bilingual RTL 2-Sided Study Flashcards, Editable Word Cards .docx
// Practice RTL Sub-Labels & Check-Mode Stripping, and Vocabulary Copy Summary
// Check-Integrity / Practice Scaffolds Parity.
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const sha256 = (f) => createHash('sha256').update(readFileSync(path.join(ROOT, f))).digest('hex');
const openWindows = [];

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function until(pred, ms = 5000, label = 'condition') {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    (function tick() {
      if (pred()) return resolve(true);
      if (Date.now() - start > ms) return reject(new Error('timeout waiting for ' + label));
      setTimeout(tick, 15);
    })();
  });
}

function localFetch(url) {
  const rel = String(url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\.?\//, '').split('?')[0].split('#')[0];
  const full = path.join(ROOT, rel);
  if (rel && existsSync(full) && statSync(full).isFile()) {
    const buf = readFileSync(full);
    const txt = buf.toString('utf8');
    return Promise.resolve({
      ok: true,
      status: 200,
      headers: { get: () => null },
      text: () => Promise.resolve(txt),
      json: () => Promise.resolve(JSON.parse(txt)),
      arrayBuffer: () => Promise.resolve(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)),
    });
  }
  return Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, text: () => Promise.resolve(''), json: () => Promise.resolve({}) });
}

function mountPage(htmlFile, opts = {}) {
  const html = read(htmlFile);
  const dom = new JSDOM(html, {
    url: `https://alloflow.example/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  openWindows.push(w);
  const copied = [];
  w.URL.createObjectURL = () => 'blob:w137-mock';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = opts.useLocalFetch ? localFetch : () => Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, text: () => Promise.resolve(''), json: () => Promise.resolve({}) });
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;
  if (!w.TextDecoder) w.TextDecoder = TextDecoder;
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: (txt) => {
        copied.push(String(txt));
        return Promise.resolve();
      },
    },
  });
  const ctx = dom.getInternalVMContext();
  for (const f of opts.preload || []) {
    vm.runInContext(read(f), ctx, { filename: f });
  }
  const scripts = [...w.document.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
  for (const src of scripts) {
    if (!src || /^https?:/i.test(src)) continue;
    const clean = src.split('?')[0];
    if ((opts.preload || []).includes(clean)) continue;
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

describe('Wave 137: Bilingual RTL Study Flashcards, Word Cards .docx Sub-Labels & Vocab Copy Summary Parity', () => {
  const arHabitat = '\u0627\u0644\u0645\u0648\u0637\u0646';
  const arPredator = '\u0627\u0644\u0645\u0641\u062a\u0631\u0633';
  const gloss = {
    habitat: { es: 'h\u00e1bitat', ar: arHabitat },
    Predator: { es: 'depredador', ar: arPredator },
  };

  it('renders Practice-mode bilingual RTL translations on 2-Sided Study Flashcard backs (clean fronts, monochrome CSS) and strictly omits them in Check mode', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://alloflow.example/packets-vocab.html',
      runScripts: 'outside-only',
    });
    openWindows.push(dom.window);
    vm.runInContext(read('packets-print-cards.js'), dom.getInternalVMContext(), { filename: 'packets-print-cards.js' });
    const PC = dom.window.AlloPacketPrintCards;

    const baseVocab = {
      title: 'Ecosystem Flashcards',
      entries: [
        { word: 'habitat', meaning: 'natural home of a living thing', example: 'A pond is a frog habitat.' },
        { word: 'predator', meaning: 'an animal that hunts other animals', example: 'A hawk is a predator.' },
        { word: 'shelter', meaning: 'a safe place to stay', example: 'Trees give birds shelter.' },
      ],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: gloss,
    };

    // 1. Practice mode
    const pracHtml = PC.buildVocabDuplexFlashcardsHtml(baseVocab, { mode: 'practice', homeLanguages: ['es', 'ar'], bilingualGlossary: gloss });
    const pracDoc = new JSDOM(pracHtml).window.document;
    const fronts = [...pracDoc.querySelectorAll('.fc-card-front')];
    const backs = [...pracDoc.querySelectorAll('.fc-card-back')];
    expect(fronts.length).toBe(3);
    expect(backs.length).toBe(3);
    // Fronts stay clean (no translation giveaway on the front)
    fronts.forEach((f) => {
      expect(f.querySelector('[data-flashcard-glossary="1"]')).toBeNull();
      expect(f.textContent).not.toContain(arHabitat);
    });
    // Back for 'habitat' and 'predator' carry RTL Arabic + Spanish translations; 'shelter' has none
    const habBack = backs.find((b) => b.getAttribute('data-card-word') === 'habitat');
    const predBack = backs.find((b) => b.getAttribute('data-card-word') === 'predator');
    const sheltBack = backs.find((b) => b.getAttribute('data-card-word') === 'shelter');
    expect(habBack.querySelector('[data-flashcard-glossary="1"]')).not.toBeNull();
    expect(habBack.querySelector('[lang="ar"][dir="rtl"]').textContent).toBe(arHabitat);
    expect(habBack.querySelector('[lang="es"]').textContent).toBe('h\u00e1bitat');
    expect(predBack.querySelector('[lang="ar"][dir="rtl"]').textContent).toBe(arPredator);
    expect(sheltBack.querySelector('[data-flashcard-glossary="1"]')).toBeNull();
    // Strictly monochrome CSS (#000000 / #808080 / #ffffff only)
    const styleTxt = pracDoc.querySelector('style').textContent;
    const hexes = [...new Set((styleTxt.match(/#[0-9a-fA-F]{3,6}/g) || []).map((h) => h.toLowerCase()))];
    hexes.forEach((h) => expect(['#000000', '#808080', '#ffffff']).toContain(h));

    // 2. Check mode ('probe' & 'check'): strictly omitted
    for (const mode of ['probe', 'check']) {
      const chkHtml = PC.buildVocabDuplexFlashcardsHtml(Object.assign({}, baseVocab, { mode }), { mode, homeLanguages: ['es', 'ar'], bilingualGlossary: gloss });
      expect(chkHtml).not.toContain('data-flashcard-glossary="1"');
      expect(chkHtml).not.toContain(arHabitat);
      expect(chkHtml).not.toContain(arPredator);
    }
  });

  it('renders Practice-mode bilingual RTL sub-labels on Word Cards .docx cards and Word List, and strips them under all Check-mode signals', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://alloflow.example/',
      runScripts: 'outside-only',
    });
    openWindows.push(dom.window);
    const ctx = dom.getInternalVMContext();
    vm.runInContext(read('packets_zip.js'), ctx, { filename: 'packets_zip.js' });
    vm.runInContext(read('packets_docx.js'), ctx, { filename: 'packets_docx.js' });
    const DOCX = dom.window.AlloPacketDocx;
    const ZIP = dom.window.AlloPacketZip;

    const baseCards = {
      title: 'Ecosystem Word Cards',
      cards: [
        { word: 'habitat', displayWord: 'hab\u00b7i\u00b7tat', pictureUri: '' },
        { word: 'predator', displayWord: 'pred\u00b7a\u00b7tor', pictureUri: '' },
        { word: 'shelter', displayWord: 'shel\u00b7ter', pictureUri: '' },
      ],
      size: 6,
      shows: 'word',
      pages: 'both',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: gloss,
    };

    // Practice mode: appears on both cut-out card and Word List row (2 occurrences per matched word)
    const pracOut = DOCX.buildWordCardsDocx(Object.assign({}, baseCards, { mode: 'practice' }), { zip: ZIP });
    const pracXml = readZipEntryUtf8(pracOut.bytes, 'word/document.xml');
    expect(pracXml).toContain('<w:rtl/>');
    expect((pracXml.match(new RegExp(arHabitat, 'g')) || []).length).toBe(2);
    expect((pracXml.match(new RegExp(arPredator, 'g')) || []).length).toBe(2);
    expect(pracXml).toContain('h\u00e1bitat');
    expect(pracXml).toContain('depredador');
    // Unmatched word renders cleanly without stray dash after displayWord
    expect(pracXml).toContain('shel\u00b7ter');
    expect(pracXml).not.toContain('shel\u00b7ter  \u2014');

    // Check mode variants: model.mode='probe', model.mode='check', model.packetMode='probe', opts.helpPlan.mode='check'
    const checkVariants = [
      { m: { mode: 'probe' }, o: {} },
      { m: { mode: 'check' }, o: {} },
      { m: { packetMode: 'probe' }, o: {} },
      { m: {}, o: { helpPlan: { mode: 'check' } } },
    ];
    for (const v of checkVariants) {
      const chkOut = DOCX.buildWordCardsDocx(
        Object.assign({}, baseCards, v.m),
        Object.assign({ zip: ZIP, homeLanguages: ['es', 'ar'], bilingualGlossary: gloss }, v.o)
      );
      const chkXml = readZipEntryUtf8(chkOut.bytes, 'word/document.xml');
      expect(chkXml).not.toContain('<w:rtl/>');
      expect(chkXml).not.toContain(arHabitat);
      expect(chkXml).not.toContain(arPredator);
      expect(chkXml).not.toContain('h\u00e1bitat');
    }
  });

  it('emits Practice scaffolds vs Check integrity cues in Vocabulary #voc-copy-summary and verifies 12/12 SHA-256 desktop mirrors', async () => {
    const voc = mountPage('packets-vocab.html', { useLocalFetch: true });
    const vocWords = voc.d.getElementById('f-words');
    vocWords.value = 'habitat\npredator\nprey\ncamouflage\nadapt';
    vocWords.dispatchEvent(new voc.w.Event('input', { bubbles: true }));
    await until(() => /found in the word list/i.test(voc.d.getElementById('words-line').textContent || ''), 5000, 'vocab lookup');
    voc.d.getElementById('next-1').click();
    await until(() => !voc.d.getElementById('step-2').hidden, 5000, 'vocab step 2');
    voc.d.getElementById('next-2').click();
    await until(() => !voc.d.getElementById('summary').hidden, 5000, 'vocab summary');

    // Practice mode summary copy
    const vocBtn = voc.d.getElementById('voc-copy-summary');
    expect(vocBtn).toBeTruthy();
    vocBtn.click();
    await until(() => voc.copied.length === 1, 2000, 'vocab practice copy');
    expect(voc.copied[0]).toContain('Practice scaffolds: worked examples and optional hints available.');
    expect(voc.copied[0]).not.toContain('Check integrity:');

    // Switch to Check mode, rebuild, and copy again
    const checkRadio = voc.d.querySelector('input[name="mode"][value="check"]');
    expect(checkRadio).toBeTruthy();
    checkRadio.checked = true;
    checkRadio.dispatchEvent(new voc.w.Event('change', { bubbles: true }));
    voc.d.getElementById('next-2').click();
    await until(() => /Mode:\s*Check/i.test(voc.d.getElementById('summary').textContent || '') || !voc.d.getElementById('summary').hidden, 5000, 'vocab check rebuild');
    await new Promise((r) => setTimeout(r, 80));

    const vocBtnCheck = voc.d.getElementById('voc-copy-summary');
    vocBtnCheck.click();
    await until(() => voc.copied.length === 2, 2000, 'vocab check copy');
    expect(voc.copied[1]).toContain('Mode: Check');
    expect(voc.copied[1]).toContain('Check integrity: hints, worked examples, and bilingual glossary omitted in Check mode.');
    expect(voc.copied[1]).not.toContain('Practice scaffolds:');

    // 12/12 SHA-256 mirror verification for all 4 Wave 137 deliverables
    const MIRRORS = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of ['packets-print-cards.js', 'packets-vocab.js', 'packets_docx.js', 'packets-make.js']) {
      const rootHash = sha256(f);
      for (const dir of MIRRORS) {
        expect(sha256(path.join(dir, f)), `${dir}/${f}`).toBe(rootHash);
      }
    }
  });
});
