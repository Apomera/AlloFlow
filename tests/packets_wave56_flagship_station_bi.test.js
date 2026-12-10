import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = resolve('.');
const read = (f) => readFileSync(resolve(ROOT, f), 'utf8');

function loadMod(file, globalKey, modulesKey) {
  const req = require(resolve(ROOT, file));
  if (req && typeof req === 'object' && Object.keys(req).length > 0) return req;
  if (typeof req === 'function') return req;
  if (globalKey && window[globalKey]) return window[globalKey];
  if (modulesKey && window.AlloModules && window.AlloModules[modulesKey]) return window.AlloModules[modulesKey];
  return req;
}

const loader = loadMod('word_sounds_take_home_loader.js', 'AlloWordSoundsTakeHome');
const verifyCore = loadMod('packets_verify_core.js', 'AlloPacketVerify');
const stationBi = loadMod('packets_station_bilingual.js', 'AlloPacketStationBilingual');
const vocabBuilder = loadMod('packet_vocab_builder.js', 'AlloPacketVocab');
const readAlongBuilder = loadMod('packet_read_along_builder.js', 'AlloPacketReadAlong');
const mathBuilder = loadMod('packet_math_practice_builder.js', 'AlloPacketMathPractice');
const wsBuilder = loadMod('word_sounds_packet_builder.js', 'AlloPacketBuilder');
const wsPhonemes = loadMod('word_sounds_phonemes_en.js', null, 'WordSoundsPhonemes');
const wsCoreMod = loadMod('word_sounds_core.js', 'createWordSoundsCore');
const wsWordlist = loadMod('word_sounds_wordlist_en.js', null, 'WordSoundsWordlist');
const docxMod = loadMod('packets_docx.js', 'AlloPacketDocx');
const zipMod = loadMod('packets_zip.js', 'AlloPacketZip');
const sylMod = loadMod('syllable_table_en.js', null, 'SyllableTableEn');

const OWNED_FILES = [
  'packets-make.html',
  'packets-make.js',
  'packets-vocab.html',
  'packets-vocab.js',
  'packet_vocab_builder.js',
  'packets-read-along.html',
  'packets-read-along.js',
  'packet_read_along_builder.js',
  'packets-math-practice.html',
  'packets-math-practice.js',
  'packet_math_practice_builder.js',
];

function extractZipEntries(bytes) {
  const buf = Buffer.from(bytes);
  const out = {};
  let offset = 0;
  while (offset + 30 <= buf.length) {
    const sig = buf.readUInt32LE(offset);
    if (sig !== 0x04034b50) break;
    const compMethod = buf.readUInt16LE(offset + 8);
    const compSize = buf.readUInt32LE(offset + 18);
    const nameLen = buf.readUInt16LE(offset + 26);
    const extraLen = buf.readUInt16LE(offset + 28);
    const name = buf.slice(offset + 30, offset + 30 + nameLen).toString('utf8');
    const dataStart = offset + 30 + nameLen + extraLen;
    const dataEnd = dataStart + compSize;
    if (compMethod === 0) out[name] = buf.slice(dataStart, dataEnd).toString('utf8');
    offset = dataEnd;
  }
  return out;
}

function makeFakeWavUri() {
  const buf = Buffer.alloc(44 + 80);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + 80, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(8000, 24);
  buf.writeUInt32LE(16000, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(80, 40);
  return 'data:audio/wav;base64,' + buf.toString('base64');
}

function makeVocabRows() {
  return [
    { word: 'habitat', key: 'habitat', senseId: 'own:habitat', own: true, def: 'the natural home of a living thing', example: 'A pond is a habitat for frogs.', pos: 'n', wrong: [
      { id: 'own:erosion', word: 'erosion', def: 'the slow wearing away of soil or rock', from: 'own' },
      { id: 'own:gravity', word: 'gravity', def: 'the pull that keeps things on the ground', from: 'own' },
      { id: 'own:climate', word: 'climate', def: 'the usual weather of a place over years', from: 'own' },
    ], blank: { ask: 'A pond is a ___ for frogs.', answer: 'habitat', wrong: ['erosion', 'gravity', 'climate'], pool: ['erosion', 'gravity', 'climate'], problems: ['', '', ''] } },
    { word: 'erosion', key: 'erosion', senseId: 'own:erosion', own: true, def: 'the slow wearing away of soil or rock', example: 'Heavy rain can cause erosion on steep hills.', pos: 'n', wrong: [
      { id: 'own:habitat', word: 'habitat', def: 'the natural home of a living thing', from: 'own' },
      { id: 'own:gravity', word: 'gravity', def: 'the pull that keeps things on the ground', from: 'own' },
      { id: 'own:climate', word: 'climate', def: 'the usual weather of a place over years', from: 'own' },
    ], blank: { ask: 'Heavy rain can cause ___ on steep hills.', answer: 'erosion', wrong: ['habitat', 'gravity', 'climate'], pool: ['habitat', 'gravity', 'climate'], problems: ['', '', ''] } },
    { word: 'gravity', key: 'gravity', senseId: 'own:gravity', own: true, def: 'the pull that keeps things on the ground', example: 'Earth has strong gravity that pulls apples down.', pos: 'n', wrong: [
      { id: 'own:habitat', word: 'habitat', def: 'the natural home of a living thing', from: 'own' },
      { id: 'own:erosion', word: 'erosion', def: 'the slow wearing away of soil or rock', from: 'own' },
      { id: 'own:climate', word: 'climate', def: 'the usual weather of a place over years', from: 'own' },
    ], blank: { ask: 'Earth has strong ___ that pulls apples down.', answer: 'gravity', wrong: ['habitat', 'erosion', 'climate'], pool: ['habitat', 'erosion', 'climate'], problems: ['', '', ''] } },
    { word: 'climate', key: 'climate', senseId: 'own:climate', own: true, def: 'the usual weather of a place over years', example: 'The desert has a dry climate with little rain.', pos: 'n', wrong: [
      { id: 'own:habitat', word: 'habitat', def: 'the natural home of a living thing', from: 'own' },
      { id: 'own:erosion', word: 'erosion', def: 'the slow wearing away of soil or rock', from: 'own' },
      { id: 'own:gravity', word: 'gravity', def: 'the pull that keeps things on the ground', from: 'own' },
    ], blank: { ask: 'The desert has a dry ___ with little rain.', answer: 'climate', wrong: ['habitat', 'erosion', 'gravity'], pool: ['habitat', 'erosion', 'gravity'], problems: ['', '', ''] } },
  ];
}

function runPacketDom(html) {
  const dom = new JSDOM(html, {
    url: 'http://localhost/packet.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
  });
  return dom;
}

describe('Wave 56: Flagship Makers — Vocab Check Read-Aloud, Read-Along .docx, Station Mode & Bilingual Bridge', () => {
  it('has zero raw http(s):// or //domain.tld URLs in newly added code across all 11 owned files', () => {
    const rawDomainRe = /(?:https?:\/\/|(?:^|[^\\/:])\/\/[a-z0-9-]+\.[a-z]{2,})/i;
    for (const file of OWNED_FILES) {
      const text = read(file);
      const lines = text.split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        // Ignore existing CSP header on packets-read-along.html, regex literals, and comment-only lines
        if (/Content-Security-Policy/.test(line)) continue;
        if (/\/https\?:\\\/\\\//.test(line)) continue;
        if (/^\s*(\/\/|<!--)/.test(line)) continue;
        // Strip JS regex literals ending with /i.test or /g
        const scrubbed = line.replace(/\/[^/\n]+\\\/[^/\n]*\/[gimsuy]*/g, '');
        expect(rawDomainRe.test(scrubbed), `${file}:${i + 1} has raw URL: ${line.trim()}`).toBe(false);
      }
    }
  });

  it('wires packets_station_bilingual.js and #station-bilingual-fold cleanly on all 4 flagship HTML pages', () => {
    const htmlPages = [
      'packets-make.html',
      'packets-vocab.html',
      'packets-read-along.html',
      'packets-math-practice.html',
    ];
    for (const page of htmlPages) {
      const src = read(page);
      expect(src, `${page} missing packets_station_bilingual.js`).toContain('<script src="packets_station_bilingual.js" defer></script>');
      const dom = new JSDOM(src);
      const doc = dom.window.document;
      const fold = doc.getElementById('station-bilingual-fold');
      expect(fold, `${page} missing #station-bilingual-fold`).not.toBeNull();
      expect(fold.tagName.toLowerCase()).toBe('details');
      expect(fold.classList.contains('more'), `${page} fold must not use .more class`).toBe(false);
      const stationCb = doc.getElementById('f-station-mode');
      expect(stationCb, `${page} missing #f-station-mode`).not.toBeNull();
      expect(stationCb.checked).toBe(false);
      expect(doc.getElementById('bilingual-langs'), `${page} missing #bilingual-langs`).not.toBeNull();
      // 2026-12-09, deliberately: the Word Sounds maker says it in plain words (the other makers keep the old line).
      if (page === 'packets-make.html') expect(fold.textContent).toContain('Each student\'s results wait in the open tab as a QR code (up to 15)');
      else expect(fold.textContent).toContain('15-student encrypted QR deck for shared classroom iPads/Chromebooks');
    }
    const vocabDoc = new JSDOM(read('packets-vocab.html')).window.document;
    const checkRa = vocabDoc.getElementById('f-check-read-aloud');
    expect(checkRa).not.toBeNull();
    expect(checkRa.closest('#code-panel')).not.toBeNull();
    expect(checkRa.checked).toBe(false);

    const raDoc = new JSDOM(read('packets-read-along.html')).window.document;
    const docxBtn = raDoc.getElementById('download-docx');
    expect(docxBtn).not.toBeNull();
    expect(docxBtn.textContent).toContain('Download editable Word worksheet (.docx)');
  });

  it('Vocab builder + UI: #f-check-read-aloud defaults off in Check mode and opts into readAloudAccommodation + Station Mode + Bilingual Bridge', async () => {
    // 1. Direct builder verification
    const rows = makeVocabRows();
    const defaultCheckLesson = vocabBuilder.lessonFromVocab({
      loader,
      rows,
      types: ['meaning'],
      mode: 'check',
      title: 'Unit 4 Check',
      readAloud: true,
    });
    const defaultCheckPkt = vocabBuilder.buildVocabPacket({
      lesson: defaultCheckLesson,
      loader,
      rows,
      allowReadAloudInCheck: false,
    });
    const defaultVerify = verifyCore.verifyPacket(defaultCheckPkt.html);
    expect(defaultVerify.ok).toBe(true);
    expect(defaultVerify.policy.facts.find((f) => f.id === 'connect').open).toBe(false);
    const defaultParts = verifyCore.readParts(defaultCheckPkt.html);
    expect(defaultParts.manifest.check.readAloudAccommodation).toBeUndefined();
    expect(defaultParts.lesson.blocks[0].items.every((it) => it.read === false)).toBe(true);
    expect(vocabBuilder.readBack(defaultParts).allowReadAloudInCheck).toBe(false);

    const accomCheckLesson = vocabBuilder.lessonFromVocab({
      loader,
      rows,
      types: ['meaning'],
      mode: 'check',
      title: 'Unit 4 Check',
      readAloud: true,
      allowReadAloudInCheck: true,
    });
    const accomCheckPkt = vocabBuilder.buildVocabPacket({
      lesson: accomCheckLesson,
      loader,
      rows,
      allowReadAloudInCheck: true,
      stationMode: true,
      homeLanguages: ['es', 'ar'],
      stationBilingual: stationBi,
    });
    expect(verifyCore.verifyPacket(accomCheckPkt.html).result).toBe('closed');
    const accomParts = verifyCore.readParts(accomCheckPkt.html);
    expect(accomParts.manifest.check.readAloudAccommodation).toBe(true);
    expect(accomParts.lesson.check.readAloudAccommodation).toBe(true);
    expect(accomParts.lesson.blocks[0].items.every((it) => it.read === true)).toBe(true);
    expect(accomParts.manifest.stationMode).toBe(true);
    expect(accomCheckPkt.html).toContain('Teacher Station Deck');
    expect(accomCheckPkt.html).toContain('station-bar');
    expect(accomCheckPkt.html).toContain('bi-bar');
    const back = vocabBuilder.readBack(accomParts);
    expect(back.allowReadAloudInCheck).toBe(true);
    expect(back.stationMode).toBe(true);
    expect(back.homeLanguages).toEqual(['es', 'ar']);

    // 2. End-to-end UI wiring in packets-vocab.html + packets-vocab.js
    const dom = new JSDOM(read('packets-vocab.html'), { url: 'http://localhost/packets-vocab.html', runScripts: 'outside-only' });
    const win = dom.window;
    const doc = win.document;
    const blobs = [];
    win.URL.createObjectURL = (blob) => {
      blobs.push(blob);
      return 'blob:vocab-' + blobs.length;
    };
    win.URL.revokeObjectURL = () => {};
    win.eval(read('word_sounds_take_home_loader.js'));
    win.eval(read('packet_vocab_builder.js'));
    win.eval(read('packets_verify_core.js'));
    win.eval(read('packets_station_bilingual.js'));
    win.AlloVocabBank = {
      bytes: 0,
      load: () => Promise.resolve(),
      ready: () => true,
      senses: () => [],
      sense: () => null,
      credits: [],
    };
    // Pre-seed localStorage edits so our 4 custom words have definitions cleanly in Step 2 -> Step 3
    const seedEdits = {
      v: 1,
      words: {
        habitat: { def: 'the natural home of a living thing', example: 'A pond is a habitat for frogs.' },
        erosion: { def: 'the slow wearing away of soil or rock', example: 'Heavy rain can cause erosion on steep hills.' },
        gravity: { def: 'the pull that keeps things on the ground', example: 'Earth has strong gravity that pulls apples down.' },
        climate: { def: 'the usual weather of a place over years', example: 'The desert has a dry climate with little rain.' },
      },
      senses: {},
    };
    win.localStorage.setItem('alloflow-packets-vocab-edits/1', JSON.stringify(seedEdits));
    win.localStorage.setItem('alloflow-packets-vocab/1', JSON.stringify({
      v: 1,
      words: 'habitat\nerosion\ngravity\nclimate',
      types: ['meaning'],
      mode: 'check',
      title: 'Science Check',
      readAloud: true,
      allowReadAloudInCheck: false,
      stationMode: false,
      homeLanguages: [],
      voices: false,
    }));

    win.eval(read('packets-vocab.js'));
    await new Promise((r) => setTimeout(r, 80));

    // Navigate to Step 3
    doc.getElementById('next-1').click();
    doc.getElementById('next-2').click();
    await new Promise((r) => setTimeout(r, 120));

    const checkRaCb = doc.getElementById('f-check-read-aloud');
    expect(checkRaCb.checked).toBe(false);
    expect(blobs.length).toBeGreaterThan(0);
    let lastHtml = await blobs[blobs.length - 1].text();
    let parts = verifyCore.readParts(lastHtml);
    expect(parts.manifest.check.readAloudAccommodation).toBeUndefined();
    expect(parts.lesson.blocks[0].items.every((it) => it.read === false)).toBe(true);

    // Toggle #f-check-read-aloud ON, Station Mode ON, Spanish ON
    checkRaCb.checked = true;
    checkRaCb.dispatchEvent(new win.Event('change', { bubbles: true }));
    const stationCb = doc.getElementById('f-station-mode');
    stationCb.checked = true;
    stationCb.dispatchEvent(new win.Event('change', { bubbles: true }));
    const esCb = doc.querySelector('#bilingual-langs input[value="es"]');
    expect(esCb).not.toBeNull();
    esCb.checked = true;
    esCb.dispatchEvent(new win.Event('change', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 120));

    const stored = JSON.parse(win.localStorage.getItem('alloflow-packets-vocab/1'));
    expect(stored.allowReadAloudInCheck).toBe(true);
    expect(stored.stationMode).toBe(true);
    expect(stored.homeLanguages).toEqual(['es']);

    lastHtml = await blobs[blobs.length - 1].text();
    expect(verifyCore.verifyPacket(lastHtml).result).toBe('closed');
    parts = verifyCore.readParts(lastHtml);
    expect(parts.manifest.check.readAloudAccommodation).toBe(true);
    expect(parts.lesson.check.readAloudAccommodation).toBe(true);
    expect(parts.lesson.blocks[0].items.every((it) => it.read === true)).toBe(true);
    expect(parts.manifest.stationMode).toBe(true);
    expect(lastHtml).toContain('Teacher Station Deck');
    expect(lastHtml).toContain('bi-bar');
  });

  it('Read-Along UI: direct Step 4 #download-docx exports valid .docx with active settings, plus Station Mode & RTL Arabic bilingual bridge', async () => {
    const dom = new JSDOM(read('packets-read-along.html'), { url: 'http://localhost/packets-read-along.html', runScripts: 'outside-only' });
    const win = dom.window;
    const doc = win.document;
    const blobs = [];
    win.URL.createObjectURL = (blob) => {
      blobs.push(blob);
      return 'blob:ra-' + blobs.length;
    };
    win.URL.revokeObjectURL = () => {};
    win.eval(read('word_sounds_take_home_loader.js'));
    win.eval(read('packet_read_along_builder.js'));
    win.eval(read('syllable_table_en.js'));
    win.eval(read('packets_verify_core.js'));
    win.eval(read('packets_zip.js'));
    win.eval(read('packets_station_bilingual.js'));
    win.eval(read('packets_docx.js'));
    win.AlloPacketVoiceEngine = {
      get: () => Promise.resolve(),
      getMp3: () => Promise.resolve(false),
      speak: () => Promise.resolve(new Uint8Array(0)),
      toDataUri: () => '',
      wavMs: () => 0,
    };

    // Spy wrapping real AlloPacketDocx.buildReadAlongDocx
    const docxCalls = [];
    let lastDocxResult = null;
    const origBuildRaDocx = win.AlloPacketDocx.buildReadAlongDocx;
    win.AlloPacketDocx = Object.assign({}, win.AlloPacketDocx, {
      buildReadAlongDocx: (model, opts) => {
        docxCalls.push({ model, opts });
        lastDocxResult = origBuildRaDocx(model, opts);
        return lastDocxResult;
      },
      downloadDocx: () => {},
    });

    win.eval(read('packets-read-along.js'));
    if (doc.readyState === 'loading') {
      await new Promise((r) => doc.addEventListener('DOMContentLoaded', r, { once: true }));
    }

    // Type passage
    const txt = doc.getElementById('f-text');
    const titleInput = doc.getElementById('f-title');
    titleInput.value = 'Butterfly Migration';
    txt.value = 'Butterflies travel long distances in autumn. They rest on tall evergreen trees.';
    txt.dispatchEvent(new win.Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 700));

    // Verify #download-docx is visible
    const docxBtn = doc.getElementById('download-docx');
    expect(docxBtn.hidden).toBe(false);

    // Configure active settings: syllablesOn, boldStart, showSupports, fontFamily (Lexend via #f-def-font=1), bilingualLang (ar)
    doc.getElementById('print-syl').checked = true;
    doc.getElementById('print-bold').checked = true;
    doc.getElementById('print-supports').checked = true;
    doc.getElementById('f-def-font').value = '1';
    doc.getElementById('f-def-font').dispatchEvent(new win.Event('change', { bubbles: true }));

    // Enable Station Mode + Arabic bilingual bridge
    const stationCb = doc.getElementById('f-station-mode');
    stationCb.checked = true;
    stationCb.dispatchEvent(new win.Event('change', { bubbles: true }));
    const arCb = doc.querySelector('#bilingual-langs input[value="ar"]');
    expect(arCb).not.toBeNull();
    arCb.checked = true;
    arCb.dispatchEvent(new win.Event('change', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 80));

    // Verify built interactive Read-Along HTML has Station Mode + Arabic RTL bilingual bridge
    const builtHtml = win.AlloPacketReadAlongPage.state.built.html;
    expect(verifyCore.verifyPacket(builtHtml).result).toBe('closed');
    expect(builtHtml).toContain('Teacher Station Deck');
    expect(builtHtml).toContain('station-bar');
    expect(builtHtml).toContain('bi-bar');
    expect(builtHtml).toContain('"dir":"rtl"');
    const raBack = readAlongBuilder.readBack(verifyCore.readParts(builtHtml));
    expect(raBack.stationMode).toBe(true);
    expect(raBack.homeLanguages).toEqual(['ar']);

    // Click direct #download-docx button
    docxBtn.click();
    await new Promise((r) => setTimeout(r, 80));

    expect(docxCalls.length).toBe(1);
    const call = docxCalls[0];
    expect(call.opts.syllablesOn).toBe(true);
    expect(call.opts.boldStart).toBe(true);
    expect(call.opts.showSupports).toBe(true);
    expect(call.opts.fontFamily).toBe('Lexend');
    expect(call.opts.pageSize).toBe('letter');
    expect(call.opts.bilingualLang).toBe('ar');
    expect(lastDocxResult && lastDocxResult.bytes && lastDocxResult.bytes.length).toBeGreaterThan(500);

    const zipEntries = extractZipEntries(lastDocxResult.bytes);
    expect(zipEntries['word/document.xml']).toBeTruthy();
    expect(zipEntries['word/document.xml']).toContain('Butterfly Migration');
    expect(zipEntries['word/document.xml']).toContain('<w:b/>');
    expect(zipEntries['word/styles.xml']).toContain('Lexend');
  });

  it('Math Fact Practice UI + builder: forwards Station Mode and 6-language bilingual bridge into sealed take-home HTML', async () => {
    // 1. Direct builder verification
    const lesson = mathBuilder.lessonFromMathPractice({
      loader,
      factSet: 'add-doubles',
      mode: 'ccc',
    });
    const pkt = mathBuilder.buildMathPracticePacket({
      lesson,
      loader,
      title: 'Doubles Station',
      stationMode: true,
      homeLanguages: ['es', 'vi'],
      stationBilingual: stationBi,
    });
    expect(verifyCore.verifyPacket(pkt.html).result).toBe('closed');
    expect(pkt.manifest.stationMode).toBe(true);
    expect(pkt.html).toContain('Teacher Station Deck');
    expect(pkt.html).toContain('station-bar');
    expect(pkt.html).toContain('bi-bar');

    // 2. End-to-end UI test in packets-math-practice.html + packets-math-practice.js
    const dom = new JSDOM(read('packets-math-practice.html'), { url: 'http://localhost/packets-math-practice.html', runScripts: 'outside-only' });
    const win = dom.window;
    const doc = win.document;
    const blobs = [];
    win.URL.createObjectURL = (blob) => {
      blobs.push(blob);
      return 'blob:math-' + blobs.length;
    };
    win.URL.revokeObjectURL = () => {};
    win.eval(read('word_sounds_take_home_loader.js'));
    win.eval(read('packet_math_practice_builder.js'));
    win.eval(read('packets_verify_core.js'));
    win.eval(read('packets_zip.js'));
    win.eval(read('packets_station_bilingual.js'));
    win.eval(read('packets-math-practice.js'));

    // Pick addition -> doubles -> CCC -> Step 3
    const addRadio = doc.querySelector('input[name="kind"][value="add"]');
    addRadio.checked = true;
    addRadio.dispatchEvent(new win.Event('change', { bubbles: true }));
    const setRadio = doc.querySelector('input[name="set"][value="add-doubles"]');
    setRadio.checked = true;
    setRadio.dispatchEvent(new win.Event('change', { bubbles: true }));
    doc.getElementById('next-1').click();

    const cccRadio = doc.querySelector('input[name="method"][value="ccc"]');
    cccRadio.checked = true;
    cccRadio.dispatchEvent(new win.Event('change', { bubbles: true }));
    doc.getElementById('next-2').click();
    await new Promise((r) => setTimeout(r, 80));

    // Toggle Station Mode + Spanish & Vietnamese
    const stationCb = doc.getElementById('f-station-mode');
    stationCb.checked = true;
    stationCb.dispatchEvent(new win.Event('change', { bubbles: true }));
    const esCb = doc.querySelector('#bilingual-langs input[value="es"]');
    const viCb = doc.querySelector('#bilingual-langs input[value="vi"]');
    expect(esCb).not.toBeNull();
    expect(viCb).not.toBeNull();
    esCb.checked = true;
    esCb.dispatchEvent(new win.Event('change', { bubbles: true }));
    viCb.checked = true;
    viCb.dispatchEvent(new win.Event('change', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 100));

    const stored = JSON.parse(win.localStorage.getItem('alloflow-packets-math-practice/1'));
    expect(stored.stationMode).toBe(true);
    expect(stored.homeLanguages).toEqual(['es', 'vi']);

    const lastHtml = await blobs[blobs.length - 1].text();
    expect(verifyCore.verifyPacket(lastHtml).result).toBe('closed');
    expect(lastHtml).toContain('Teacher Station Deck');
    expect(lastHtml).toContain('station-bar');
    expect(lastHtml).toContain('bi-bar');
    const parts = verifyCore.readParts(lastHtml);
    expect(parts.manifest.stationMode).toBe(true);
  });

  it('Word Sounds UI (packets-make.html + packets-make.js): forwards Station Mode and 6-language bilingual bridge into built HTML without altering #more-3', async () => {
    const dom = new JSDOM(read('packets-make.html'), { url: 'http://localhost/packets-make.html', runScripts: 'outside-only' });
    const win = dom.window;
    const doc = win.document;
    const blobs = [];
    win.URL.createObjectURL = (blob) => {
      blobs.push(blob);
      return 'blob:ws-' + blobs.length;
    };
    win.URL.revokeObjectURL = () => {};

    // Provide minimal in-memory audio banks for fast synchronous build
    const fakeWav = makeFakeWavUri();
    const fakeLetters = {};
    for (const ch of 'abcdefghijklmnopqrstuvwxyz') fakeLetters[ch] = fakeWav;
    const fakeWords = { cat: fakeWav, dog: fakeWav, hat: fakeWav, map: fakeWav, pig: fakeWav };
    const realInstRaw = JSON.parse(read('audio_bank/instructions.json'));
    const stubAudioMap = (obj) => {
      if (!obj || typeof obj !== 'object') return obj;
      const out = Array.isArray(obj) ? [] : {};
      for (const k of Object.keys(obj)) {
        const v = obj[k];
        out[k] = typeof v === 'string' && v.startsWith('data:audio/') ? fakeWav : (v && typeof v === 'object' ? stubAudioMap(v) : v);
      }
      return out;
    };
    const fakeInst = stubAudioMap(realInstRaw);
    win.AlloPacketAudioKit = { getMp3: () => Promise.resolve(false) };
    win.OfflineAudioContext = class FakeOffline {
      constructor(ch, len, rate) { this.length = len; this.sampleRate = rate; this.destination = {}; this.played = null; }
      decodeAudioData(buf, done) { done({ duration: 0.004, bytes: new Uint8Array(buf) }); }
      createBufferSource() { const self = this; return { connect() {}, start() {}, set buffer(v) { self.played = v; } }; }
      startRendering() { return Promise.resolve({ getChannelData: () => new Float32Array(this.length) }); }
    };
    win.fetch = (url) => {
      const u = String(url || '');
      let payload = { words: fakeWords };
      if (/phonemes\.json/i.test(u)) payload = { phonemes: {} };
      else if (/isolation\.json/i.test(u)) payload = { letters: fakeLetters };
      else if (/instructions\.json/i.test(u)) payload = fakeInst;
      else if (/word_audio_kokoro_bank\.json/i.test(u)) payload = { words: fakeWords };
      else if (/audio_bank_kokoro\.json/i.test(u)) payload = { words: fakeWords };
      const body = JSON.stringify(payload);
      return Promise.resolve({
        ok: true,
        status: 200,
        headers: { get: () => null },
        text: () => Promise.resolve(body),
        json: () => Promise.resolve(payload),
        clone: () => ({ text: () => Promise.resolve(body) }),
      });
    };
    win.eval(read('word_sounds_phonemes_en.js'));
    win.eval(read('word_sounds_core.js'));
    win.eval(read('word_sounds_wordlist_en.js'));
    win.eval(read('word_sounds_take_home_loader.js'));
    win.eval(read('word_sounds_packet_builder.js'));
    win.eval(read('packets_verify_core.js'));
    win.eval(read('packets_station_bilingual.js'));

    // Pre-seed Step 1 & Step 2 with orthography (Sight & Spell)
    win.localStorage.setItem('alloflow-packets-maker/1', JSON.stringify({
      v: 1,
      activities: ['orthography'],
      mode: 'own',
      own: 'cat dog hat pig',
      version: 'A',
      length: 'short',
      count: 4,
      stationMode: false,
      homeLanguages: [],
    }));

    win.eval(read('packets-make.js'));
    for (let i = 0; i < 60 && !doc.getElementById('loading').hidden; i++) {
      await new Promise((r) => setTimeout(r, 50));
    }
    expect(doc.getElementById('loading').hidden).toBe(true);

    // Verify #more-3 static inputs (includes f-phase MTSS phase tag added in later waves)
    const more3Inputs = Array.from(doc.querySelectorAll('#more-3 input')).map((i) => i.id || `${i.name}=${i.value}`);
    expect(more3Inputs).toEqual(['length=short', 'length=regular', 'length=long', 'length=custom', 'f-pictures', 'f-directions-once', 'f-fewer-words', 'f-repeat-missed', 'f-hide-score', 'f-phase']); // 2026-12-09: Fewer words on screen (owner); // 2026-12-07 round 4: "Do not show the score" (#f-hide-score)

    // Go to Step 3 and enable Station Mode + Spanish & Arabic
    doc.getElementById('quick-make').click();
    for (let i = 0; i < 40 && blobs.length === 0; i++) {
      await new Promise((r) => setTimeout(r, 50));
    }

    const prevBlobs = blobs.length;
    const stationCb = doc.getElementById('f-station-mode');
    stationCb.checked = true;
    stationCb.dispatchEvent(new win.Event('change', { bubbles: true }));
    const esCb = doc.querySelector('#bilingual-langs input[value="es"]');
    const arCb = doc.querySelector('#bilingual-langs input[value="ar"]');
    expect(esCb).not.toBeNull();
    expect(arCb).not.toBeNull();
    esCb.checked = true;
    esCb.dispatchEvent(new win.Event('change', { bubbles: true }));
    arCb.checked = true;
    arCb.dispatchEvent(new win.Event('change', { bubbles: true }));
    for (let i = 0; i < 40 && blobs.length <= prevBlobs; i++) {
      await new Promise((r) => setTimeout(r, 50));
    }
    await new Promise((r) => setTimeout(r, 150));

    const stored = JSON.parse(win.localStorage.getItem('alloflow-packets-maker/1'));
    expect(stored.stationMode).toBe(true);
    expect(stored.homeLanguages).toEqual(['es', 'ar']);

    expect(blobs.length).toBeGreaterThan(0);
    const lastHtml = await blobs[blobs.length - 1].text();
    expect(verifyCore.verifyPacket(lastHtml).result).toBe('closed');
    expect(lastHtml).toContain('Teacher Station Deck');
    expect(lastHtml).toContain('station-bar');
    expect(lastHtml).toContain('bi-bar');
    expect(lastHtml).toContain('"dir":"rtl"');
    const parts = verifyCore.readParts(lastHtml);
    expect(parts.manifest.stationMode).toBe(true);
  });

  it('Runtime rendering: built packet with stationMode + Arabic bilingual bridge renders .station-bar and RTL .bi-bar in browser DOM', () => {
    const lesson = mathBuilder.lessonFromMathPractice({
      loader,
      factSet: 'add-doubles',
      mode: 'ccc',
    });
    const pkt = mathBuilder.buildMathPracticePacket({
      lesson,
      loader,
      title: 'Station Bilingual Runtime',
      stationMode: true,
      homeLanguages: ['es', 'ar'],
      stationBilingual: stationBi,
    });
    const dom = runPacketDom(pkt.html);
    const doc = dom.window.document;
    const biBar = doc.querySelector('.bi-bar');
    expect(biBar).not.toBeNull();
    const arBtn = Array.from(biBar.querySelectorAll('button')).find((b) => /العربية/.test(b.textContent || ''));
    expect(arBtn).toBeTruthy();
    arBtn.click();
    const biPanel = doc.querySelector('.bi-panel, [dir="rtl"]');
    expect(biPanel).not.toBeNull();
    expect(pkt.html).toContain('Teacher Station Deck');
  });
});
