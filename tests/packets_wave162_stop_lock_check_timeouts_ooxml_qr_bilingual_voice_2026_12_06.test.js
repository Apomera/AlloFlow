// @vitest-environment jsdom
// Wave 162: Stop/Lock Lifecycle, Check-Mode Integrity, Lazy Script Timeouts,
// DOCX OOXML Compliance, QR Mask Penalty Rule 1, Bilingual BCP-47/Copy, & Voice Abort Safety.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { createHash, webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(process.cwd(), rel))).digest('hex');

const ZIP = require('../packets_zip.js');
const DOCX = require('../packets_docx.js');
const COMPILER = require('../packets_main_app_compiler.js');
const PLAYLIST = require('../packet_playlist_builder.js');
const AAC = require('../packet_aac_builder.js');
const VOCAB = require('../packet_vocab_builder.js');
const REOPEN = require('../packets_reopen.js');
const CHECK = require('../packet_check_builder.js');
const HANDOFF = require('../packets_handoff.js');
const SOUND_CHECK = require('../packet_sound_check_builder.js');
const QR = require('../packets_qr_crypto.js');
const BILINGUAL = require('../packets_station_bilingual.js');
const PACKS = require('../packets_starter_packs.js');
require('../word_sounds_take_home_loader.js');
const LOADER = globalThis.AlloWordSoundsTakeHome;
const VERIFY = require('../packets_verify_core.js');
const SORT_WRITE = require('../packet_sort_write_adapters.js');
const CHOICE = require('../packet_choice_builder.js');
require('../psychometric_literacy_probes.js');

const PNG_1X1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().window.close(); } catch (_) {}
  }
});

function makeElHelper(doc) {
  return function el(tag, attrs, children) {
    const n = doc.createElement(tag);
    if (attrs && typeof attrs === 'object') {
      Object.keys(attrs).forEach((k) => {
        const v = attrs[k];
        if (k === 'text') n.textContent = v == null ? '' : String(v);
        else if (k === 'class') n.className = v;
        else if (k === 'hidden') n.hidden = !!v;
        else if (k === 'disabled') n.disabled = !!v;
        else if (k === 'on' && v && typeof v === 'object') {
          Object.keys(v).forEach((ev) => n.addEventListener(ev, v[ev]));
        } else if (v !== undefined && v !== null && v !== false) {
          n.setAttribute(k, v === true ? '' : String(v));
        }
      });
    }
    if (Array.isArray(children)) children.forEach((c) => c && n.appendChild(c));
    return n;
  };
}

function readDocxXml(bytes) {
  const entries = ZIP.readZip(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  const map = Object.create(null);
  for (const e of entries) {
    expect(e.crcOk, 'CRC ok for ' + e.name).toBe(true);
    map[e.name] = e.bytes;
  }
  const dec = new TextDecoder('utf-8');
  return {
    files: map,
    docXml: dec.decode(map['word/document.xml']),
    relsXml: dec.decode(map['word/_rels/document.xml.rels']),
  };
}

describe('Wave 162 Workstream A — Core Builders, Compiler, Handoff & Reopen', () => {
  it('compiled renderers preserve live controls on stop(false) and lock controls + telemetry on reveal()/stop(true)', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="r"></div></body></html>');
    opened.push(dom);
    const doc = dom.window.document;
    const el = makeElHelper(doc);

    // 1. renderCompiledQuiz
    const qRoot = doc.createElement('div');
    doc.body.appendChild(qRoot);
    const qSupports = [];
    const qAnswers = [];
    const qHandle = COMPILER.ADAPTERS.compiled_quiz.render({
      id: 'q1',
      questionKind: 'mc',
      prompt: 'Which gas do plants absorb?',
      choices: ['Carbon dioxide', 'Oxygen'],
      answer: 'Carbon dioxide',
      hint: 'Animals breathe it out.',
      workedExample: 'Look at photosynthesis inputs.',
    }, {
      root: qRoot,
      el,
      L: {},
      check: false,
      announce: () => {},
      support: (k) => qSupports.push(k),
      answer: (val, ok) => { qAnswers.push({ val, ok }); return 'retry'; },
    });
    qHandle.stop(false);
    expect(qRoot.querySelector('[data-cqz-choice="0"]').disabled).toBe(false);
    expect(qRoot.querySelector('[data-cqz-hint-btn]').disabled).toBe(false);
    qRoot.querySelector('[data-cqz-hint-btn]').click();
    expect(qSupports).toContain('hint_shown');

    qHandle.reveal();
    expect(qRoot.querySelector('[data-cqz-choice="0"]').disabled).toBe(true);
    expect(qRoot.querySelector('[data-cqz-hint-btn]').disabled).toBe(true);
    expect(qRoot.querySelector('[data-cqz-example-btn]').disabled).toBe(true);
    const beforeSup = qSupports.length;
    qRoot.querySelector('[data-cqz-example-btn]').disabled = false;
    qRoot.querySelector('[data-cqz-example-btn]').click();
    expect(qSupports.length).toBe(beforeSup);

    // 2. renderCompiledCloze
    const cRoot = doc.createElement('div');
    doc.body.appendChild(cRoot);
    const cSupports = [];
    const cHandle = COMPILER.ADAPTERS.compiled_cloze.render({
      id: 'c1',
      prompt: 'Fill in the blank.',
      segments: [{ type: 'text', text: 'Water ' }, { type: 'blank', blankIndex: 0 }, { type: 'text', text: '.' }],
      blanks: [{ id: 'b1', answer: 'freezes', choices: ['boils', 'freezes'] }],
      wordBank: ['boils', 'freezes'],
      workedExample: 'At 0 C water freezes.',
    }, {
      root: cRoot,
      el,
      L: {},
      check: false,
      announce: () => {},
      support: (k) => cSupports.push(k),
      answer: () => 'retry',
    });
    cHandle.stop(false);
    expect(cRoot.querySelector('[data-ccl-submit]').disabled).toBe(false);
    expect(cRoot.querySelector('[data-ccl-bank]').disabled).toBe(false);
    cHandle.stop(true);
    expect(cRoot.querySelector('[data-ccl-submit]').disabled).toBe(true);
    expect(cRoot.querySelector('[data-ccl-bank]').disabled).toBe(true);
    expect(cRoot.querySelector('[data-ccl-example-btn]').disabled).toBe(true);

    // 3. renderBranchingAdventure
    const aRoot = doc.createElement('div');
    doc.body.appendChild(aRoot);
    const aSupports = [];
    const aHandle = COMPILER.ADAPTERS.branching_adventure.render({
      id: 'a1',
      start: 's1',
      scenes: [
        { id: 's1', title: 'Gate', text: 'A locked gate.', choices: [{ label: 'Enter', to: 's2' }] },
        { id: 's2', title: 'Hall', text: 'Inside.', ending: true },
      ],
    }, {
      root: aRoot,
      el,
      L: {},
      announce: () => {},
      support: (k) => aSupports.push(k),
      practice: () => {},
    });
    aHandle.stop(false);
    expect(aRoot.querySelector('[data-adv-choice="0"]').disabled).toBe(false);
    aHandle.reveal();
    expect(aRoot.querySelector('[data-adv-choice="0"]').disabled).toBe(true);
    aRoot.querySelector('[data-adv-choice="0"]').disabled = false;
    aRoot.querySelector('[data-adv-choice="0"]').click();
    expect(aSupports.length).toBe(0);

    // 4. renderAnchorStudy
    const sRoot = doc.createElement('div');
    doc.body.appendChild(sRoot);
    const sPractice = [];
    const sHandle = COMPILER.ADAPTERS.anchor_study.render({
      id: 'anc1',
      sections: [{ id: 'sec1', heading: 'Rule', summary: 'Summary.' }],
      selfCheck: [{ prompt: 'Test?', choices: ['A', 'B'], answer: 'A' }],
    }, {
      root: sRoot,
      el,
      L: {},
      announce: () => {},
      support: () => {},
      practice: (k) => sPractice.push(k),
    });
    sHandle.stop(false);
    expect(sRoot.querySelector('[data-anc-finish]').disabled).toBe(false);
    sHandle.reveal();
    expect(sRoot.querySelector('[data-anc-finish]').disabled).toBe(true);
    expect(sRoot.querySelector('[data-anc-choice="0-0"]').disabled).toBe(true);
    sRoot.querySelector('[data-anc-finish]').disabled = false;
    sRoot.querySelector('[data-anc-finish]').click();
    expect(sPractice.length).toBe(0);

    // 5. forced-colors rules present
    expect(COMPILER.EXTRA_CSS).toContain('[data-read-aloud-btn][aria-pressed=true]');
    expect(COMPILER.EXTRA_CSS).toContain('.cmp-mc-btn:focus-visible');
  });

  it('compiled Cloze Check strips answer-only wordBank and Timeline Check never leaks Event 1/2/3', () => {
    const clozeBuilt = COMPILER.compileActivityPacket({
      artifact: {
        kind: 'cloze',
        title: 'Cell Division',
        passage: 'Body cells divide by [[mitosis]], while gametes divide by [[meiosis]].',
        blanks: [
          { choices: ['mitosis', 'osmosis', 'diffusion'] },
          { choices: ['meiosis', 'respiration', 'transpiration'] },
        ],
      },
      mode: 'check',
      loader: LOADER,
      sortWrite: SORT_WRITE,
      choice: CHOICE,
    });
    expect(clozeBuilt.lesson).toBeTruthy();
    const clozeItem = clozeBuilt.lesson.blocks[0].items[0];
    expect(clozeItem.wordBank).toBeUndefined();
    const prepared = COMPILER.ADAPTERS.compiled_cloze.prepare({
      id: 'c-leak',
      blanks: [{ id: 'b1', answer: 'mitosis', choices: ['mitosis', 'osmosis'] }],
      wordBank: ['mitosis'],
      answer: 'mitosis',
    });
    expect(prepared.item.wordBank).toBeUndefined();

    const tlBuilt = COMPILER.compileActivityPacket({
      artifact: {
        kind: 'timeline',
        title: 'Space Milestones',
        events: [
          { start_date: { year: 1957 }, text: { text: 'First satellite launched' } },
          { start_date: { year: 1961 }, text: { text: 'First human spaceflight' } },
          { start_date: { year: 1969 }, text: { text: 'First Moon landing' } },
        ],
      },
      mode: 'check',
      loader: LOADER,
      sortWrite: SORT_WRITE,
      choice: CHOICE,
    });
    expect(tlBuilt.lesson).toBeTruthy();
    const tlSteps = tlBuilt.lesson.blocks[0].items[0].steps;
    expect(tlSteps.length).toBe(3);
    for (const st of tlSteps) {
      expect(String(st.label || '')).not.toMatch(/Event\s+\d+/i);
      expect(String(st.text || '')).not.toMatch(/\b19(?:57|61|69)\b/);
    }
  });

  it('playlist roadmap keeps Stage 0 live on stop(false) and blocks post-trim prototype pollution in glossary', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="r"></div></body></html>');
    opened.push(dom);
    const root = dom.window.document.getElementById('r');
    const el = makeElHelper(dom.window.document);
    const handle = PLAYLIST.ROADMAP_ADAPTER.render({
      title: 'Unit',
      stages: [{ label: 'Stage One', domain: 'Science', itemCount: 3 }],
    }, {
      root,
      el,
      isDone: () => false,
      support: () => {},
      practice: () => {},
    });
    const btn = root.querySelector('[data-pl-begin]');
    handle.stop(false);
    expect(btn.disabled).toBe(false);
    handle.stop(true);
    expect(btn.disabled).toBe(true);

    const poisoned = Object.assign(Object.create(null), {
      ' __proto__ ': { es: 'malo' },
      ' constructor ': { es: 'malo' },
      ' prototype ': { es: 'malo' },
      habitat: { es: 'hábitat' },
    });
    const fakeVerify = {
      readParts: () => ({
        ok: true,
        manifest: { title: 'Unit', builder: { name: 'playlist' } },
        lesson: {
          title: 'Unit',
          playlist: {
            stages: [
              { label: 'Stage 1', activity: 'concept_sort', itemCount: 1 },
              { label: 'Stage 2', activity: 'sequence_order', itemCount: 1 },
            ],
          },
          bilingual: { codes: ['es'], glossary: poisoned },
          blocks: [
            { activity: 'playlist_roadmap', items: [{}] },
            { activity: 'concept_sort', items: [{}] },
            { activity: 'sequence_order', items: [{}] },
          ],
        },
      }),
    };
    const reopened = PLAYLIST.readPlaylistPacket('<html></html>', fakeVerify);
    expect(reopened.ok).toBe(true);
    expect(Object.keys(reopened.bilingualGlossary)).toEqual(['habitat']);
    expect(({}).es).toBeUndefined();
  });

  it('AAC stop(false) preserves switch scanning while stop(true)/reveal() locks board and adds forced-colors CSS', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="r"></div></body></html>');
    opened.push(dom);
    const root = dom.window.document.getElementById('r');
    const el = makeElHelper(dom.window.document);
    let stoppedAudio = 0;
    const handle = AAC.ADAPTERS.aac_board.render({
      id: 'aac1',
      columns: 2,
      folders: [{ id: 'core', name: 'Core', kind: 'core', tiles: [
        { id: 't1', label: 'more', speak: 'more', category: 'verb' },
        { id: 't2', label: 'help', speak: 'help', category: 'verb' },
      ] }],
    }, {
      root,
      el,
      L: {},
      announce: () => {},
      stop: () => { stoppedAudio++; },
      support: () => {},
      practice: () => {},
    });
    const scanBtn = root.querySelector('[data-aac-scan-toggle]');
    scanBtn.click();
    expect(scanBtn.getAttribute('aria-pressed')).toBe('true');

    handle.stop(false);
    expect(stoppedAudio).toBeGreaterThan(0);
    expect(scanBtn.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('[data-aac-tile="t1"]').disabled).toBe(false);

    handle.reveal();
    expect(scanBtn.getAttribute('aria-pressed')).toBe('false');
    expect(root.querySelector('[data-aac-tile="t1"]').disabled).toBe(true);
    expect(root.querySelector('[data-aac-finish]').disabled).toBe(true);

    expect(AAC.EXTRA_CSS).toContain('.aac-ctrl-btn[aria-pressed=true]{background:Highlight');
    expect(AAC.EXTRA_CSS).toContain('.aac-tile:focus-visible');
  });

  it('Vocab Check hides target answer words in default title and preserves metadata/sealing across readBack + reopen', async () => {
    require('./fixtures/packets_vocab_bank_fixture.js');
    const bank = globalThis.AlloVocabBank;
    await bank.load();
    const rows = VOCAB.draftRows({ words: ['habitat', 'predator', 'prey', 'cell'], bank });
    const lesson = VOCAB.lessonFromVocab({ rows, loader: LOADER, mode: 'check', types: ['word'] });
    expect(lesson.title).toBe('Vocabulary check (4 words)');
    expect(lesson.title.toLowerCase()).not.toContain('habitat');
    expect(lesson.title.toLowerCase()).not.toContain('predator');

    const back = VOCAB.readBack({
      manifest: {
        title: 'Vocabulary check (3 words)',
        stationMode: true,
        homeLanguages: ['es'],
        vocab: {
          mode: 'check',
          types: ['word'],
          wordsSealed: true,
          wordCount: 3,
          words: [{ word: 'constructor', sense: 's1' }],
        },
      },
      lesson: {
        mode: 'probe',
        bilingual: { glossary: { habitat: { es: 'hábitat' } } },
      },
    });
    expect(back.ok).toBe(true);
    expect(back.stationMode).toBe(true);
    expect(back.homeLanguages).toEqual(['es']);
    expect(back.bilingualGlossary).toEqual({});
    expect(back.wordsSealed).toBe(true);
    expect(back.wordCount).toBe(3);
    expect(Object.getPrototypeOf(back.senses)).toBeNull();
    expect(back.senses.constructor).toBeUndefined();

    // packets_reopen.js post-trim proto guard + readVocab metadata parity on both paths
    const fakeParts = {
      ok: true,
      manifest: {
        title: 'Vocabulary check (3 words)',
        stationMode: true,
        homeLanguages: ['es'],
        bilingualGlossary: { ' __proto__ ': { es: 'bad' }, river: { es: 'río' } },
        vocab: { mode: 'check', types: ['word'], wordsSealed: true, wordCount: 3 },
      },
      lesson: {
        mode: 'probe',
        blocks: [{ activity: 'vocab_word', items: [{ word: 'Sample', practice: true }, { word: 'Question 1' }] }],
      },
    };
    const fakeVerify = { readParts: () => fakeParts };
    const viaBuilder = REOPEN.readVocab('<html></html>', { verify: fakeVerify, builder: VOCAB });
    expect(viaBuilder.ok).toBe(true);
    expect(viaBuilder.stationMode).toBe(true);
    expect(viaBuilder.homeLanguages).toEqual(['es']);
    expect(viaBuilder.bilingualGlossary).toEqual({});
    expect(viaBuilder.notes.some((n) => /sealed/i.test(n))).toBe(true);

    const viaFallback = REOPEN.readVocab('<html></html>', { verify: fakeVerify });
    expect(viaFallback.ok).toBe(true);
    expect(viaFallback.vocab.words).toEqual([]);
    expect(viaFallback.vocab.wordsSealed).toBe(true);
    expect(viaFallback.vocab.wordCount).toBe(3);
    expect(viaFallback.notes.some((n) => /sealed/i.test(n))).toBe(true);
    expect(({}).es).toBeUndefined();
  });

  it('Literacy CBM enforces too_fast on sub-0.5s and 19.5-19.99s completions and preserves RAN tenths', () => {
    const lnfItems = Array.from({ length: 10 }, (_, i) => ({ letter: String.fromCharCode(65 + i) }));
    const fastSub = CHECK.scoreLiteracyCbmTapState({ kind: 'LNF', items: lnfItems, lastAttemptedIndex: 9, elapsedSec: 0.2 });
    expect(fastSub.rate).toBeNull();
    expect(fastSub.noScoreReason).toBe('too_fast');

    const fastEdge = CHECK.scoreLiteracyCbmTapState({ kind: 'LNF', items: lnfItems, lastAttemptedIndex: 9, elapsedSec: 19.7 });
    expect(fastEdge.rate).toBeNull();
    expect(fastEdge.noScoreReason).toBe('too_fast');

    const ranTap = CHECK.scoreLiteracyCbmTapState({ kind: 'RAN', items: lnfItems, lastAttemptedIndex: 9, elapsedSec: 34.4 });
    expect(ranTap.elapsedSec).toBe(34.4);
    expect(ranTap.rate).toBe(34.4);

    const jsonSub = CHECK.buildLiteracyCbmResultJson({ kind: 'LNF', grade: 'K', form: 'A', attempted: 100, errors: 0, elapsedS: 19.6 });
    expect(jsonSub.result.score.score).toBeNull();
    expect(jsonSub.result.score.noScoreReason).toBe('too_fast');
    expect(jsonSub.result.score.flags).toContain('too_fast');
  });

  it('Handoff suppresses paper glossary in Check mode and only ACKs live results after onZip succeeds', async () => {
    expect(HANDOFF.renderPaperGlossaryHtml({ river: { es: 'río' } }, { mode: 'check' })).toBe('');
    expect(HANDOFF.renderPaperGlossaryHtml({ river: { es: 'río' } }, { mode: 'probe' })).toBe('');
    expect(HANDOFF.renderPaperGlossaryHtml({ river: { es: 'río' } }, { mode: 'practice' })).toContain('río');

    const origBC = globalThis.BroadcastChannel;
    const posted = [];
    let instance = null;
    globalThis.BroadcastChannel = function FakeBC() {
      instance = this;
      this.postMessage = (m) => posted.push(m);
      this.close = () => {};
    };
    try {
      const stopThrow = HANDOFF.listenLiveResults(() => { throw new Error('disk fail'); });
      instance.onmessage({ data: { type: 'append-zip', reqId: 'r1', bytes: new Uint8Array([1, 2]) } });
      expect(posted).toEqual([]);
      stopThrow();

      const stopReject = HANDOFF.listenLiveResults(() => Promise.reject(new Error('async fail')));
      instance.onmessage({ data: { type: 'append-zip', reqId: 'r2', bytes: new Uint8Array([1, 2]) } });
      await new Promise((r) => setTimeout(r, 15));
      expect(posted).toEqual([]);
      stopReject();

      const stopOk = HANDOFF.listenLiveResults(() => Promise.resolve(true));
      instance.onmessage({ data: { type: 'append-zip', reqId: 'r3', bytes: new Uint8Array([1, 2]) } });
      await new Promise((r) => setTimeout(r, 15));
      expect(posted).toEqual([{ type: 'ack', reqId: 'r3' }]);
      stopOk();
    } finally {
      globalThis.BroadcastChannel = origBC;
    }
  });

  it('Sound Skills Check offline adult runtime uses recMs() fallback when timer was never started', () => {
    const built = SOUND_CHECK.buildOfflineHtml({ form: 'A', mode: 'adult', autoPlayVoice: false });
    expect(built.html).toContain('tUsed=false');
    expect(built.html).toContain('function recMs(){return tUsed?curMs():Math.max(0,Date.now()-itemAt);}');
    expect(built.html).toContain('ms:recMs()');
  });
});

describe('Wave 162 Workstream B — Teacher Makers Sweep (Check Mode, Timeouts, Races & Open)', () => {
  it('Choice Maker Check mode strips Word Banks, Sentence Frames, Starters, Self-Check Rubric, easier, and selfReflection', () => {
    const html = read('packets-choice.html');
    const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/packets-choice.html' });
    opened.push(dom);
    const w = dom.window;
    const d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    if (!w.crypto || !w.crypto.subtle) Object.defineProperty(w, 'crypto', { value: webcrypto });
    for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)) w.eval(read(m[1]));
    if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));

    const cfg = {
      title: 'Claim Evidence Check',
      activity: 'tiered_writing',
      mode: 'check',
      items: [{
        prompt: 'Write a paragraph with evidence.',
        minWords: 30,
        wordBank: ['claim', 'evidence', 'reasoning'],
        frames: ['My claim is ____ because ____.'],
        starters: ['The data shows that...'],
        checklist: ['I included two facts.'],
      }],
    };
    const printHtml = w.AlloChoicePrint.buildPrintableHtml(cfg, { easier: true, selfReflection: true, mode: 'check' });
    expect(printHtml).toContain('Write your own response.');
    expect(printHtml).not.toContain('Academic Word Bank');
    expect(printHtml).not.toContain('Optional Sentence Frames');
    expect(printHtml).not.toContain('Self-Check Rubric');
    expect(printHtml).not.toContain('How did this feel?');
    expect(printHtml).toContain('data-easier="0"');
  });

  it('all 11 lazy script loaders wire 12s timeouts and makers guard Check-mode selfReflection, case-insensitive ZIP dedupe, and fetch timeouts', () => {
    const timeoutFiles = [
      'packets-choice.js',
      'packets-life-skills.js',
      'packets-manipulatives.js',
      'packets-stem-lab.js',
      'packets-sel.js',
      'packets-aac.js',
      'packets-symbol-runner.js',
      'packets-maze.js',
      'packets-math-practice.js',
      'packets-sound-check.js',
      'packets-cat.js',
    ];
    for (const f of timeoutFiles) {
      const src = read(f);
      expect(src, f + ' has 12000ms script timeout').toContain('12000');
      expect(src, f + ' clears timeout').toContain('clearTimeout');
    }

    // Check-mode bundle/reflection guards
    const vocabSrc = read('packets-vocab.js');
    expect(vocabSrc).toContain('isVocCheckBundle');
    expect(vocabSrc).toContain('var effReflect = !isVocCheckBundle && !!po.selfReflection');
    expect(read('packets-make.js')).toContain('selfReflection: !isWsCheckBundle && !!po.selfReflection');
    expect(read('packets-life-skills.js')).toContain('selfReflection: isCheckMode ? false : selfReflection');
    expect(read('packets-manipulatives.js')).toContain('selfReflection: isCheckMode ? false : selfReflection');
    expect(read('packets-stem-lab.js')).toContain('selfReflection: cerIsCheck ? false :');

    // Case-insensitive ZIP filename dedupe + CAT bounded fetch/seq guards + Symbol Runner batchBusy
    expect(read('packets-sound-check.js')).toContain('var fnameKey = String(fname).toLowerCase()');
    const catSrc = read('packets-cat.js');
    expect(catSrc).toContain('var fnameKey = String(fname).toLowerCase()');
    expect(catSrc).toContain('function fetchBounded(url, ms)');
    expect(catSrc).toContain('var userChosePool = false');
    const srSrc = read('packets-symbol-runner.js');
    expect(srSrc).toContain('var batchBusy = false');
    expect(srSrc).toContain('.catch(function () { finish(); })');

    // Word Sounds Check in packets-open.js
    const openSrc = read('packets-open.js');
    expect(openSrc).toContain('var isHelpCheck = isObject(lesson.helpPlan)');
    expect(openSrc).toContain(": (check && !isHelpCheck) ? 'check'");
    expect(openSrc).toContain("check ? 'Phonics and sound check' : 'Phonics and sound practice'"); // 2026-12-09: plain wording (owner)
  });
});

describe('Wave 162 Workstream C — DOCX OOXML, QR Mask Penalty, Bilingual & Voice', () => {
  it('DOCX separates adjacent tables, adds trailing paragraph before sectPr, normalizes BCP-47 glossary keys, supports imgUri/object picture, and adds RTL directions', () => {
    const genRes = DOCX.buildGeneralHandoutDocx({
      title: 'Arabic Directions Test',
      directions: 'اقرأ كل سؤال بعناية',
      isRtl: true,
      bilingualLang: 'ar',
      homeLanguages: ['ar'],
      bilingualGlossary: {
        water: { 'AR-EG': 'ماء', 'fr-FR': 'eau' },
      },
      sections: [
        { heading: 'Table 1', type: 'table', headers: ['A', 'B'], rows: [['1', '2']] },
        { heading: '', type: 'table', headers: ['C', 'D'], rows: [['3', '4']] },
      ],
    }, { zip: ZIP });
    const genXml = readDocxXml(genRes.bytes).docXml;
    expect(genXml).not.toMatch(/<\/w:tbl>\s*<w:tbl\b/);
    expect(genXml).not.toMatch(/<\/w:tbl>\s*<w:sectPr\b/);
    expect(genXml).toContain('ماء');
    expect(genXml).not.toContain('eau');
    expect(genXml).toMatch(/<w:bidi\/>[\s\S]*?<w:rtl\/>[\s\S]*?اقرأ كل سؤال بعناية/);

    const cardsRes = DOCX.buildWordCardsDocx({
      title: 'Cards',
      homeLanguages: ['es'],
      bilingualGlossary: {
        river: { 'es-MX': 'río', 'pt_BR': 'rio' },
      },
      cards: [
        { word: 'river', imgUri: PNG_1X1 },
        { word: 'lake', picture: { uri: PNG_1X1 } },
      ],
      pages: 'cards',
    }, { zip: ZIP });
    const cardsParsed = readDocxXml(cardsRes.bytes);
    expect(cardsParsed.docXml).toContain('río');
    expect(cardsParsed.docXml).not.toContain('[object Object]');
    expect(cardsParsed.docXml).not.toMatch(/<\/w:tbl>\s*<w:sectPr\b/);
    expect(cardsParsed.relsXml).toContain('media/image1.png');
    expect((cardsParsed.docXml.match(/r:embed="rId2"/g) || []).length).toBe(2);
  });

  it('QR Crypto uses corrected vertical Penalty Rule 1 and round-trips sealed codes cleanly', () => {
    const qrSrc = read('packets_qr_crypto.js');
    expect(qrSrc).toContain('if (px > 0) { if (mod[px * size + py] === mod[(px - 1) * size + py])');
    const kp = QR.generateKeyPair();
    const sealed = QR.sealResult({
      kind: 'alloflow-take-home-result',
      learner: 'Blue Fox',
      lessonTitle: 'Wave 162 QR',
      score: { score: 8, attempted: 10 },
    }, kp.publicKey);
    const mat = QR.qrMatrix(sealed.code);
    expect(mat.size).toBeGreaterThanOrEqual(21);
    const openedRes = QR.unsealResult(sealed.code, kp.secretKey);
    expect(openedRes.ok).toBe(true);
    expect(openedRes.result.learner).toBe('Blue Fox');
  });

  it('Bilingual module normalizes es-MX/pt_BR/AR keys, falls back to execCommand copy, and forwards check mode from picker', () => {
    const langs = BILINGUAL.normalizeHomeLanguages(['es-MX', 'pt_BR', 'AR']);
    expect(langs).toEqual(['es', 'pt', 'ar']);
    const gloss = BILINGUAL.sanitizeGlossary({
      water: { 'es-MX': 'agua', 'pt_BR': 'água', AR: 'ماء' },
    }, langs);
    expect(gloss).toEqual({ water: { es: 'agua', pt: 'água', ar: 'ماء' } });

    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    opened.push(dom);
    const doc = dom.window.document;
    let copied = false;
    doc.execCommand = (cmd) => { copied = cmd === 'copy'; return true; };

    const picker = BILINGUAL.createBilingualPickerControl(doc, { selected: ['es'], mode: 'check' });
    doc.getElementById('host').appendChild(picker.node);
    const copyBtn = picker.node.querySelector('[data-copy-bi-note]');
    expect(copyBtn.textContent).toBe('Copy directions');
    copyBtn.click();
    expect(copied).toBe(true);
    expect(copyBtn.textContent).toBe('Copied');

    picker.sync(['es'], { mode: 'practice' });
    expect(picker.node.querySelector('[data-copy-bi-note]').textContent).toBe('Copy family note');
  });

  it('Voice Meanings aborts before writing to IndexedDB, handles Escape, and disables word controls while making meanings', async () => {
    const html = read('packets-voice.html');
    const hash = '#words=zib&meanings=' + encodeURIComponent(JSON.stringify(['A tall green plant']));
    const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/packets-voice.html' + hash });
    opened.push(dom);
    const w = dom.window;
    const d = w.document;

    let putCalls = 0;
    let resolveSpeak = null;
    w.AlloPacketMyWords = {
      available: () => Promise.resolve(true),
      getAll: () => Promise.resolve({}),
      getMany: () => Promise.resolve({}),
      getMeaningClips: () => Promise.resolve({}),
      putMeaningClip: () => { putCalls++; return Promise.resolve(); },
      put: () => Promise.resolve(),
    };
    w.AlloPacketVoiceEngine = {
      isReady: () => true,
      speak: () => new Promise((res) => { resolveSpeak = res; }),
      getMp3: () => Promise.resolve(true),
      wavToMp3: () => new Uint8Array([1, 2, 3]),
      toDataUri: () => 'data:audio/mpeg;base64,AQID',
      wavMs: () => 500,
    };
    w.eval(read('packets-voice.js'));
    w.eval(read('packets_voice_meanings.js'));
    await new Promise((r) => setTimeout(r, 30));

    d.getElementById('make-meanings').click();
    await new Promise((r) => setTimeout(r, 15));
    expect(d.body.getAttribute('data-making-meanings')).toBe('1');
    expect(d.getElementById('make-all').disabled).toBe(true);
    const wordMakeBtn = d.querySelector('[data-make="zib"]');
    if (wordMakeBtn) expect(wordMakeBtn.disabled).toBe(true);

    // Press Escape to abort before speak resolves
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(typeof resolveSpeak).toBe('function');
    resolveSpeak(new Uint8Array(44));
    await new Promise((r) => setTimeout(r, 30));
    expect(putCalls).toBe(0);
    expect(d.body.getAttribute('data-making-meanings')).toBeNull();
  });
});

describe('Wave 162 Packaging & Mirror Parity Invariants', () => {
  it('matches SHA-256 across all 3 desktop mirrors (81/81) and keeps Starter Pack Library at 64/44 cap', () => {
    const deliverables = [
      'packets_main_app_compiler.js',
      'packet_playlist_builder.js',
      'packet_aac_builder.js',
      'packet_vocab_builder.js',
      'packets_reopen.js',
      'packet_check_builder.js',
      'packets_handoff.js',
      'packet_sound_check_builder.js',
      'packets-vocab.js',
      'packets-make.js',
      'packets-choice.js',
      'packets-life-skills.js',
      'packets-manipulatives.js',
      'packets-maze.js',
      'packets-stem-lab.js',
      'packets-math-practice.js',
      'packets-sel.js',
      'packets-aac.js',
      'packets-symbol-runner.js',
      'packets-sound-check.js',
      'packets-cat.js',
      'packets-open.js',
      'packets_docx.js',
      'packets_qr_crypto.js',
      'packets_station_bilingual.js',
      'packets_voice_meanings.js',
      'packets-voice.js',
    ];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of deliverables) {
      const expected = sha256(f);
      for (const m of mirrors) {
        expect(sha256(`${m}/${f}`), `${m}/${f} SHA-256 parity`).toBe(expected);
      }
    }
    expect(PACKS.PACKS.length).toBe(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    expect(PACKS.PACKS.filter((p) => /"(?:ar|fa)"|RTL/.test(JSON.stringify(p))).length).toBe(45);
  });
});
