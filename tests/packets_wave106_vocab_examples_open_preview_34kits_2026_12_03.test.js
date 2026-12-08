import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const openWindows = [];
afterAll(() => {
  while (openWindows.length) {
    const w = openWindows.pop();
    try { w.close(); } catch (_) {}
  }
});

function read(file) {
  return readFileSync(file, 'utf8');
}

function unzipEntryText(bytes, targetName) {
  const buf = Buffer.from(bytes);
  let offset = 0;
  while (offset + 30 <= buf.length) {
    const sig = buf.readUInt32LE(offset);
    if (sig !== 0x04034b50) break;
    const compMethod = buf.readUInt16LE(offset + 8);
    const compSize = buf.readUInt32LE(offset + 18);
    const nameLen = buf.readUInt16LE(offset + 26);
    const extraLen = buf.readUInt16LE(offset + 28);
    const name = buf.subarray(offset + 30, offset + 30 + nameLen).toString('utf8');
    const dataStart = offset + 30 + nameLen + extraLen;
    const dataEnd = dataStart + compSize;
    if (name === targetName) {
      if (compMethod !== 0) throw new Error(`Expected stored entry for ${targetName}`);
      return buf.subarray(dataStart, dataEnd).toString('utf8');
    }
    offset = dataEnd;
  }
  throw new Error(`ZIP entry not found: ${targetName}`);
}

function mountPage(htmlFile, { extraScripts = [], hash = '', beforeEval = null } = {}) {
  const html = read(htmlFile);
  const srcs = [];
  html.replace(/<script\s+[^>]*src="([^"]+)"[^>]*>/gi, (_, s) => { srcs.push(s); return ''; });
  const allScripts = srcs.concat(extraScripts).filter((s) => s && !/^vendor\//i.test(s));
  const stripped = html.replace(/<script\s+[^>]*src="[^"]+"[^>]*>\s*<\/script>/gi, '');
  const dom = new JSDOM(stripped, {
    url: 'https://packets.test/' + htmlFile + hash,
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(w) {
      try { Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto }); } catch (_) {}
      w.URL.createObjectURL = () => 'blob:test';
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = () => {};
      w.fetch = () => Promise.resolve({ ok: false, status: 404, text: () => Promise.resolve(''), json: () => Promise.resolve({}) });
      if (typeof beforeEval === 'function') beforeEval(w);
    },
  });
  openWindows.push(dom.window);
  const w = dom.window;
  const seen = new Set();
  for (const s of allScripts) {
    if (seen.has(s)) continue;
    seen.add(s);
    w.eval(read(s));
  }
  if (w.document.readyState === 'loading') {
    w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  }
  return { w, d: w.document };
}

function loadModules(files) {
  const ctx = {
    console,
    TextEncoder,
    TextDecoder,
    Uint8Array,
    Uint32Array,
    Int32Array,
    ArrayBuffer,
    DataView,
    Blob,
    URL,
    crypto: webcrypto,
    btoa,
    atob,
    setTimeout,
    clearTimeout,
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  ctx.self = ctx;
  vm.createContext(ctx);
  for (const f of files) {
    vm.runInContext(read(f), ctx, { filename: f });
  }
  return ctx;
}

describe('Wave 106 Task 1: Vocabulary Practice Worked-Example Reference Boxes (Print HTML, Frayer & DOCX)', () => {
  it('renders Practice worked examples across Vocab worksheet & Frayer HTML/DOCX and strictly omits them in Check mode', () => {
    const ctx = loadModules(['packets_zip.js', 'packets_docx.js', 'packets-print-cards.js']);
    const PC = ctx.AlloPacketPrintCards;
    const DX = ctx.AlloPacketDocx;
    const glossary = { Habitat: { es: 'H\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' } };
    const baseState = {
      title: 'Ecosystem Vocabulary',
      mode: 'practice',
      entries: [
        { word: 'Habitat', meaning: 'The natural home of a plant or animal.', example: 'A pond is a frog habitat.' },
        { word: 'Producer', meaning: 'A living thing that makes its own food using sunlight.', example: 'Green grass is a producer.' },
      ],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: glossary,
    };

    // 1. Practice Vocab Worksheet HTML includes Worked Example Reference + RTL glossary
    const wsPracHtml = PC.buildVocabWorksheetHtml(baseState, { pictures: false });
    expect(wsPracHtml).toContain('data-paper-examples="1"');
    expect(wsPracHtml).toContain('Worked Example Reference (Practice)');
    expect(wsPracHtml).toContain('Context Clues');
    expect(wsPracHtml).toContain('class="ws-glossary"');

    // Check mode Vocab Worksheet HTML strictly omits worked examples
    const wsChkHtml = PC.buildVocabWorksheetHtml(Object.assign({}, baseState, { mode: 'probe' }), { pictures: false });
    expect(wsChkHtml).not.toContain('data-paper-examples="1"');

    // 2. Practice Frayer Model HTML includes parallel Frayer worked example; Check omits it
    const frPracHtml = PC.buildVocabFrayerHtml(baseState, { pictures: false, bilingualLang: 'es' });
    expect(frPracHtml).toContain('data-paper-examples="1"');
    expect(frPracHtml).toContain('Frayer Model Example');
    const frChkHtml = PC.buildVocabFrayerHtml(Object.assign({}, baseState, { mode: 'probe' }), { pictures: false, bilingualLang: 'es' });
    expect(frChkHtml).not.toContain('data-paper-examples="1"');

    // 3. Practice Vocab DOCX & Frayer DOCX include Worked Example Reference; Check DOCX omits it
    const pracExamples = [{ label: 'Context Clues', text: 'Parallel example: use nearby clues to pick the word that fits.' }];
    const vocDocxPrac = DX.buildVocabDocx({
      title: 'Ecosystem Vocabulary',
      mode: 'practice',
      entries: baseState.entries,
      wordBank: ['Habitat', 'Producer'],
      workedExamples: pracExamples,
      bilingualGlossary: glossary,
      homeLanguages: ['es', 'ar'],
    }, { zip: ctx.AlloPacketZip });
    const vocPracXml = unzipEntryText(vocDocxPrac.bytes, 'word/document.xml');
    expect(vocPracXml).toContain('Worked Example Reference (Practice)');
    expect(vocPracXml).toContain('Key Vocabulary / Bilingual Glossary');

    const vocDocxChk = DX.buildVocabDocx({
      title: 'Ecosystem Check',
      mode: 'probe',
      entries: baseState.entries,
      workedExamples: pracExamples,
    }, { zip: ctx.AlloPacketZip });
    expect(unzipEntryText(vocDocxChk.bytes, 'word/document.xml')).not.toContain('Worked Example Reference');

    const frDocxPrac = DX.buildVocabFrayerDocx({
      title: 'Ecosystem Vocabulary',
      mode: 'practice',
      words: baseState.entries,
      workedExamples: [{ label: 'Frayer Model Example ("Mammal")', text: 'Definition: Warm-blooded animal with hair or fur.' }],
      bilingualGlossary: glossary,
      homeLanguages: ['es', 'ar'],
    }, { zip: ctx.AlloPacketZip });
    expect(unzipEntryText(frDocxPrac.bytes, 'word/document.xml')).toContain('Worked Example Reference (Practice)');

    const frDocxChk = DX.buildVocabFrayerDocx({
      title: 'Ecosystem Check',
      mode: 'probe',
      words: baseState.entries,
      workedExamples: [{ label: 'Frayer Model Example', text: 'Must omit.' }],
    }, { zip: ctx.AlloPacketZip });
    expect(unzipEntryText(frDocxChk.bytes, 'word/document.xml')).not.toContain('Worked Example Reference');
  });
});

describe('Wave 106 Task 2: Open-a-File Worked-Example & Check-Integrity Preview Cues', () => {
  it('shows Worked examples count on Practice files and Check-integrity confirmation on Check files without altering #found-line check counts', async () => {
    const mod = loadModules([
      'word_sounds_take_home_loader.js',
      'packet_life_skills_builder.js',
    ]);
    const TH = mod.AlloWordSoundsTakeHome;
    const LS = mod.AlloPacketLifeSkills;
    const pracHtml = LS.buildLifeSkillsPacket({ loader: TH, starterId: 'ls_money_change', mode: 'practice' }).html;
    const chkHtml = LS.buildLifeSkillsPacket({ loader: TH, starterId: 'ls_money_change', mode: 'probe' }).html;

    const { w, d } = mountPage('packets-open.html');
    const fileInput = d.getElementById('file');
    const feed = async (html, name) => {
      const buf = new TextEncoder().encode(html).buffer;
      const fakeFile = { name, size: buf.byteLength, arrayBuffer: () => Promise.resolve(buf) };
      Object.defineProperty(fileInput, 'files', { configurable: true, value: [fakeFile] });
      fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 30));
    };

    // Practice file with worked examples -> #found-line lists Worked examples; #found-integrity hidden
    await feed(pracHtml, 'money-practice.html');
    expect(d.getElementById('found-line').textContent).toMatch(/Worked examples: \d+ items?\./);
    expect(d.getElementById('found-integrity').hidden).toBe(true);

    // Check file -> #found-line has no worked examples; #found-integrity visible with Check integrity line
    await feed(chkHtml, 'money-check.html');
    expect(d.getElementById('found-line').textContent).not.toContain('Worked examples:');
    const integ = d.getElementById('found-integrity');
    expect(integ && integ.hidden).toBe(false);
    expect(integ.textContent).toContain('Check integrity: hints and worked examples omitted in Check mode.');
  });
});

describe('Wave 106 Task 3: 34/64 Bilingual Family Kits (Still 64 Packs) Across Word Sounds & Maze Reading', () => {
  it('reaches 34/64 Bilingual Family Kits in place and hands off Word Sounds starter glossaries into packets-make.html', async () => {
    const spCtx = loadModules(['packets_starter_packs.js']);
    const SP = spCtx.AlloPacketStarterPacks;
    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    const kits = SP.PACKS.filter((p) => Array.isArray(p.features) && p.features.includes('Bilingual Family Kit'));
    expect(kits.length).toBeGreaterThanOrEqual(34);

    for (const id of ['oer_maze_reading_g45', 'oer_manip_area_model_g35']) {
      const p = SP.packById(id);
      expect(p && p.features, id).toContain('Bilingual Family Kit');
      expect(p.buildConfig.homeLanguages, id).toEqual(['es', 'ar']);
      expect(Object.keys(p.buildConfig.bilingualGlossary || {}), id).toHaveLength(6);
    }
    for (const id of ['oer_phonics_cvc_k2', 'oer_word_sounds_syllable_claps_k2']) {
      const p = SP.packById(id);
      expect(p && p.features, id).toContain('Bilingual Family Kit');
      expect(p.draft.homeLanguages, id).toEqual(['es', 'ar']);
      expect(Object.keys(p.draft.bilingualGlossary || {}), id).toHaveLength(6);
    }

    // Word Sounds #import-draft handoff carries homeLanguages & bilingualGlossary from oer_phonics_cvc_k2
    const cvcPack = SP.packById('oer_phonics_cvc_k2');
    const html = read('packets-make.html');
    const srcs = [];
    html.replace(/<script\s+[^>]*src="([^"]+)"[^>]*>/gi, (_, s) => { srcs.push(s); return ''; });
    const dom = new JSDOM(html.replace(/<script\s+[^>]*src="[^"]+"[^>]*>\s*<\/script>/gi, ''), {
      url: 'https://packets.test/packets-make.html#import-draft',
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      beforeParse(w) {
        try { Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto }); } catch (_) {}
        w.URL.createObjectURL = () => 'blob:test';
        w.URL.revokeObjectURL = () => {};
        w.fetch = () => Promise.resolve({ ok: false, status: 404, text: () => Promise.resolve(''), json: () => Promise.resolve({}) });
      },
    });
    openWindows.push(dom.window);
    const mw = dom.window;
    for (const s of srcs.filter((x) => x && !/^vendor\//i.test(x))) {
      mw.eval(read(s));
      if (s === 'packets_handoff.js' && mw.AlloPacketHandoff) {
        mw.AlloPacketHandoff.takeDraft = () => Promise.resolve(cvcPack.draft);
      }
    }
    if (mw.document.readyState === 'loading') {
      mw.document.dispatchEvent(new mw.Event('DOMContentLoaded', { bubbles: true }));
    }
    await new Promise((r) => setTimeout(r, 40));
    const glossVal = (mw.document.getElementById('f-glossary') && mw.document.getElementById('f-glossary').value) || '';
    expect(glossVal).toContain('Vowel | es:Vocal | ar:');
  });
});
