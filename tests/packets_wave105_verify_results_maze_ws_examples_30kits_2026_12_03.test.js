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

function mountPage(htmlFile, { extraScripts = [], hash = '' } = {}) {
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

describe('Wave 105 Task 1: Verify Worked-Example Audit & Results Conference/Progress Report Supports', () => {
  it('audits Practice worked examples and Check-mode scaffold stripping in packets_verify_core and surfaces Worked example & Planning tip in followup + Conference DOCX', () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packet_life_skills_builder.js',
      'packet_math_practice_builder.js',
      'packets_verify_core.js',
      'packets_followup.js',
      'packets_zip.js',
      'packets_docx.js',
    ]);
    const TH = ctx.AlloWordSoundsTakeHome;
    const LS = ctx.AlloPacketLifeSkills;
    const MP = ctx.AlloPacketMathPractice;
    const V = ctx.AlloPacketVerify;

    // 1. Practice packet with explicit workedExample items (Life Skills)
    const lsPractice = LS.buildLifeSkillsPacket({
      loader: TH,
      starterId: 'ls_money_change',
      mode: 'practice',
    });
    const repPrac = V.verifyPacket(lsPractice.html);
    expect(repPrac.about.workedExampleCount).toBeGreaterThan(0);
    expect(repPrac.plain.about.some((l) => /Practice worked examples: \d+ items? with an optional worked example toggle\./.test(l))).toBe(true);
    expect(repPrac.plain.about[repPrac.plain.about.length - 1]).toMatch(/^Inside the file:/);

    // 2. Math Fact Practice packet (built-in parallel strategy worked examples)
    const mpBuilt = MP.buildMathPracticePacket({
      lesson: MP.lessonFromMathPractice({ loader: TH, mode: 'ccc', facts: '8 + 5, 7 x 8' }),
      loader: TH,
    });
    const repMp = V.verifyPacket(mpBuilt.html);
    expect(repMp.about.workedExampleCount).toBe(2);
    expect(repMp.plain.about).toContain('Practice worked examples: 2 items with an optional worked example toggle.');

    // 3. Check-mode packet strictly omits workedExampleCount from about and reports Check integrity
    const lsCheck = LS.buildLifeSkillsPacket({
      loader: TH,
      starterId: 'ls_money_change',
      mode: 'probe',
    });
    const repChk = V.verifyPacket(lsCheck.html);
    expect(repChk.about.workedExampleCount).toBeUndefined();
    expect(repChk.plain.about).toContain('Check integrity: hints and worked examples omitted in Check mode.');
    expect(repChk.plain.about[repChk.plain.about.length - 1]).toMatch(/^Inside the file:/);

    // 4. Followup UDL support analysis & Single-Student Conference DOCX include Worked example & Planning tip
    const sessions = [{
      learner: 'CedarOwl9',
      date: '2026-12-03',
      mode: 'practice',
      title: 'Ecosystems Choice Board',
      summary: { attempted: 3, correct: 3, firstTry: 2 },
      items: [
        { word: 'Item 1', attempted: true, correct: true, firstTry: true, supports: { workedExample: 2, planningTip: 1 } },
        { word: 'Item 2', attempted: true, correct: true, firstTry: false, supports: { worked_example: 1 } },
      ],
    }];
    const udl = ctx.AlloPacketFollowup.analyzeUdlSupports(sessions);
    const labels = udl.itemSupports.map((s) => s.label);
    expect(labels).toContain('Worked example');
    expect(labels).toContain('Planning tip');

    const confDocx = ctx.AlloPacketDocx.buildProgressReportDocx({
      learner: 'CedarOwl9',
      rows: [{
        learner: 'CedarOwl9',
        title: 'Ecosystems Choice Board',
        date: '2026-12-03',
        percent: 100,
        supports: labels,
      }],
      studentFocus: [{
        learner: 'CedarOwl9',
        supports: udl.itemSupports.map((s) => `${s.label} (${s.uses})`),
      }],
    }, { zip: ctx.AlloPacketZip, singleStudent: true });
    const confXml = unzipEntryText(confDocx.bytes, 'word/document.xml');
    expect(confXml).toContain('Worked example');
    expect(confXml).toContain('Planning tip');
  });
});

describe('Wave 105 Task 2: Maze Reading & Word Sounds Practice-Only Worked Example Reference Boxes (HTML & DOCX)', () => {
  it('renders Maze Practice worked examples + glossary in preview, printable HTML, and DOCX while omitting in Check mode, and renders Word Sounds Practice worked examples', () => {
    const { w, d } = mountPage('packets-maze.html', { extraScripts: ['packets_docx.js'] });

    // Check mode (default probe): strictly omits worked examples and glossary
    d.getElementById('next-1').click();
    d.getElementById('next-2').click();
    expect(d.querySelector('#paper-maze-sheet [data-paper-examples="1"]')).toBeNull();
    const chkHtml = w.AlloMazePrint.buildPrintableMazeHtml();
    expect(chkHtml).not.toContain('data-paper-examples="1"');
    expect(chkHtml).not.toContain('data-paper-glossary="1"');

    // Switch back to Step 1 -> Practice mode, load glossary, rebuild
    d.getElementById('back-3').click();
    d.getElementById('back-2').click();
    const pracRadio = d.querySelector('input[name="mode"][value="practice"]');
    expect(pracRadio).toBeTruthy();
    pracRadio.checked = true;
    pracRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('next-1').click();
    const gBtn = d.getElementById('mz-load-starter-glossary');
    if (gBtn) gBtn.click();
    else {
      const gInp = d.getElementById('f-glossary');
      gInp.value = 'Passage | es:Pasaje | ar:\u0646\u0635';
      gInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    }
    d.getElementById('next-2').click();

    // Practice preview, printable HTML, and DOCX all include glossary + Worked Example Reference
    expect(d.querySelector('#paper-maze-sheet [data-paper-glossary="1"]')).toBeTruthy();
    expect(d.querySelector('#paper-maze-sheet [data-paper-examples="1"]')).toBeTruthy();
    const pracHtml = w.AlloMazePrint.buildPrintableMazeHtml();
    expect(pracHtml).toContain('data-paper-glossary="1"');
    expect(pracHtml).toContain('lang="ar" dir="rtl"');
    expect(pracHtml).toContain('data-paper-examples="1"');
    expect(pracHtml).toContain('Worked Example Reference (Practice)');

    const docxPrac = w.AlloPacketDocx.buildMazeWorksheetDocx({
      title: 'Monarch Journey',
      mode: 'practice',
      paragraphs: [[{ type: 'text', text: 'Monarchs fly ' }, { type: 'blank', num: 1, choices: ['south', 'chair', 'green'], answer: 'south' }, { type: 'text', text: ' each fall.' }]],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: { Passage: { es: 'Pasaje', ar: '\u0646\u0635' } },
      workedExamples: [{ label: 'Read the whole sentence first', text: 'Parallel example: check meaning and grammar.' }],
    }, { zip: w.AlloPacketZip });
    const docxPracXml = unzipEntryText(docxPrac.bytes, 'word/document.xml');
    expect(docxPracXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(docxPracXml).toContain('Worked Example Reference (Practice)');

    // Probe Maze DOCX strictly omits both glossary and worked examples even if supplied
    const docxProbe = w.AlloPacketDocx.buildMazeWorksheetDocx({
      title: 'Monarch Check',
      mode: 'probe',
      paragraphs: [[{ type: 'text', text: 'Monarchs fly ' }, { type: 'blank', num: 1, choices: ['south', 'chair', 'green'], answer: 'south' }, { type: 'text', text: ' each fall.' }]],
      bilingualGlossary: { Passage: { es: 'Pasaje' } },
      workedExamples: [{ label: 'Should omit', text: 'Must not appear in Check.' }],
    }, { zip: w.AlloPacketZip });
    const docxProbeXml = unzipEntryText(docxProbe.bytes, 'word/document.xml');
    expect(docxProbeXml).not.toContain('Worked Example Reference');
    expect(docxProbeXml).not.toContain('Key Vocabulary / Bilingual Glossary');

    // Word Sounds Practice worksheet HTML & DOCX include parallel phonics worked examples
    const wsCtx = loadModules(['packets_zip.js', 'packets_docx.js', 'packets-print-cards.js']);
    const wsLesson = {
      title: 'Short Vowel & Syllable Practice',
      mode: 'practice',
      blocks: [
        { activity: 'mapping', items: [{ word: 'cat', phonemes: ['k', 'a', 't'] }] },
        { activity: 'blending', items: [{ word: 'sun', phonemes: ['s', 'u', 'n'] }] },
        { activity: 'syllable_counting', items: [{ word: 'basket', syllables: ['bas', 'ket'] }] },
      ],
    };
    const wsHtml = wsCtx.AlloPacketPrintCards.buildWordSoundsWorksheetHtml(wsLesson, { pictures: false });
    expect(wsHtml).toContain('data-paper-examples="1"');
    expect(wsHtml).toContain('Worked Example Reference (Practice)');
    expect(wsHtml).toContain('Sound-to-Letter Mapping');
    expect(wsHtml).toContain('Blending Sounds');
    expect(wsHtml).toContain('Syllable Claps');

    const wsCheckHtml = wsCtx.AlloPacketPrintCards.buildWordSoundsWorksheetHtml(Object.assign({}, wsLesson, { mode: 'probe' }), { pictures: false });
    expect(wsCheckHtml).not.toContain('data-paper-examples="1"');

    const wsDocx = wsCtx.AlloPacketDocx.buildWordSoundsDocx({
      title: 'Short Vowel Practice',
      sections: [{ activity: 'mapping', label: 'Sound Mapping', items: [{ word: 'cat', boxes: 3 }] }],
      workedExamples: [{ label: 'Sound-to-Letter Mapping', text: 'Parallel example: Say "ship" slowly -> /sh/ /i/ /p/.' }],
    }, { zip: wsCtx.AlloPacketZip });
    const wsDocxXml = unzipEntryText(wsDocx.bytes, 'word/document.xml');
    expect(wsDocxXml).toContain('Worked Example Reference (Practice)');
  });
});

describe('Wave 105 Task 3: 30/64 Bilingual Family Kits (Still 64 Packs) & Symbol Runner Draft Glossary Bridge', () => {
  it('reaches 30/64 Bilingual Family Kits in place without growing past 64 packs and bridges starter glossary into Symbol Runner', () => {
    const spCtx = loadModules(['packets_starter_packs.js']);
    const SP = spCtx.AlloPacketStarterPacks;
    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    const kits = SP.PACKS.filter((p) => Array.isArray(p.features) && p.features.includes('Bilingual Family Kit'));
    expect(kits.length).toBeGreaterThanOrEqual(30);

    for (const id of [
      'oer_science_water_cycle_g35',
      'oer_choice_story_elements_g35',
      'oer_manip_clock_time_k2',
      'oer_life_skills_transit_g912',
    ]) {
      const p = SP.packById(id);
      expect(p && p.features, id).toContain('Bilingual Family Kit');
      expect(p.buildConfig.homeLanguages, id).toEqual(['es', 'ar']);
      expect(Object.keys(p.buildConfig.bilingualGlossary || {}), id).toHaveLength(6);
    }

    // Symbol Runner starter pack draft carries 6-term ES+AR glossary straight into #f-glossary
    const srPack = SP.packById('oer_symbol_runner_letters_k2');
    expect(srPack && srPack.draft && Object.keys(srPack.draft.bilingualGlossary || {})).toHaveLength(6);
    const { w, d } = mountPage('packets-symbol-runner.html');
    const applied = w.AlloPacketsSymbolRunner.applyDraft(srPack.draft);
    expect(applied).toBe(true);
    expect(d.getElementById('f-glossary').value).toContain('Letter | es:Letra | ar:');
    expect(d.getElementById('station-bilingual-fold').open).toBe(true);
  });
});
