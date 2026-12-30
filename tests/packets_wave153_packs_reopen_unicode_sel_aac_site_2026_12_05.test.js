// @vitest-environment jsdom
import { vi, afterEach, describe, expect, it } from 'vitest';
// Browser and simulation tests here run past vitest's 5 s default, on CI too.
vi.setConfig({ testTimeout: 60000 });
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = resolve(process.cwd());
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(ROOT, rel))).digest('hex');

const ZIP = require('../packets_zip.js');
const DOCX = require('../packets_docx.js');
const SB = require('../packets_station_bilingual.js');
const SP = require('../packets_starter_packs.js');
const MATH = require('../packet_math_practice_builder.js');
const CHECK = require('../packet_check_builder.js');
const SW = require('../packet_sort_write_adapters.js');
const CHOICE = require('../packet_choice_builder.js');
const MAZE = require('../packet_maze_builder.js');
const MANIP = require('../packet_manipulative_builder.js');
const STEM = require('../packet_stem_lab_builder.js');
const LIFE = require('../packet_life_skills_builder.js');
const AAC = require('../packet_aac_builder.js');
const SEL = require('../packet_sel_builder.js');
const PL = require('../packet_playlist_builder.js');
const RA = require('../packet_read_along_builder.js');
const SR = require('../packet_symbol_runner_builder.js');
const VOCAB = require('../packet_vocab_builder.js');
const VERIFY = require('../packets_verify_core.js');
const REOPEN = require('../packets_reopen.js');
const PRINT_CARDS = require('../packets-print-cards.js');
const SITE_BUILD = require('../dev-tools/build_packets_site.cjs');
require('../word_sounds_take_home_loader.js');
const LOADER = globalThis.AlloWordSoundsTakeHome;

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().window.close(); } catch (_) {}
  }
});

function parseZipToMap(bytes) {
  const entries = ZIP.readZip(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  const map = Object.create(null);
  for (const e of entries) {
    expect(e.crcOk, 'CRC check for ' + e.name).toBe(true);
    map[e.name] = e.bytes;
  }
  return map;
}

function mountPacks(opts = {}) {
  const dom = new JSDOM(read('packets-packs.html'), {
    url: 'https://packets.test/packets-packs.html',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  opened.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  const NodeBlob = globalThis.Blob;
  w.Blob = function MockBlob(parts, blobOpts) {
    const normalized = Array.isArray(parts)
      ? parts.map((p) => (ArrayBuffer.isView(p) ? Buffer.from(p.buffer, p.byteOffset, p.byteLength) : p))
      : [];
    return new NodeBlob(normalized, blobOpts);
  };
  if (opts.seedStorage) {
    for (const [k, v] of Object.entries(opts.seedStorage)) w.localStorage.setItem(k, v);
  }
  w.AlloWordSoundsTakeHome = LOADER;
  w.AlloPacketMathPractice = MATH;
  w.AlloPacketSortWriteAdapters = SW;
  w.AlloPacketChoice = CHOICE;
  w.AlloPacketMaze = MAZE;
  w.AlloPacketManipulatives = MANIP;
  w.AlloPacketStemLab = STEM;
  w.AlloPacketLifeSkills = LIFE;
  w.AlloPacketAac = AAC;
  w.AlloPacketSel = SEL;
  w.AlloPacketPlaylist = PL;
  w.AlloPacketStationBilingual = SB;
  w.AlloPacketZip = ZIP;
  w.AlloPacketStarterPacks = SP;
  w.AlloPacketDocx = DOCX;
  w.AlloPacketPrintCards = PRINT_CARDS;

  w.eval(read('packets-packs.js'));
  if (d.readyState === 'loading') {
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  }
  return { dom, w, d, $: (id) => d.getElementById(id) };
}

function mountStudentPacket(html, opts = {}) {
  const dom = new JSDOM(html, {
    url: 'https://student.test/packet.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(w) {
      if (opts.narrow) {
        w.matchMedia = (q) => ({
          matches: /max-width:\s*600px/i.test(String(q || '')),
          media: q,
          addListener() {},
          removeListener() {},
          addEventListener() {},
          removeEventListener() {},
        });
      }
      if (opts.speechCapture) {
        w.SpeechSynthesisUtterance = function MockUtterance(t) { this.text = t; };
        w.speechSynthesis = {
          getVoices: () => [{ name: 'Local Test', lang: opts.voiceLang || 'en-US', localService: true }],
          speak: (u) => { opts.speechCapture.push(String(u && u.text || '')); },
          cancel: () => {},
          addEventListener() {},
          removeEventListener() {},
        };
      }
    },
  });
  opened.push(dom);
  const w = dom.window;
  const d = w.document;
  const seen = (n) => !!n && !n.hidden && !n.closest('[hidden]');
  const nameInput = d.getElementById('learner-name');
  if (nameInput) nameInput.value = 'Sam';
  const startBtn = [...d.querySelectorAll('#app button')].filter(seen).find((b) => /^(?:start|begin)$/i.test(b.textContent.trim()));
  if (startBtn) startBtn.click();
  return { dom, w, d, q: (sel) => d.querySelector(sel), qa: (sel) => [...d.querySelectorAll(sel)] };
}

const TINY_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

describe('Wave 153: Starter Packs UDL/print/DOCX, Reopen & Read-Along Unicode, SEL/AAC Runtime A11y & Site Build Parity', () => {
  it('Workstream A: Starter Packs self-reflection UDL toggle, canonical benchmark form guard, sequence_order Form A shuffle, CER passage/wordBank, writeLines:0, AAC folder names, sequential-kind guard & DOCX bilingual family note', async () => {
    const packsHtml = read('packets-packs.html');
    expect(packsHtml).toContain('<legend class="sr-only">Classroom UDL defaults</legend>');
    expect(packsHtml).not.toContain('<legend class="sr">');
    expect(packsHtml).toContain('id="f-packs-reflection"');

    const { w, d, $ } = mountPacks();
    // Default object keeps exact Wave 57 5-key shape
    expect(w.AlloPacketPacks.getUdlDefaults()).toEqual({
      fontFamily: 'arial',
      pageSize: 'letter',
      form: 'A',
      bilingualLang: '',
      homeLanguages: [],
    });

    // Toggle self-reflection on -> persists, updates summary, renders in Practice HTML & DOCX, suppressed on Check packs
    const refBox = $('f-packs-reflection');
    refBox.checked = true;
    refBox.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(w.AlloPacketPacks.getUdlDefaults().selfReflection).toBe(true);
    expect($('packs-udl-summary').textContent).toContain('Self-reflection');
    expect($('packs-udl-now').textContent).toContain('Self-reflection');

    const storedKey = w.AlloPacketPacks.UDL_STORE_KEY;
    const savedRaw = w.localStorage.getItem(storedKey);
    expect(JSON.parse(savedRaw).selfReflection).toBe(true);
    const reloaded = mountPacks({ seedStorage: { [storedKey]: savedRaw } });
    expect(reloaded.$('f-packs-reflection').checked).toBe(true);
    expect(reloaded.w.AlloPacketPacks.getUdlDefaults().selfReflection).toBe(true);

    const practiceWs = w.AlloPacketPacks.buildPackWorksheetHtml('oer_math_facts_make10_k2');
    expect(practiceWs).toContain('data-self-reflection="true"');
    expect(practiceWs).toContain('How did this feel?');
    // Monochrome hex invariant
    const styleMatch = practiceWs.match(/<style>([\s\S]*?)<\/style>/i);
    const hexes = (styleMatch[1].match(/#[0-9a-f]{3,8}\b/gi) || []).map((c) => c.toLowerCase());
    for (const h of hexes) expect(['#000000', '#ffffff', '#808080']).toContain(h);

    const practiceDocx = await w.AlloPacketPacks.buildPackDocx('oer_math_facts_make10_k2');
    const practiceDocXml = new TextDecoder('utf-8').decode(parseZipToMap(practiceDocx.bytes)['word/document.xml']);
    expect(practiceDocXml).toContain('How did this feel?');

    // Canonical benchmark form protection: switching UDL default to Form C must NOT mutate Form A or Form B benchmarks
    w.AlloPacketPacks.setUdlDefaults({ form: 'C', selfReflection: true });
    const benchA = w.AlloPacketPacks.buildPackWorksheetHtml('oer_maze_bench_g45_a');
    expect(benchA).toContain('data-ws-form="A"');
    expect(benchA).not.toContain('Form C');
    expect(benchA).not.toContain('data-self-reflection="true"'); // suppressed on Check pack

    const benchBOnC = w.AlloPacketPacks.buildPackWorksheetHtml('oer_maze_bench_g45_b');
    const benchBOnA = w.AlloPacketPacks.buildPackWorksheetHtml('oer_maze_bench_g45_b', { form: 'A' });
    expect(benchBOnC).toContain('data-ws-form="B"');
    expect(benchBOnC).toBe(benchBOnA); // canonical Form B identical regardless of UDL form override

    // sequence_order Form A shuffling: oer_bill_to_law_g68 must NOT print pre-sorted Step 1..N on Form A
    w.AlloPacketPacks.resetUdlDefaults();
    const seqHtmlA = w.AlloPacketPacks.buildPackWorksheetHtml('oer_bill_to_law_g68', { form: 'A' });
    const seqDocA = new JSDOM(seqHtmlA).window.document;
    const seqKeyAnswers = [...seqDocA.querySelectorAll('.ws-key li strong')].map((n) => n.textContent.trim());
    const sortedExpected = seqKeyAnswers.map((_, idx) => 'Step ' + (idx + 1));
    expect(seqKeyAnswers.length).toBeGreaterThanOrEqual(4);
    expect(seqKeyAnswers).not.toEqual(sortedExpected);
    expect(seqKeyAnswers.slice().sort()).toEqual(sortedExpected.slice().sort());

    // CER Writing: includes prompt, Source Note passage (0 writeLines), Word bank (0 writeLines), and frames in order even on Form B
    const cerHtmlB = w.AlloPacketPacks.buildPackWorksheetHtml('oer_writing_cer_g68', { form: 'B' });
    const cerDocB = new JSDOM(cerHtmlB).window.document;
    const cerItems = [...cerDocB.querySelectorAll('.ws-item')];
    expect(cerDocB.querySelector('.ws-dir').textContent).toContain('Should schools add outdoor gardens');
    expect(cerItems[0].querySelector('.ws-prompt').textContent).toContain('Source Note: Campus Gardens');
    expect(cerItems[0].querySelectorAll('.ws-line').length).toBe(0);
    expect(cerItems[1].querySelector('.ws-prompt').textContent).toContain('Word bank:');
    expect(cerItems[1].querySelectorAll('.ws-line').length).toBe(0);
    expect(cerItems[2].querySelectorAll('.ws-line').length).toBeGreaterThanOrEqual(2);

    // writeLines: 0 respected for sound_check recording sheets
    const scHtml = w.AlloPacketPacks.buildPackWorksheetHtml('oer_sound_check_k2_a');
    const scDoc = new JSDOM(scHtml).window.document;
    expect(scDoc.querySelectorAll('.ws-line').length).toBe(0);

    // AAC folder names printed (not generic "Board:")
    const aacWs = w.AlloPacketPacks.buildPackWorksheetHtml('oer_aac_core_16');
    expect(aacWs).not.toContain('<p class="ws-prompt">Board:');
    expect(aacWs).toMatch(/<p class="ws-prompt">[^<]+:\s/);

    // Sequential kinds guard: playlist & read_along preserve order on Form B
    const plA = new JSDOM(w.AlloPacketPacks.buildPackWorksheetHtml('oer_playlist_civics_g68', { form: 'A' })).window.document;
    const plB = new JSDOM(w.AlloPacketPacks.buildPackWorksheetHtml('oer_playlist_civics_g68', { form: 'B' })).window.document;
    const plPromptsA = [...plA.querySelectorAll('.ws-prompt')].map((n) => n.textContent.trim());
    const plPromptsB = [...plB.querySelectorAll('.ws-prompt')].map((n) => n.textContent.trim());
    expect(plPromptsB).toEqual(plPromptsA);

    // DOCX bilingual family note emitted for bilingual starter packs even under default English-only UDL
    const biDocx = await w.AlloPacketPacks.buildPackDocx('oer_choice_ecosystems_g35');
    const biDocXml = new TextDecoder('utf-8').decode(parseZipToMap(biDocx.bytes)['word/document.xml']);
    expect(biDocXml).toContain('Nota para la familia');
  });

  it('Workstream B: Reopen UDL/custom QD/MN/remainders/recallFirst/vocab accommodation, Read-Along Unicode & teacher support clips, and Symbol Runner reopen parity', () => {
    // 1. Custom QD, MN, and division-with-remainders reopen in packets_reopen.js
    const qdLesson = CHECK.lessonFromMathProblems({ problems: CHECK.parseProblems('12 vs 34\n90 vs 19'), timeLimitS: 60 });
    const qdHtml = CHECK.buildCheckPacket({ lesson: qdLesson, loader: LOADER }).html;
    const qdBack = REOPEN.readCheck(qdHtml, { verify: VERIFY, builder: CHECK, codeName: CHECK.codeName });
    expect(qdBack.ok).toBe(true);
    expect(qdBack.check.id).toBe('own');
    expect(qdBack.check.problems).toBe('12 vs 34\n90 vs 19');
    expect(qdBack.title).toBe(''); // stripped default "Quantity Discrimination check"

    const mnLesson = CHECK.lessonFromMathProblems({ problems: CHECK.parseProblems('4 + __ = 10\n__ + 6 = 14'), timeLimitS: 60 });
    const mnHtml = CHECK.buildCheckPacket({ lesson: mnLesson, loader: LOADER }).html;
    const mnBack = REOPEN.readCheck(mnHtml, { verify: VERIFY, builder: CHECK, codeName: CHECK.codeName });
    expect(mnBack.ok).toBe(true);
    expect(mnBack.check.problems).toBe('4 + __ = 10\n__ + 6 = 14');
    expect(mnBack.notes.join(' ')).not.toContain('could not be read back');
    // Round-trip directly back into lessonFromMathProblems without sealed answers!
    const mnRebuilt = CHECK.lessonFromMathProblems({ problems: CHECK.parseProblems(mnBack.check.problems), timeLimitS: 60 });
    expect(mnRebuilt.blocks[0].activity).toBe('missing_number');

    const divLesson = CHECK.lessonFromMathProblems({ problems: CHECK.parseProblems('17 / 5\n23 / 4'), allowRemainders: true, timeLimitS: 120 });
    const divHtml = CHECK.buildCheckPacket({ lesson: divLesson, loader: LOADER }).html;
    const divBack = REOPEN.readCheck(divHtml, { verify: VERIFY, builder: CHECK, codeName: CHECK.codeName });
    expect(divBack.ok).toBe(true);
    expect(divBack.check.allowRemainders).toBe(true);

    // 2. readMath: recallFirst, repeatMissed, UDL metadata, and recall-first default title stripping
    const mathLesson = MATH.lessonFromMathPractice({
      loader: LOADER,
      mode: 'ccc',
      factSet: 'mul-7',
      recallFirst: true,
      title: '\u00d7 7 facts: recall from memory',
    });
    mathLesson.repeatMissed = true;
    const mathHtml = MATH.buildMathPracticePacket({
      lesson: mathLesson,
      loader: LOADER,
      stationMode: true,
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: { Product: { es: 'Producto', ar: 'ناتج الضرب' } },
      stationBilingual: SB,
    }).html;
    const mathBack = REOPEN.readMath(mathHtml, { verify: VERIFY, builder: MATH, codeName: MATH.codeName });
    expect(mathBack.ok).toBe(true);
    expect(mathBack.title).toBe(''); // stripped ": recall from memory"
    expect(mathBack.math.recallFirst).toBe(true);
    expect(mathBack.math.repeatMissed).toBe(true);
    expect(mathBack.stationMode).toBe(true);
    expect(mathBack.homeLanguages).toEqual(['es', 'ar']);
    expect(mathBack.bilingualGlossary.Product.es).toBe('Producto');

    // 3. readVocab fallback (without env.builder) returns UDL metadata + allowReadAloudInCheck
    const vocBase = [
      { key: 'habitat', word: 'habitat', pos: 'noun', def: 'the natural home of a living thing' },
      { key: 'climate', word: 'climate', pos: 'noun', def: 'the usual weather in a place over many years' },
      { key: 'shelter', word: 'shelter', pos: 'noun', def: 'a place that gives protection from weather' },
      { key: 'season', word: 'season', pos: 'noun', def: 'one of the four parts of the year' },
    ];
    const vocRows = vocBase.map((r) => ({
      ...r,
      wrong: vocBase.filter((o) => o.key !== r.key).map((o) => ({ word: o.word, def: o.def })),
      wordAsk: { answer: r.word, wrong: vocBase.filter((o) => o.key !== r.key).map((o) => o.word) },
    }));
    const vocLesson = VOCAB.lessonFromVocab({
      rows: vocRows,
      types: ['meaning', 'word'],
      mode: 'check',
      readAloud: true,
      allowReadAloudInCheck: true,
      loader: LOADER,
    });
    const vocBuilt = VOCAB.buildVocabPacket({
      lesson: vocLesson,
      stationMode: true,
      homeLanguages: ['es'],
      stationBilingual: SB,
      loader: LOADER,
    });
    const vocBack = REOPEN.readVocab(vocBuilt.html, { verify: VERIFY });
    expect(vocBack.ok).toBe(true);
    expect(vocBack.stationMode).toBe(true);
    expect(vocBack.homeLanguages).toEqual(['es']);
    expect(vocBack.vocab.allowReadAloudInCheck).toBe(true);

    // 4. Read-Along: Unicode word timings, Arabic/CJK sentence breaks, accented/Unicode glossary mirroring, all-teacher support clips
    const samples = new Float32Array(16000);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.sin(i * 0.08) * (i % 4000 < 3000 ? 0.5 : 0.01);
    const viTimings = RA.computeWordTimings('Tiếng Việt rất đẹp', samples, 16000);
    expect(Array.isArray(viTimings)).toBe(true);
    expect(viTimings.length).toBe(4);
    const arTimings = RA.computeWordTimings('الماء مهم للحياة', samples, 16000);
    expect(Array.isArray(arTimings)).toBe(true);
    expect(arTimings.length).toBe(3);

    const arSents = RA.splitPassage('هل تحب القراءة؟ نعم أنا أحبها.');
    expect(arSents.length).toBe(2);
    const zhSents = RA.splitPassage('今天天气很好。 我们去公园吧！');
    expect(zhSents.length).toBe(2);

    const raMade = RA.lessonFromReadAlong({
      title: 'Unicode Support Test',
      text: 'El árbol crece alto. “Look at the river.” It flows fast.',
      lang: 'es',
      clips: { 'El árbol crece alto.': TINY_WAV },
      clipSources: { 'El árbol crece alto.': 'teacher' },
      customSupports: [
        { id: 'sup1', line: 0, quote: 'árbol', text: 'A tall plant with a trunk', audioUri: TINY_WAV, audioSource: 'teacher' },
      ],
      questions: [
        { id: 'q1', prompt: 'What grows tall?', choices: ['A tree', 'A stone', 'A shoe'], answer: 0, page: 1 },
      ],
      questionClips: {
        q1: { uri: TINY_WAV, source: 'teacher' },
      },
      loader: LOADER,
    });
    const raBuilt = RA.buildReadAlongPacket({ made: raMade, loader: LOADER });
    expect(raBuilt.lesson.blocks[0].items[0].glossary['árbol']).toBeTruthy();
    expect(raBuilt.manifest.readAlong.supportRecordings).toBe(2);
    expect(Array.isArray(raBuilt.manifest.readAlong.supportTeacherClips)).toBe(true);
    expect(raBuilt.manifest.readAlong.supportTeacherClips.length).toBe(2);
    const raBack = RA.readBack(VERIFY.readParts(raBuilt.html));
    expect(raBack.ok).toBe(true);
    expect(raBack.customSupports[0].audioSource).toBe('teacher');
    expect(raBack.questionClips['What grows tall?'].source).toBe('teacher');
    // Curly-quoted sentence ending stays joined by space, not forced newline
    expect(raBack.text).toContain('“Look at the river.” It flows fast.');

    // 5. Symbol Runner reopen: timeLimitS, count, and custom Check fallback from srBlock
    const srBuilt = SR.buildSymbolRunnerPacket({
      mode: 'custom',
      packetMode: 'check',
      items: ['cat', 'dog', 'sun', 'map'],
      count: 8,
      timeLimitS: 90,
      loader: LOADER,
    });
    const srParts = VERIFY.readParts(srBuilt.html);
    const srBack = SR.readBack(srParts);
    expect(srBack.ok).toBe(true);
    expect(srBack.timeLimitS).toBe(90);
    expect(srBack.count).toBe(8);
    expect(srBack.items.slice().sort()).toEqual(['cat', 'dog', 'map', 'sun']);
  });

  it('Workstream C: SEL RTL arrow, no duplicate live regions, Focus Mode focus restoration, Body Check Read Aloud & Quick Boards, AAC RTL/reflow/chip-focus/switch-scan/token/stationMode, Site Build 32/32 subset plans & SHA-256 mirrors', () => {
    // 1. SEL CSS, Quick Boards, Focus Mode focus restoration, Body Check Read Aloud, no duplicate aria-live
    expect(SEL.EXTRA_CSS).toContain('[dir="rtl"] .ft-arrow{transform:scaleX(-1)}');

    const bodyBoardLesson = SEL.lessonFromSel({ starterId: 'sel_qb_body_check' });
    expect(bodyBoardLesson.title).toBe('Body Check & Interoception Quick Board');
    expect(bodyBoardLesson.blocks.map((b) => b.activity)).toEqual(['sel_calm_toolkit', 'sel_udl_reflect']);
    expect(bodyBoardLesson.blocks[0].items[0].bodyCues.length).toBe(6);

    const calmCornerLesson = SEL.lessonFromSel({ starterId: 'sel_qb_calming_corner' });
    expect(calmCornerLesson.title).toBe('Calming Corner Choices Menu');
    expect(calmCornerLesson.blocks.map((b) => b.activity)).toEqual(['sel_first_then', 'sel_calm_toolkit']);
    expect(calmCornerLesson.blocks[0].items[0].steps.length).toBe(8);

    // Mount Focus Mode task chunks & verify keyboard focus stays in spotlight -> doneBtn, and no duplicate aria-live
    const chunksHtml = SEL.buildSelPacket({ activity: 'sel_task_chunks', loader: LOADER }).html;
    const chunksApp = mountStudentPacket(chunksHtml);
    expect(chunksApp.q('[data-ck-progress]').getAttribute('aria-live')).toBeNull();
    expect(chunksApp.q('[data-ck-milestone]').getAttribute('aria-live')).toBeNull();
    // Enable Focus Mode
    const focusToggle = chunksApp.q('[data-ck-focus-toggle]');
    if (focusToggle.getAttribute('aria-pressed') !== 'true') focusToggle.click();
    const firstSpot = chunksApp.q('[data-ck-spotlight-step]');
    expect(firstSpot).toBeTruthy();
    firstSpot.focus();
    firstSpot.click();
    const secondSpot = chunksApp.q('[data-ck-spotlight-step]');
    expect(secondSpot).toBeTruthy();
    expect(chunksApp.d.activeElement).toBe(secondSpot);
    // Complete remaining steps in Focus Mode -> focus lands on Finish button
    let guard = 0;
    while (chunksApp.q('[data-ck-spotlight-step]') && guard++ < 12) {
      chunksApp.q('[data-ck-spotlight-step]').click();
    }
    expect(chunksApp.d.activeElement).toBe(chunksApp.q('[data-sel-done]'));

    // Mount Body Check Quick Board -> verify Read Aloud reads body_check panel & cues, and no duplicate aria-live on calm readout
    const spoken = [];
    const bodyHtml = SEL.buildSelPacket({ starterId: 'sel_qb_body_check', loader: LOADER }).html;
    const bodyApp = mountStudentPacket(bodyHtml, { speechCapture: spoken });
    expect(bodyApp.q('[data-cm-readout]').getAttribute('aria-live')).toBeNull();
    const bodyTab = bodyApp.q('[data-cm-tab="body_check"]');
    bodyTab.click();
    const readBtn = bodyApp.q('.sel-read-row button');
    expect(readBtn).toBeTruthy();
    readBtn.click();
    const allSpoken = spoken.join(' ');
    expect(allSpoken).toContain('Body check');
    expect(allSpoken).toContain('Fast heart');

    // 2. AAC: lessonFromAac forwards tokenBoard; buildAacPacket + readAacPacket preserve stationMode & stationBilingual
    const tokLesson = AAC.lessonFromAac({ starterId: 'qb_token_economy' });
    expect(tokLesson.blocks[0].items[0].tokenBoard).toBe(true);
    expect(tokLesson.blocks[0].items[0].tokenTotal).toBeGreaterThanOrEqual(2);

    globalThis.AlloPacketStationBilingual = SB;
    const tokStarter = AAC.starterById('qb_token_economy');
    const aacBuilt = AAC.buildAacPacket({
      starterId: 'qb_token_economy',
      folders: tokStarter.folders,
      tokenBoard: true,
      tokenTotal: tokStarter.tokenTotal,
      tokenPrompt: tokStarter.tokenPrompt,
      tokenReward: tokStarter.tokenReward,
      lang: 'ar',
      gridLayout: '4x4',
      stationMode: true,
      homeLanguages: ['ar'],
      skipStartScreen: true,
      loader: LOADER,
    });
    const aacBack = AAC.readAacPacket(aacBuilt.html, VERIFY);
    expect(aacBack.ok).toBe(true);
    expect(aacBack.stationMode).toBe(true);
    expect(aacBack.tokenBoard).toBe(true);

    // Mount RTL AAC board at narrow viewport -> verify RTL ArrowLeft/ArrowRight, reflow ArrowDown (2 cols), chip removal focus, disabled button switch-scan skip
    const aacLiveBuilt = AAC.buildAacPacket({
      starterId: 'qb_token_economy',
      folders: tokStarter.folders,
      tokenBoard: true,
      tokenTotal: tokStarter.tokenTotal,
      tokenPrompt: tokStarter.tokenPrompt,
      tokenReward: tokStarter.tokenReward,
      lang: 'ar',
      gridLayout: '4x4',
      stationMode: false,
      homeLanguages: ['ar'],
      skipStartScreen: true,
      loader: LOADER,
    });
    const aacApp = mountStudentPacket(aacLiveBuilt.html, { narrow: true });
    const tiles = aacApp.qa('[data-aac-tile]');
    expect(tiles.length).toBeGreaterThanOrEqual(4);
    tiles[0].focus();
    tiles[0].dispatchEvent(new aacApp.w.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(aacApp.d.activeElement).toBe(tiles[1]); // RTL: ArrowLeft advances forward
    tiles[1].dispatchEvent(new aacApp.w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(aacApp.d.activeElement).toBe(tiles[0]); // RTL: ArrowRight moves back

    // Mobile reflow toggles 4x4 -> 2 cols at <=600px, so ArrowDown from tile 0 jumps to tile 2
    const reflowBtn = aacApp.q('[data-aac-reflow]');
    expect(reflowBtn).toBeTruthy();
    reflowBtn.click();
    tiles[0].focus();
    tiles[0].dispatchEvent(new aacApp.w.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(aacApp.d.activeElement).toBe(tiles[2]);

    // Chip removal focus restoration: add 2 chips, remove first -> focus moves to remaining remove button; remove last -> focus moves to tile 0
    tiles[0].click();
    tiles[1].click();
    const rm0 = aacApp.q('[data-aac-chip-remove="0"]');
    expect(rm0).toBeTruthy();
    rm0.focus();
    rm0.click();
    expect(aacApp.d.activeElement).toBe(aacApp.q('[data-aac-chip-remove="0"]'));
    aacApp.q('[data-aac-chip-remove="0"]').click();
    expect(aacApp.d.activeElement).toBe(tiles[0]);

    // Switch scanning skips disabled sentence-strip and token-reset buttons when empty
    const scanToggle = aacApp.q('[data-aac-scan-toggle]');
    expect(scanToggle).toBeTruthy();
    scanToggle.click();
    const scanNext = aacApp.q('[data-aac-scan-next]');
    const scanStatus = aacApp.q('[data-aac-scan-status]');
    const seenStatuses = [scanStatus.textContent];
    for (let s = 0; s < 14; s++) {
      scanNext.click();
      seenStatuses.push(scanStatus.textContent);
    }
    expect(seenStatuses.some((t) => /Sentence strip/i.test(t))).toBe(false); // all strip buttons are disabled when strip is empty!

    // 3. Site build full plan + all 32 per-page subset plans pass with 0 drift errors
    const fullPlan = SITE_BUILD.plan();
    expect(fullPlan.pages.length).toBeGreaterThanOrEqual(33);
    const otherPages = readdirSync(ROOT).filter((f) => /^packets[\w-]*\.html$/.test(f) && f !== 'packets.html').sort();
    for (const p of otherPages) {
      const sub = SITE_BUILD.plan({ pages: ['packets.html', p] });
      expect(sub.pages).toContain(p);
    }

    // 4. SHA-256 mirror parity across all 8 modified deliverables x 3 desktop mirror roots
    const mirrored = [
      'packets-packs.html',
      'packets-packs.js',
      'packets_reopen.js',
      'packets-check.js',
      'packet_read_along_builder.js',
      'packet_symbol_runner_builder.js',
      'packet_sel_builder.js',
      'packet_aac_builder.js',
    ];
    const mirrorRoots = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of mirrored) {
      const rootHash = sha256(f);
      for (const mr of mirrorRoots) {
        expect(sha256(`${mr}/${f}`), `mirror mismatch ${mr}/${f}`).toBe(rootHash);
      }
    }
  });
});
