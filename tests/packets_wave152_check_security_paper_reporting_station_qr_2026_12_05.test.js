// Wave 152 (2026-12-05): Check-Mode Security, Builder Integrity, Timed Math Paper Reporting,
// UDL Telemetry Hygiene, Literacy CBM Follow-Up Handoffs, Station Mode Kiosk Safety,
// Sealed QR Save Guard, Open Shelf Privacy & Feedback Parity.
import { describe, it, expect, afterAll } from 'vitest';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(readFileSync(path.join(ROOT, rel))).digest('hex');

const openWindows = [];
afterAll(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function listZipEntries(rawBytes) {
  const buf = Buffer.isBuffer(rawBytes) ? rawBytes : Buffer.from(rawBytes);
  const out = {};
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65558); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) return out;
  const count = buf.readUInt16LE(eocd + 10);
  let ptr = buf.readUInt32LE(eocd + 16);
  for (let i = 0; i < count && ptr + 46 <= buf.length; i++) {
    if (buf.readUInt32LE(ptr) !== 0x02014b50) break;
    const method = buf.readUInt16LE(ptr + 10);
    const compSize = buf.readUInt32LE(ptr + 20);
    const nameLen = buf.readUInt16LE(ptr + 28);
    const extraLen = buf.readUInt16LE(ptr + 30);
    const commentLen = buf.readUInt16LE(ptr + 32);
    const lfhOff = buf.readUInt32LE(ptr + 42);
    const name = buf.slice(ptr + 46, ptr + 46 + nameLen).toString('utf8');
    const lNameLen = buf.readUInt16LE(lfhOff + 26);
    const lExtraLen = buf.readUInt16LE(lfhOff + 28);
    const dataStart = lfhOff + 30 + lNameLen + lExtraLen;
    const raw = buf.slice(dataStart, dataStart + compSize);
    out[name] = method === 8 ? zlib.inflateRawSync(raw) : raw;
    ptr += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

function loadTakeHomeLoader() {
  const g = { crypto: globalThis.crypto };
  g.window = g;
  const wsCore = new Function('window', read('word_sounds_core.js') + '\nreturn typeof createWordSoundsCore === "function" ? createWordSoundsCore() : (typeof WS_CORE !== "undefined" ? WS_CORE : null);').call(g, g);
  g.WS_CORE = wsCore;
  new Function('window', read('word_sounds_take_home_loader.js')).call(g, g);
  g.AlloWordSoundsTakeHome._wsCore = wsCore;
  return g.AlloWordSoundsTakeHome;
}

async function mountPage(htmlFile, { url, storage = {}, hash = '', preload = [], skipScripts = [], beforeParse } = {}) {
  const html = read(htmlFile);
  const fullUrl = url || ('https://packets.test/' + htmlFile + hash);
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: fullUrl });
  const w = dom.window;
  const d = w.document;
  openWindows.push(w);
  if (d.readyState === 'loading') {
    await new Promise((resolve) => d.addEventListener('DOMContentLoaded', resolve, { once: true }));
  }
  for (const [k, v] of Object.entries(storage)) {
    w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  }
  const downloads = [];
  const blobs = new Map();
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    const id = 'blob:w152-' + (++seq);
    blobs.set(id, blob);
    return id;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    const blob = blobs.get(this.href) || null;
    downloads.push({ download: this.download, href: this.href, blob });
  };
  if (typeof beforeParse === 'function') beforeParse(w, d);
  for (const extra of preload) w.eval(read(extra));
  const skips = new Set(skipScripts);
  for (const s of d.querySelectorAll('script[src]')) {
    const src = s.getAttribute('src');
    if (skips.has(src)) continue;
    w.eval(read(src));
  }
  return { w, d, downloads, blobs };
}

async function blobBytes(blob) {
  if (!blob) return Buffer.alloc(0);
  if (typeof blob.arrayBuffer === 'function') return Buffer.from(await blob.arrayBuffer());
  return Buffer.from(String(blob));
}

const flush = (n = 4) => new Promise((resolve) => {
  let left = n;
  const tick = () => (--left <= 0 ? resolve() : setTimeout(tick, 10));
  tick();
});

describe('Wave 152: Security, Builder Integrity, Paper Reporting, UDL Hygiene & Station Safety', () => {
  it('Workstream A: closes vocab/maze/playlist Check leaks, media ref corruption, custom QD crash, SVG bypasses & DOCX guards', async () => {
    const loader = loadTakeHomeLoader();
    const verify = require('../packets_verify_core.js');
    const vocab = require('../packet_vocab_builder.js');
    const vocabBank = require('./fixtures/packets_vocab_bank_fixture.js');
    await vocabBank.load();

    // 1. Vocab Check mode hides target words in manifest.vocab.words, noPicture, and credits when words are answers
    const rows = vocab.draftRows({ words: ['habitat', 'predator', 'prey', 'cell'], bank: vocabBank });
    rows[0].pictureOff = true;
    const chkLesson = vocab.lessonFromVocab({ loader, rows, types: ['word'], mode: 'check' });
    const chkBuilt = vocab.buildVocabPacket({ lesson: chkLesson, loader, rows, bank: vocabBank });
    expect(chkBuilt.manifest.vocab.words).toBeUndefined();
    expect(chkBuilt.manifest.vocab.noPicture).toBeUndefined();
    expect(chkBuilt.manifest.vocab.wordsSealed).toBe(true);
    expect(chkBuilt.manifest.vocab.wordCount).toBe(4);
    const chkAttribs = (chkBuilt.manifest.attributions || []).join('\n').toLowerCase();
    expect(chkAttribs).not.toContain('habitat');
    expect(chkAttribs).not.toContain('predator');

    // Practice mode preserves manifest.vocab.words
    const prLesson = vocab.lessonFromVocab({ loader, rows, types: ['meaning'], mode: 'practice' });
    const prBuilt = vocab.buildVocabPacket({ lesson: prLesson, loader, rows, bank: vocabBank });
    expect(prBuilt.manifest.vocab.words.map((w) => w.word)).toEqual(['habitat', 'predator', 'prey', 'cell']);

    // 2. Maze Check strips bilingualGlossary + scoreMazeResult fixes skipped count, proration inflation, and empty strings
    const maze = require('../packet_maze_builder.js');
    const mzLesson = maze.lessonFromMaze({
      mode: 'probe',
      passage: maze.passageById(maze.passages()[0].id).passage,
      bilingualGlossary: { orbit: { es: 'orbita' } },
      homeLanguages: ['es'],
    });
    expect(mzLesson.bilingualGlossary).toBeUndefined();
    const sb = require('../packets_station_bilingual.js');
    const mzBuilt = maze.buildMazePacket({
      loader,
      stationBilingual: sb,
      lesson: Object.assign({}, mzLesson, { bilingualGlossary: { orbit: { es: 'orbita' } } }),
      bilingualGlossary: { orbit: { es: 'orbita' } },
      homeLanguages: ['es'],
    });
    expect(verify.readParts(mzBuilt.html).lesson.bilingualGlossary).toBeUndefined();

    const mzScore = maze.scoreMazeResult({
      durationMs: 45000,
      score: { timeLimitS: '180', elapsedS: '' },
      items: [
        { done: true, attempts: 1, correct: true, flag: '' },
        { done: true, attempts: 1, correct: true, flag: '' },
        { done: false, attempts: 0, correct: false, flag: 'skipped' },
        { done: true, attempts: 1, correct: false, flag: 'skipped' },
      ],
    });
    expect(mzScore.skipped).toBe(2);
    expect(mzScore.elapsedS).toBe(45);
    expect(mzScore.prorated).toBe(false);
    expect(mzScore.proratedNetScore).toBeNull();

    // 3. Playlist: rewriteMediaRefs only rewrites media keys; rejects sealed Check import & unsafe SVG; deletes it.hints; withCodeName('') removes learner
    const playlist = require('../packet_playlist_builder.js');
    const choice = require('../packet_choice_builder.js');
    const sel = require('../packet_sel_builder.js');
    const mathPr = require('../packet_math_practice_builder.js');
    const aac = require('../packet_aac_builder.js');

    // Reject sealed Check packet import
    const sealedCheckHtml = mzBuilt.html;
    const sealedImport = playlist.importPacketAsStage(sealedCheckHtml, { verifyCore: verify });
    expect(sealedImport.ok).toBe(false);
    expect(sealedImport.why).toContain('Sealed Check files');

    // Reject unsafe SVG inside imported practice packet & preserve bare word/answer strings matching audio keys
    const badSvgUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg/onload=alert(1)></svg>');
    const safeSvgUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>');
    const fakeLesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: 'ws-media-test',
      revision: 'r1',
      title: 'Cat Sounds',
      language: 'en',
      mode: 'practice',
      audio: { cat: 'data:audio/mpeg;base64,SUQzAw==' },
      images: { bad: badSvgUri, ok: safeSvgUri },
      activityTitles: { blending: 'Blend Sounds' },
      feedback: { correct: ['Nice!'], retry: 'Try again.' },
      blocks: [{
        activity: 'blending',
        items: [{ id: 'cat', word: 'cat', answer: 'cat', audio: 'cat', image: 'ok', text: 'cat', phonemes: ['k', 'a', 't'] }],
      }],
    };
    const fakeHtml = loader.buildHtml(fakeLesson, { core: loader._wsCore });
    const imp = playlist.importPacketAsStage(fakeHtml, { verifyCore: verify });
    expect(imp.ok).toBe(true);
    expect(imp.stage.images.bad).toBeUndefined();
    expect(imp.stage.images.ok).toBe(safeSvgUri);

    const plBuilt = playlist.buildPlaylistPacket({
      loader,
      core: loader._wsCore,
      title: 'Two-Stage Unit',
      stages: [
        imp.stage,
        { stageId: playlist.STAGE_CATALOG.find((s) => s.source === 'sel').id },
      ],
      builders: { sel },
    });
    const impBlock = plBuilt.lesson.blocks.find((b) => b.activity === 'blending');
    expect(impBlock.items[0].word).toBe('cat');
    expect(impBlock.items[0].answer).toBe('cat');
    expect(impBlock.items[0].text).toBe('cat');
    expect(impBlock.items[0].audio).toBe('st1_cat');
    expect(impBlock.items[0].image).toBe('st1_ok');

    // withCodeName(html, '') deletes existing learner in both playlist & SEL
    const plWithName = playlist.withCodeName(plBuilt.html, 'BlueHeron7');
    expect(verify.readParts(plWithName).manifest.learner).toBe('BlueHeron7');
    const plCleared = playlist.withCodeName(plWithName, '');
    expect(verify.readParts(plCleared).manifest.learner).toBeUndefined();

    const selBuilt = sel.buildSelPacket({ loader, starterId: 'sel_calm_toolkit' });
    const selNamed = sel.withCodeName(selBuilt.html, 'OakOwl4');
    expect(verify.readParts(selNamed).manifest.learner).toBe('OakOwl4');
    const selCleared = sel.withCodeName(selNamed, '');
    expect(verify.readParts(selCleared).manifest.learner).toBeUndefined();

    // 4. Choice readChoicePacket returns readAloud & allowReadAloudInCheck
    const sortWriteAdapters = require('../packet_sort_write_adapters.js');
    const sortTpl = choice.templates().find((t) => t.activity === 'concept_sort');
    const choiceChk = choice.buildChoicePacket({
      loader,
      adapters: sortWriteAdapters,
      activity: 'concept_sort',
      items: [sortTpl.item],
      mode: 'probe',
      allowReadAloudInCheck: true,
    });
    const choiceBack = choice.readChoicePacket(choiceChk.html, verify);
    expect(choiceBack.ok).toBe(true);
    expect(choiceBack.allowReadAloudInCheck).toBe(true);
    expect(choiceBack.readAloud).toBe(true);

    // 5. Custom Quantity Discrimination using all 12 pool pairs does not crash + CBM fractional elapsedS never rounds to 0
    const checkBuilder = require('../packet_check_builder.js');
    const all12Pairs = [
      { left: 2, right: 5 }, { left: 1, right: 3 }, { left: 2, right: 6 }, { left: 1, right: 4 },
      { left: 3, right: 6 }, { left: 2, right: 7 }, { left: 3, right: 8 }, { left: 4, right: 9 },
      { left: 1, right: 5 }, { left: 12, right: 15 }, { left: 11, right: 14 }, { left: 21, right: 25 },
    ];
    const qdCustom = checkBuilder.lessonFromMathProblems({ title: 'All 12 QD', problems: all12Pairs, timeLimitS: 60 });
    expect(qdCustom.blocks[0].items.length).toBe(12);

    const litBanks = {
      ORF: { '1': { A: { title: 'Short Story', text: 'The red fox ran across the soft green grass near the pond.' } } },
      RAN: { K: { A: { type: 'letters', items: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] } } },
    };
    const litOrfFrac = checkBuilder.buildLiteracyCbmResultJson({ kind: 'ORF', grade: '1', form: 'A', attempted: 5, errors: 0, elapsedS: 0.3, banks: litBanks });
    expect(litOrfFrac.result.score.elapsedS).toBe(1);
    const litRanFrac = checkBuilder.buildLiteracyCbmResultJson({ kind: 'RAN', grade: 'K', form: 'A', attempted: 8, errors: 0, elapsedS: 0.3, banks: litBanks });
    expect(litRanFrac.result.score.elapsedS).toBe(0.3);
    expect(litRanFrac.result.score.score).toBe(0.3);

    // 6. AAC SVG sanitizer blocks bypass vectors while allowing clean offline SVG
    expect(aac.validateMediaDataUri('data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg/onload=alert(1)></svg>'), 'image')).toBe('');
    expect(aac.validateMediaDataUri('data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg><a href="javascript&#x3a;alert(1)">x</a></svg>'), 'image')).toBe('');
    expect(aac.validateMediaDataUri('data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg><set attributeName="onmouseover" to="alert(1)"/></svg>'), 'image')).toBe('');
    expect(aac.validateMediaDataUri(safeSvgUri, 'image')).toBe(safeSvgUri);

    // 7. DOCX: buildMathWorksheetDocx suppresses hints/aids/self-reflection when timeSec > 0; buildGeneralHandoutDocx respects writeLines: 0
    const docx = require('../packets_docx.js');
    const zip = require('../packets_zip.js');
    const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const timedMathDocx = docx.buildMathWorksheetDocx({
      title: 'Timed Math Check',
      timeLimitS: 120,
      selfReflection: true,
      items: [{ expr: '6 + 7', answer: '13', hint: 'Make 10 first', aidUri: tinyPng }],
    }, { zip });
    const timedXml = listZipEntries(timedMathDocx.bytes)['word/document.xml'].toString('utf8');
    expect(timedXml).not.toContain('Make 10 first');
    expect(timedXml).not.toContain('Self-Check');
    expect(timedXml).not.toContain('<w:drawing>');

    const zeroLinesDocx = docx.buildGeneralHandoutDocx({
      title: 'Oral Recording Sheet',
      sections: [{ heading: 'Items', type: 'questions', items: [{ prompt: 'Say /m/ /a/ /p/', writeLines: 0 }] }],
    }, { zip });
    const zeroXml = listZipEntries(zeroLinesDocx.bytes)['word/document.xml'].toString('utf8');
    expect(zeroXml).toContain('Say /m/ /a/ /p/');
    expect(zeroXml).not.toContain('w:val="dashed"');
  });

  it('Workstream B: Timed Math paper JSON verifies cleanly in Results & DOCX, UDL filters telemetry, CBM handoffs & Read-Along bundle SVG rasterization work', async () => {
    const reader = require('../packets_results_reader.js');
    const followup = require('../packets_followup.js');

    // 1. Timed Math Check paper-score JSON + Word Conference Handout
    const mc = await mountPage('packets-check.html', { preload: ['packets_zip.js', 'packets_docx.js'] });
    const kindRadio = mc.d.querySelector('input[name="check"][value="math_computation"]');
    kindRadio.checked = true;
    kindRadio.dispatchEvent(new mc.w.Event('change', { bubbles: true }));
    mc.d.getElementById('next-1').click();
    const g2 = mc.d.querySelector('input[name="grade"][value="2"]');
    g2.checked = true;
    g2.dispatchEvent(new mc.w.Event('change', { bubbles: true }));
    mc.d.getElementById('next-2').click();
    await flush(5);

    const psFold = mc.d.getElementById('paper-score-fold');
    psFold.open = true;
    mc.d.getElementById('f-ps-learner').value = 'PineJay3';
    mc.d.getElementById('f-ps-correct').value = '14';
    mc.d.getElementById('f-ps-attempted').value = '16';
    mc.d.getElementById('f-ps-digits').value = '28';
    mc.d.getElementById('f-ps-seconds').value = '120';
    mc.d.getElementById('f-ps-digits').dispatchEvent(new mc.w.Event('input', { bubbles: true }));

    // Intercept redirect to capture the exact JSON payload handed to Results
    let handedFile = null;
    mc.w.AlloPacketHandoff.redirect = async (file) => { handedFile = file; };
    mc.d.getElementById('ps-open-results').click();
    await flush(3);
    expect(handedFile).toBeTruthy();
    const jsonText = Buffer.from(handedFile.bytes).toString('utf8');
    const parsedJson = JSON.parse(jsonText);
    expect(parsedJson.integrity && parsedJson.integrity.method).toBe('fnv1a');
    expect(parsedJson.score.flags).toEqual(['paper_examiner']);
    expect(parsedJson.score.measure).toBe('math_dcpm');
    expect(parsedJson.score.scoreUnit).toBe('digits_correct_per_minute');
    expect(parsedJson.items).toHaveLength(1);
    expect(parsedJson.items[0].supports).toEqual({});

    const ingested = await reader.read(jsonText, { name: handedFile.name });
    expect(ingested.ok).toBe(true);
    const sess = ingested.sessions[0];
    expect(sess.integrity).toBe('ok');
    expect(sess.flags).not.toContain('no_check_value');
    expect(sess.flags).not.toContain('file_changed');
    expect(sess.flags).not.toContain('same_answer');
    expect(sess.flags).toContain('paper_examiner');
    expect(sess.measure).toBe('math_dcpm');
    expect(sess.score.digitsCorrect).toBe(28);
    expect(sess.score.score).toBe(14); // 28 digits in 120s = 14 DCPM
    expect(sess.score.itemsCorrect).toBe(14);
    expect(sess.score.itemsAttempted).toBe(16);

    // Zero-attempted paper check still ingests cleanly (no nothing_done rejection)
    mc.d.getElementById('f-ps-correct').value = '0';
    mc.d.getElementById('f-ps-attempted').value = '0';
    mc.d.getElementById('f-ps-digits').value = '0';
    handedFile = null;
    mc.d.getElementById('ps-open-results').click();
    await flush(3);
    const zeroIngested = await reader.read(Buffer.from(handedFile.bytes).toString('utf8'), { name: handedFile.name });
    expect(zeroIngested.ok).toBe(true);
    expect(zeroIngested.sessions[0].integrity).toBe('ok');

    // Word conference handout renders Date, Activity, Score, and Time without blank em-dashes
    mc.d.getElementById('f-ps-correct').value = '14';
    mc.d.getElementById('f-ps-attempted').value = '16';
    mc.d.getElementById('f-ps-digits').value = '28';
    mc.d.getElementById('ps-download-docx').click();
    await flush(3);
    const docxDl = mc.downloads.find((d) => /\.docx$/i.test(d.download));
    expect(docxDl).toBeTruthy();
    const confXml = listZipEntries(await blobBytes(docxDl.blob))['word/document.xml'].toString('utf8');
    expect(confXml).toContain('28 digits / 14 DCPM');
    expect(confXml).toContain('120s');
    expect(confXml).toContain('Paper');

    // 2. UDL support telemetry filtering across packets_followup, packets-results, and packets-qr
    const noisySup = {
      attempted: 45, errors: 3, accuracy_pct: 93, substitutions: 2, omissions: 1, level: 4, tier: 5,
      b: 1.2, automatic: 1, correctSlot: 2, ms_after_audio: 1400, choice_listens: 1, source: 'paper_check',
      readAloud: 2, workedExample: 1,
    };
    const parsedSup = followup.parseItemSupports(noisySup);
    expect(parsedSup.keys.map((k) => k.key).sort()).toEqual(['readAloud', 'workedExample']);
    expect(parsedSup.totalCount).toBe(3);

    // Verify packets-results.js skips paper_examiner summary in math error analysis & filters telemetry in learner note
    const resPage = await mountPage('packets-results.html');
    const paperFile = new resPage.w.File([jsonText], 'math-paper.json', { type: 'application/json' });
    paperFile.text = async () => jsonText;
    paperFile.arrayBuffer = async () => new TextEncoder().encode(jsonText).buffer;
    const inp = resPage.d.getElementById('files');
    Object.defineProperty(inp, 'files', { configurable: true, value: [paperFile] });
    inp.dispatchEvent(new resPage.w.Event('change', { bubbles: true }));
    await flush(6);
    expect(resPage.d.body.textContent).not.toContain('paper-incorrect');
    expect(resPage.d.body.textContent).not.toContain('no check value');

    // 3. Literacy CBM: RAN unit copy, manual miscues -> errors auto-sync, RAN -> Symbol Runner & ORF -> Read-Along handoffs
    const cbm = await mountPage('packets-literacy-cbm.html');
    await flush(4);
    const ranOpt = cbm.d.querySelector('#f-lit-kind option[value="RAN"]');
    expect(ranOpt.textContent).toContain('seconds');
    expect(ranOpt.textContent).not.toContain('items/min');

    cbm.d.getElementById('f-lit-attempted').value = '80';
    cbm.d.getElementById('f-lit-errors').value = '0';
    cbm.d.getElementById('f-lit-sub').value = '4';
    cbm.d.getElementById('f-lit-sub').dispatchEvent(new cbm.w.Event('input', { bubbles: true }));
    cbm.d.getElementById('f-lit-om').value = '2';
    cbm.d.getElementById('f-lit-om').dispatchEvent(new cbm.w.Event('input', { bubbles: true }));
    cbm.d.getElementById('f-lit-told').value = '1';
    cbm.d.getElementById('f-lit-told').dispatchEvent(new cbm.w.Event('input', { bubbles: true }));
    expect(cbm.d.getElementById('f-lit-errors').value).toBe('7');
    expect(cbm.d.getElementById('lit-cbm-score-preview').textContent).toContain('27 correct of 34');

    // ORF follow-up emits kind: 'cbm_orf' -> Read-Along activates repeated_reading mode & focusSummary
    let orfDraft = null;
    cbm.w.AlloPacketHandoff.redirectDraft = async (draft) => { orfDraft = draft; };
    cbm.d.getElementById('lit-cbm-followup').click();
    await flush(2);
    expect(orfDraft && orfDraft.kind).toBe('cbm_orf');
    expect(orfDraft.wcpmSummary).toContain('27 WCPM');
    expect(orfDraft.topMiscuePattern).toContain('Substitutions (4)');

    const ra = await mountPage('packets-read-along.html', {
      preload: ['packets_zip.js'],
    });
    ra.w.AlloPacketReadAlongPage.importDraft(orfDraft);
    expect(ra.w.AlloPacketReadAlongPage.state.followupMode).toBe('repeated_reading');
    expect(ra.d.getElementById('f-student-mic').checked).toBe(true);
    expect(ra.d.getElementById('reopen-line').textContent).toContain('27 WCPM');
    expect(ra.d.getElementById('reopen-line').textContent).toContain('Substitutions (4)');

    // Read-Along downloadClassroomBundle awaits prepareImagesAsync before buildReadAlongDocx
    let preparedCalled = false;
    ra.w.AlloPacketDocx = {
      prepareImagesAsync: async (model) => { preparedCalled = true; return model; },
      buildReadAlongDocx: () => ({ bytes: new Uint8Array([80, 75, 5, 6]) }),
    };
    ra.w.AlloPacketPrintCards = {};
    for (let i = 0; i < 60 && !(ra.w.AlloPacketReadAlongPage.state && ra.w.AlloPacketReadAlongPage.state.built && ra.w.AlloPacketReadAlongPage.state.built.html); i++) await flush(2);
    expect(ra.w.AlloPacketReadAlongPage.state.built && ra.w.AlloPacketReadAlongPage.state.built.html).toBeTruthy();
    ra.d.getElementById('download-bundle').click();
    await flush(5);
    expect(preparedCalled).toBe(true);

    // RAN follow-up draft -> Symbol Runner reads draft.measure + draft.missedItems
    cbm.d.getElementById('f-lit-kind').value = 'RAN';
    cbm.d.getElementById('f-lit-kind').dispatchEvent(new cbm.w.Event('change', { bubbles: true }));
    // 2026-12-09: letters; picture names are not sent as symbols to name.
    cbm.d.getElementById('f-lit-ran-type').value = 'letters';
    cbm.d.getElementById('f-lit-ran-type').dispatchEvent(new cbm.w.Event('change', { bubbles: true }));
    await flush(2);
    expect(cbm.d.getElementById('lit-cbm-info').textContent).toContain('seconds');
    expect(cbm.d.getElementById('lit-cbm-info').textContent).not.toContain('items/min');
    let ranDraft = null;
    cbm.w.AlloPacketHandoff.redirectDraft = async (draft) => { ranDraft = draft; };
    cbm.d.getElementById('lit-cbm-followup').click();
    await flush(2);
    expect(ranDraft && ranDraft.kind).toBe('cbm_lnf_ran');
    expect(ranDraft.measure).toBe('ran');
    expect(ranDraft.missedItems.length).toBeGreaterThan(0);

    const sr = await mountPage('packets-symbol-runner.html', {
      hash: '#from-draft',
      skipScripts: ['vendor/pptxgenjs-3.12.0.bundle.js', 'packets_audio_kit.js', 'packets_handoff.js'],
      beforeParse: (w) => {
        w.AlloPacketHandoff = {
          DRAFT_HASH: '#from-draft',
          takeDraft: async () => ranDraft,
          mountStep3AutoQrToggle: () => ({ isOn: () => false, getPublicKey: () => '', getFingerprint: () => '', wrapLoader: (l) => l }),
          renderReadinessBar: () => {},
          mountSummaryCopyButton: () => {},
        };
      },
    });
    await flush(5);
    expect(sr.d.getElementById('sr-mode').value).toBe('ras_switch');
    expect(sr.d.getElementById('sr-custom').value.trim().length).toBeGreaterThan(0);
  });

  it('Workstream C: Sound Check & CAT integrity + Station Mode safety, Sealed QR save guard, Open shelf Forget, Feedback parity & desktop mirrors', async () => {
    const reader = require('../packets_results_reader.js');
    const sc = require('../packet_sound_check_builder.js');
    const cat = require('../packet_cat_builder.js');

    // 1. Sound Skills Check JSON & CSV verify integrity === 'ok' in packets_results_reader.js
    const scEng = sc.createAdaptiveEngine({ form: 'A', startLevel: 3, mode: 'adult' });
    for (let i = 0; i < 4; i++) scEng.record({ correct: true, automatic: true, ms: 1200 });
    const scFiles = sc.buildResultsFiles(scEng.summary(), { codeName: 'OakOwl4' });
    const scJsonIn = await reader.read(scFiles.jsonText, { name: scFiles.jsonName });
    const scCsvIn = await reader.read(scFiles.csvText, { name: scFiles.csvName });
    expect(scJsonIn.ok && scJsonIn.sessions[0].integrity === 'ok').toBe(true);
    expect(scCsvIn.ok && scCsvIn.sessions[0].integrity === 'ok').toBe(true);
    expect(scJsonIn.sessions[0].flags).not.toContain('no_check_value');
    expect(scCsvIn.sessions[0].flags).not.toContain('no_check_value');

    // 2. Word Reading CAT JSON & CSV verify integrity === 'ok' in packets_results_reader.js
    const catPool = {
      poolId: 'cat-test',
      label: 'Test Pool',
      items: Array.from({ length: 16 }, (_, idx) => ({
        id: 'w-' + idx,
        word: ['cat', 'sun', 'map', 'ship', 'chat', 'make', 'rain', 'star'][idx % 8] + idx,
        tier: (idx % 4) + 1,
        b: -1 + (idx % 4) * 0.6,
        choices: ['a', 'b', 'c', 'd'],
        audio: '',
      })),
    };
    const catEng = cat.createCatEngine({ pool: catPool, startTier: 2, mode: 'adult', minItems: 4, maxItems: 6, includeWarmup: false });
    for (let i = 0; i < 4; i++) catEng.record({ correct: true, automatic: true, ms: 1100 });
    catEng.finishEarly();
    const catFiles = cat.buildResultsFiles(catEng.summary(), { codeName: 'RiverFox2' });
    const catJsonIn = await reader.read(catFiles.jsonText, { name: catFiles.jsonName });
    const catCsvIn = await reader.read(catFiles.csvText, { name: catFiles.csvName });
    expect(catJsonIn.ok && catJsonIn.sessions[0].integrity === 'ok').toBe(true);
    expect(catCsvIn.ok && catCsvIn.sessions[0].integrity === 'ok').toBe(true);

    // 3. Offline Sound Check & CAT Station Mode: deck-full guard (addedToDeck) + beforeunload stationDeck guard + studentCode cleared in makers
    const scHtml = sc.buildOfflineHtml({ form: 'A', stationMode: true }).html;
    expect(scHtml).toContain('addedToDeck');
    expect(scHtml).toContain('Station QR deck is full (15 students)');
    expect(scHtml).toContain('CFG.stationMode&&stationDeck.length>0');
    const catHtml = cat.buildOfflineHtml({ pool: catPool, stationMode: true }).html;
    expect(catHtml).toContain('addedToDeck');
    expect(catHtml).toContain('Station QR deck is full (15 students)');
    expect(catHtml).toContain('CFG.stationMode&&stationDeck.length>0');

    expect(read('packets-sound-check.js')).toContain("studentCode: stationOn ? '' : selectedCodeName()");
    expect(read('packets-cat.js')).toContain("studentCode: stationOn ? '' : selectedCodeName()");

    // 4. Sealed QR unready-password hold guard covers #download-bundle and SR/SC/CAT save buttons
    const qrHost = await mountPage('packets-symbol-runner.html', {
      skipScripts: ['vendor/pptxgenjs-3.12.0.bundle.js', 'packets_audio_kit.js'],
    });
    const qrSwitch = qrHost.d.querySelector('[data-auto-qr-toggle="1"]');
    expect(qrSwitch).toBeTruthy();
    qrSwitch.click();
    await flush(2);
    let bundleClicked = false;
    let srSaveClicked = false;
    qrHost.d.getElementById('download-bundle').addEventListener('click', () => { bundleClicked = true; });
    qrHost.d.getElementById('sr-save-html').addEventListener('click', () => { srSaveClicked = true; });
    qrHost.d.getElementById('download-bundle').click();
    qrHost.d.getElementById('sr-save-html').click();
    expect(bundleClicked).toBe(false);
    expect(srSaveClicked).toBe(false);
    expect(qrHost.d.querySelector('[data-qr-save-held="1"]')).toBeTruthy();

    // 5. packets-open.js enables #forget when only offline shelf files exist, and clears shelf on confirm
    let shelfRows = [{ fingerprint: 'fp-1', name: 'practice.html', title: 'CVC Practice', size: 2048, bytes: new ArrayBuffer(8) }];
    const makeFakeIdb = () => ({
      open: () => {
        const req = {};
        setTimeout(() => {
          req.result = {
            objectStoreNames: { contains: () => true },
            createObjectStore: () => ({}),
            transaction: () => {
              const tx = {
                objectStore: () => ({
                  getAll: () => {
                    const r = {};
                    setTimeout(() => { r.result = shelfRows.slice(); if (r.onsuccess) r.onsuccess(); if (tx.oncomplete) tx.oncomplete(); }, 0);
                    return r;
                  },
                  clear: () => {
                    shelfRows = [];
                    setTimeout(() => { if (tx.oncomplete) tx.oncomplete(); }, 0);
                    return null;
                  },
                }),
              };
              return tx;
            },
            close: () => {},
          };
          if (req.onsuccess) req.onsuccess();
        }, 0);
        return req;
      },
    });
    const op = await mountPage('packets-open.html', {
      beforeParse: (w) => {
        Object.defineProperty(w, 'indexedDB', { configurable: true, value: makeFakeIdb() });
      },
    });
    await flush(5);
    expect(op.d.getElementById('shelf-section').hidden).toBe(false);
    expect(op.d.getElementById('forget').disabled).toBe(false);
    op.d.getElementById('forget').click();
    expect(op.d.getElementById('forget').textContent).toBe('Tap again to forget everything kept');
    op.d.getElementById('forget').click();
    await flush(5);
    expect(shelfRows).toHaveLength(0);
    expect(op.d.getElementById('shelf-section').hidden).toBe(true);
    expect(op.d.getElementById('forget').disabled).toBe(true);

    // 6. packets-feedback.js: 14-day TTL copy, #from-packets-cat / #from-packets-literacy-cbm -> 'other', maker acronyms kept
    const fb = require('../packets-feedback.js');
    expect(fb.clean('The CAT, NWF, ORF, RAN, AAC, SEL, STEM, Maze and Playlist pages worked!').counts).toEqual({});
    // 2026-12-14: fa4ff5a8f9 gave both pages their own choice and dropped the 'other' fallback, because the inbox now
    // takes their names. So the footer link picks the page itself, and the inbox's fixed list must hold that name.
    const inboxSrc = read('catalog/cloudflare-worker/src/index.js');
    const inboxPages = inboxSrc.slice(indexOfOrThrow(inboxSrc, 'const PACKETS_FEEDBACK_ENUMS = {'), indexOfOrThrow(inboxSrc, 'kind: new Set(', { from: indexOfOrThrow(inboxSrc, 'const PACKETS_FEEDBACK_ENUMS = {') }));
    expect(inboxPages).toContain('page: new Set([');
    const fbCat = await mountPage('packets-feedback.html', { hash: '#from-packets-cat' });
    expect(fbCat.d.getElementById('fb-page').value).toBe('packets-cat');
    expect(inboxPages).toContain("'packets-cat'");
    const fbCbm = await mountPage('packets-feedback.html', { hash: '#from-packets-literacy-cbm' });
    expect(fbCbm.d.getElementById('fb-page').value).toBe('packets-literacy-cbm');
    expect(inboxPages).toContain("'packets-literacy-cbm'");
    for (const opt of fbCbm.d.querySelectorAll('#fb-page option')) expect(inboxPages, opt.value).toContain(`'${opt.value}'`);
    fbCbm.w.fetch = async () => ({ status: 201, json: async () => ({ ok: true, id: 'pfb:1:1234abcd' }) });
    fbCbm.d.querySelector('input[name="fb-kind"][value="worked"]').checked = true;
    fbCbm.d.querySelector('input[name="fb-kind"][value="worked"]').dispatchEvent(new fbCbm.w.Event('change', { bubbles: true }));
    fbCbm.d.getElementById('fb-message').value = 'The ORF timer worked smoothly.';
    fbCbm.d.getElementById('fb-message').dispatchEvent(new fbCbm.w.Event('input', { bubbles: true }));
    fbCbm.d.getElementById('fb-read').checked = true;
    fbCbm.d.getElementById('fb-send').click();
    await flush(4);
    expect(fbCbm.d.getElementById('fb-said').textContent).toContain('after 14 days.');

    // 7. 100% SHA-256 parity across all 25 Wave 152 deliverables and 3 desktop mirror trees
    const deliverables = [
      'packet_vocab_builder.js', 'packets-vocab.js', 'packet_choice_builder.js', 'packet_maze_builder.js',
      'packet_playlist_builder.js', 'packet_check_builder.js', 'packet_aac_builder.js', 'packet_sel_builder.js',
      'packets_docx.js', 'packets-check.js', 'packets_results_reader.js', 'packets-results.js',
      'packets_followup.js', 'packets-qr.js', 'packets-literacy-cbm.html', 'packets-literacy-cbm.js',
      'packets-symbol-runner.js', 'packets-read-along.js', 'packet_sound_check_builder.js', 'packets-sound-check.js',
      'packet_cat_builder.js', 'packets-cat.js', 'packets_handoff.js', 'packets-open.js', 'packets-feedback.js',
    ];
    for (const f of deliverables) {
      const rootHash = sha256(f);
      for (const mirror of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
        expect(sha256(path.join(mirror, f)), `${mirror}/${f}`).toBe(rootHash);
      }
    }
  });
});
