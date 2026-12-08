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

describe('Wave 104 Task 1: Math Fact Practice Explicit Strategy Worked Examples (Runtime, HTML & DOCX)', () => {
  it('toggles Practice-only parallel worked examples in math_ccc/math_rehearsal, logs workedExample support, and renders Practice HTML/DOCX while omitting on timed Checks', () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packet_math_practice_builder.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets_docx.js',
    ]);
    const TH = ctx.AlloWordSoundsTakeHome;
    const MP = ctx.AlloPacketMathPractice;
    const CCC = TH.CHECK_ADAPTERS.math_ccc;
    const REH = TH.CHECK_ADAPTERS.math_rehearsal;

    // Parity invariant: math_ccc and math_rehearsal render() remain identical apart from label prefix
    const normRender = (a, id) => a.render.toString().split(id + '_').join('X_');
    expect(normRender(CCC, 'math_ccc')).toBe(normRender(REH, 'math_rehearsal'));

    // Build real Cover, Copy, Compare packet and play in JSDOM
    const built = MP.buildMathPracticePacket({
      lesson: MP.lessonFromMathPractice({ loader: TH, mode: 'ccc', facts: '8 + 5, 7 x 8' }),
      loader: TH,
    });
    const saved = [];
    const dom = new JSDOM(built.html, {
      url: 'https://packet.test/math.html',
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      beforeParse(w) {
        w.Blob = class { constructor(parts, opts) { this.body = parts.join(''); this.type = opts && opts.type; } };
        w.URL.createObjectURL = (b) => { saved.push(b); return 'blob:res'; };
        w.URL.revokeObjectURL = () => {};
        w.HTMLAnchorElement.prototype.click = () => {};
      },
    });
    openWindows.push(dom.window);
    const d = dom.window.document;
    d.getElementById('learner-name').value = 'MapleFox4';
    [...d.querySelectorAll('#app button')].find((b) => b.textContent === 'Start').click();

    const exBtn = d.querySelector('[data-mf-example-btn]');
    const exBox = d.querySelector('[data-mf-example]');
    expect(exBtn && exBox).toBeTruthy();
    expect(exBox.hidden).toBe(true);
    exBtn.click();
    expect(exBox.hidden).toBe(false);
    expect(exBox.textContent).toContain('Parallel example');
    expect(exBox.textContent).not.toContain('8 + 5 = 13'); // parallel example, does not give away current item!

    // Finish card 1 & card 2 and verify JSON results log workedExample
    d.querySelector('[data-cover]').click();
    ['1', '3', 'next'].forEach((k) => d.querySelector(`[data-key="${k}"]`).click());
    [...d.querySelectorAll('#app button')].find((b) => b.textContent === 'Next').click();
    d.querySelector('[data-cover]').click();
    ['5', '6', 'next'].forEach((k) => d.querySelector(`[data-key="${k}"]`).click());
    [...d.querySelectorAll('#app button')].find((b) => b.textContent === 'See my results').click();
    d.querySelector('[data-save-json]').click();
    const resJson = JSON.parse(saved[saved.length - 1].body);
    expect(resJson.items[0].supports && resJson.items[0].supports.workedExample).toBe(1);

    // Printable HTML & DOCX Practice worksheets include Worked Example Reference
    const { w } = mountPage('packets-math-practice.html', { extraScripts: ['packets_docx.js'] });
    const facts = [{ a: 8, b: 5, op: 'add' }, { a: 7, b: 8, op: 'mul' }];
    const wsHtml = w.AlloMathWorksheet.buildMathWorksheetHtml({
      title: 'Fact Practice',
      facts,
      scaffolded: true,
    });
    expect(wsHtml).toContain('data-paper-examples="1"');
    expect(wsHtml).toContain('Worked Example Reference (Practice)');

    const examples = w.AlloMathWorksheet.workedExamplesForMathFacts(facts);
    expect(examples.length).toBeGreaterThanOrEqual(2);
    const pracDocx = w.AlloPacketDocx.buildMathWorksheetDocx({
      title: 'Fact Practice',
      facts,
      workedExamples: examples,
    }, { zip: w.AlloPacketZip });
    const pracXml = unzipEntryText(pracDocx.bytes, 'word/document.xml');
    expect(pracXml).toContain('Worked Example Reference (Practice)');

    // Timed Math Check DOCX strictly omits worked examples even if passed
    const checkDocx = w.AlloPacketDocx.buildMathWorksheetDocx({
      title: 'Timed Math Check',
      facts,
      timeLimitSeconds: 120,
      workedExamples: examples,
    }, { zip: w.AlloPacketZip });
    const checkXml = unzipEntryText(checkDocx.bytes, 'word/document.xml');
    expect(checkXml).not.toContain('Worked Example Reference');
  });
});

describe('Wave 104 Task 2: Symbol Runner 13/13 Bilingual Glossary Parity & Vocab Frayer Model Glossary Parity', () => {
  it('loads starter glossary in Symbol Runner, persists via build/reopen, renders in all 3 print sheets & DOCX, omits in Check mode, and injects glossary into Vocab Frayer HTML & DOCX', () => {
    const { w, d } = mountPage('packets-symbol-runner.html', { extraScripts: ['packets_docx.js'] });
    const glossBtn = d.getElementById('sr-load-starter-glossary');
    const glossInp = d.getElementById('f-glossary');
    expect(glossBtn && glossInp).toBeTruthy();

    glossBtn.click();
    expect(glossInp.value).toContain('Letter | es:Letra | ar:');

    // All 3 printable HTML sheets include RTL-aware bilingual glossary in Practice mode
    const ranHtml = w.AlloPacketsSymbolRunner.buildPrintableRanHtml();
    const cardsHtml = w.AlloPacketsSymbolRunner.buildPrintableCardsHtml();
    const cccHtml = w.AlloPacketsSymbolRunner.buildPrintableCccHtml();
    for (const [name, html] of [['RAN', ranHtml], ['Cards', cardsHtml], ['CCC', cccHtml]]) {
      expect(html, name).toContain('data-paper-glossary="1"');
      expect(html, name).toContain('lang="ar" dir="rtl"');
    }

    // DOCX payload and built DOCX include Key Vocabulary / Bilingual Glossary
    const srPayload = w.AlloPacketsSymbolRunner.buildSymbolRunnerDocxPayload();
    expect(srPayload.bilingualGlossary && srPayload.bilingualGlossary.Letter).toBeTruthy();
    const srDocx = w.AlloPacketDocx.buildSymbolRunnerDocx(srPayload, { zip: w.AlloPacketZip });
    const srXml = unzipEntryText(srDocx.bytes, 'word/document.xml');
    expect(srXml).toContain('Key Vocabulary / Bilingual Glossary');

    // Builder round-trip in Practice vs strict omission in Check mode
    const builtPractice = w.AlloPacketSymbolRunner.buildSymbolRunnerPacket({
      loader: w.AlloWordSoundsTakeHome,
      mode: 'confusable_letters',
      packetMode: 'practice',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: srPayload.bilingualGlossary,
      stationBilingual: w.AlloPacketStationBilingual,
    });
    const backPrac = w.AlloPacketSymbolRunner.readBack(w.AlloPacketVerify.readParts(builtPractice.html));
    expect(backPrac.bilingualGlossary && backPrac.bilingualGlossary.Letter && backPrac.bilingualGlossary.Letter.es).toBe('Letra');

    const builtCheck = w.AlloPacketSymbolRunner.buildSymbolRunnerPacket({
      loader: w.AlloWordSoundsTakeHome,
      mode: 'confusable_letters',
      packetMode: 'check',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: srPayload.bilingualGlossary,
      stationBilingual: w.AlloPacketStationBilingual,
    });
    const backCheck = w.AlloPacketSymbolRunner.readBack(w.AlloPacketVerify.readParts(builtCheck.html));
    expect(Object.keys(backCheck.bilingualGlossary || {})).toHaveLength(0);

    // Switching Symbol Runner UI to Check hides glossary block and omits from print
    const chkRadio = d.querySelector('input[name="sr-packet-mode"][value="check"]');
    chkRadio.checked = true;
    chkRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.getElementById('sr-glossary-block').hidden).toBe(true);
    expect(w.AlloPacketsSymbolRunner.buildPrintableRanHtml()).not.toContain('data-paper-glossary="1"');

    // Vocabulary Frayer Model HTML & DOCX glossary parity
    const vCtx = loadModules(['packets_zip.js', 'packets_docx.js', 'packets-print-cards.js']);
    const glossary = { Habitat: { es: 'H\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' } };
    const frayerHtml = vCtx.AlloPacketPrintCards.buildVocabFrayerHtml({
      title: 'Ecosystem Words',
      entries: [{ word: 'Habitat', meaning: 'The natural home of a living thing.', example: 'A pond is a frog habitat.' }],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: glossary,
    }, { bilingualLang: 'es', homeLanguages: ['es', 'ar'], bilingualGlossary: glossary });
    expect(frayerHtml).toContain('class="ws-glossary"');
    expect(frayerHtml).toContain('dir="rtl"');

    const frayerDocx = vCtx.AlloPacketDocx.buildVocabFrayerDocx({
      title: 'Ecosystem Words',
      words: [{ word: 'Habitat', definition: 'The natural home of a living thing.', example: 'A pond is a frog habitat.' }],
      bilingualLang: 'es',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: glossary,
    }, { zip: vCtx.AlloPacketZip });
    const frayerXml = unzipEntryText(frayerDocx.bytes, 'word/document.xml');
    expect(frayerXml).toContain('Key Vocabulary / Bilingual Glossary');
  });
});

describe('Wave 104 Task 3: Unit Playlist Passport Worked Examples & 26/64 Bilingual Family Kits (Still 64 Packs)', () => {
  it('renders Practice-only stage worked examples and glossary in Playlist Passport HTML & DOCX while skipping Check stages, and verifies 26/64 Bilingual Family Kits', async () => {
    const { w, d } = mountPage('packets-playlist.html', {
      extraScripts: [
        'packets_zip.js',
        'packets_docx.js',
        'packet_sort_write_adapters.js',
        'packet_choice_builder.js',
        'packet_stem_lab_builder.js',
        'packet_sel_builder.js',
      ],
    });
    d.getElementById('next-1').click();
    const glossInp = d.getElementById('f-glossary');
    expect(glossInp).toBeTruthy();
    glossInp.value = 'Matter | es:Materia | ar:\u0645\u0627\u062f\u0629\nSolid | es:S\u00f3lido | ar:\u0635\u0644\u0628';
    glossInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    d.getElementById('next-2').click();

    const sheet = d.getElementById('paper-pl-sheet');
    expect(sheet.querySelector('[data-paper-glossary="1"]')).toBeTruthy();
    expect(sheet.querySelector('[data-paper-examples="1"]')).toBeTruthy();

    const passportHtml = w.AlloPlaylistPrint.buildPrintablePassportHtml();
    expect(passportHtml).toContain('data-paper-glossary="1"');
    expect(passportHtml).toContain('lang="ar" dir="rtl"');
    expect(passportHtml).toContain('data-paper-examples="1"');
    expect(passportHtml).toContain('Worked Example Reference (Practice)');

    const plPayload = w.AlloPlaylistPrint.buildDocxPayload();
    expect(Array.isArray(plPayload.workedExamples) && plPayload.workedExamples.length).toBeGreaterThan(0);
    const plDocx = w.AlloPacketDocx.buildPlaylistPassportDocx(plPayload, { zip: w.AlloPacketZip });
    const plXml = unzipEntryText(plDocx.bytes, 'word/document.xml');
    expect(plXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(plXml).toContain('Worked Example Reference (Practice)');

    // Check-only stage is strictly excluded from worked-example collection
    const checkOnlyRes = {
      stages: [{ label: 'Timed Maze Check', mode: 'probe', activity: 'maze_reading' }],
      lesson: {
        blocks: [
          { activity: 'playlist_roadmap', items: [] },
          { activity: 'maze_reading', items: [{ word: 'q1', workedExample: 'Should never appear' }] },
        ],
      },
    };
    expect(w.AlloPlaylistPrint.collectPlaylistWorkedExamples(checkOnlyRes)).toEqual([]);

    // Starter Pack Library stays crisp at 64 packs and grows to 26/64 Bilingual Family Kits
    const packsPage = mountPage('packets-packs.html', {
      extraScripts: [
        'packets_zip.js',
        'packets_docx.js',
        'packet_math_practice_builder.js',
        'packet_manipulative_builder.js',
        'packet_stem_lab_builder.js',
        'packet_sel_builder.js',
      ],
    });
    const SP = packsPage.w.AlloPacketStarterPacks;
    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    const kits = SP.PACKS.filter((p) => Array.isArray(p.features) && p.features.includes('Bilingual Family Kit'));
    expect(kits.length).toBeGreaterThanOrEqual(26);
    for (const id of ['oer_math_facts_mul3_g35', 'oer_manip_balance_g68', 'oer_stem_data_g68', 'oer_sel_ef_toolkit']) {
      const p = SP.packById(id);
      expect(p && p.features, id).toContain('Bilingual Family Kit');
      expect(p.buildConfig.homeLanguages, id).toEqual(['es', 'ar']);
      expect(Object.keys(p.buildConfig.bilingualGlossary || {}), id).toHaveLength(6);
    }

    // Math Fact Practice Starter Pack HTML & DOCX now carry both RTL glossary and Practice worked examples
    const mulHtml = packsPage.w.AlloPacketPacks.buildPackWorksheetHtml('oer_math_facts_mul3_g35');
    expect(mulHtml).toContain('data-paper-examples="1"');
    expect(mulHtml).toContain('lang="ar" dir="rtl"');
    const mulDocx = await packsPage.w.AlloPacketPacks.buildPackDocx('oer_math_facts_mul3_g35');
    const mulXml = unzipEntryText(mulDocx.bytes, 'word/document.xml');
    expect(mulXml).toContain('Worked Example Reference (Practice)');
    expect(mulXml).toContain('Key Vocabulary / Bilingual Glossary');
  });
});
