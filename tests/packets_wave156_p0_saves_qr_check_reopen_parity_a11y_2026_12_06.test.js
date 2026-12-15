// Wave 156 (2026-12-06): P0 Offline Runner Saves & Resume, Playlist WS_CORE & SVG Sanitization,
// Sealed QR CAT/Sound Check Diagnostic CSVs, Follow-Up & DOCX Aimline Separation,
// Check-Mode Answer Sealing (vocab_picture, sequence/sort opaque IDs, STEM contiguity/MC/diagrams/stretch),
// Check Reopen Key Guards (Manipulatives, Timeline, Sequence, Kitchen), CSP & Bundle/DOCX Parity,
// Mic Start Safety, Timed Math Paper Rules & CSV Formula Parity, Hidden-Word Diagram Filter, & WCAG Row Labels.
import { describe, it, expect, afterAll } from 'vitest';
import { PACKETS_SITE_PAGES } from './fixtures/packets_site_pages.js';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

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
  const wsCore = new Function(
    'window',
    read('word_sounds_core.js') + '\nreturn typeof createWordSoundsCore === "function" ? createWordSoundsCore() : (typeof WS_CORE !== "undefined" ? WS_CORE : null);',
  ).call(g, g);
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
  Object.defineProperty(d, 'readyState', { configurable: true, value: 'complete' });
  for (const [k, v] of Object.entries(storage)) {
    w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  }
  const downloads = [];
  const blobs = new Map();
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    const id = 'blob:w156-' + (++seq);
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

// ============================================================================
// WORKSTREAM A — Offline Runner Saves & Resume, Playlist Crash & SVG, QR CSV,
//                Follow-Up Drafts & Results DOCX Aimline Separation
// ============================================================================
describe('Wave 156 Workstream A — Offline Runner, Playlist, Sealed QR CSV & Results/Follow-Up', () => {
  it('A1: packets-open accepts both application/json & charset-qualified JSON; Sound Check & CAT emit application/json and resume from sn.items[storageKey]', async () => {
    const soundBuilder = require('../packet_sound_check_builder.js');
    const catBuilder = require('../packet_cat_builder.js');

    // Verify builders emit plain "application/json" and readStore() reads sn.items[storageKey]
    const scSrc = read('packet_sound_check_builder.js');
    const catSrc = read('packet_cat_builder.js');
    expect(scSrc).toContain('dl(lastFiles.jsonName,lastFiles.jsonText,"application/json")');
    expect(scSrc).not.toContain('application/json;charset=utf-8');
    expect(catSrc).toContain('dl(lastFiles.jsonName,lastFiles.jsonText,"application/json")');
    expect(catSrc).not.toContain('application/json;charset=utf-8');
    expect(scSrc).toContain('sn.items[storageKey]');
    expect(catSrc).toContain('sn.items[storageKey]');

    // Verify built Sound Check HTML embeds the fixed readStore & MIME type
    const scBuilt = soundBuilder.buildOfflineHtml({
      form: 'A',
      deliveryMode: 'student',
      learner: 'Owl1',
    });
    expect(scBuilt.html).toContain('dl(lastFiles.jsonName,lastFiles.jsonText,"application/json")');
    expect(scBuilt.html).toContain('sn.items[storageKey]');

    // Verify built CAT HTML embeds the fixed readStore & MIME type
    const catBuilt = catBuilder.buildOfflineHtml({
      title: 'Word Reading CAT',
      form: 'A',
      pool: {
        id: 'test-pool',
        title: 'Test Pool',
        items: [
          { id: 'c1', tier: 1, b: -2.0, word: 'cat', choices: ['cat', 'cap', 'cot', 'cut'] },
          { id: 'c2', tier: 2, b: -1.0, word: 'ship', choices: ['ship', 'shop', 'chip', 'slip'] },
        ],
      },
    });
    expect(catBuilt.html).toContain('dl(lastFiles.jsonName,lastFiles.jsonText,"application/json")');
    expect(catBuilt.html).toContain('sn.items[storageKey]');

    // Verify packets-open.js accepts both MIME types for .json files via postMessage from the running iframe
    const page = await mountPage('packets-open.html');
    const fileBytes = new TextEncoder().encode(scBuilt.html);
    const fakeFile = new page.w.File([fileBytes], 'sound-check.html', { type: 'text/html' });
    fakeFile.arrayBuffer = async () => fileBytes.buffer;
    const fileInput = page.d.getElementById('file');
    Object.defineProperty(fileInput, 'files', { configurable: true, value: [fakeFile] });
    fileInput.dispatchEvent(new page.w.Event('change', { bubbles: true }));
    await flush(6);
    const startBtn = page.d.getElementById('start');
    expect(startBtn).toBeTruthy();
    startBtn.click();
    await flush(4);

    const frame = page.d.querySelector('#run-host iframe');
    expect(frame).toBeTruthy();

    // 1) Legacy Sound Check/CAT file posting 'application/json;charset=utf-8'
    page.w.dispatchEvent(new page.w.MessageEvent('message', {
      origin: 'null',
      source: frame.contentWindow,
      data: {
        kind: 'alloflow-packet-save',
        name: 'legacy-sound-check-result.json',
        type: 'application/json;charset=utf-8',
        text: '{"kind":"alloflow-take-home-result","schemaVersion":3}',
      },
    }));
    await flush(2);
    expect(page.downloads.some((dl) => dl.download === 'legacy-sound-check-result.json')).toBe(true);

    // Wait >800ms throttle window, then test plain 'application/json'
    await new Promise((r) => setTimeout(r, 850));
    page.w.dispatchEvent(new page.w.MessageEvent('message', {
      origin: 'null',
      source: frame.contentWindow,
      data: {
        kind: 'alloflow-packet-save',
        name: 'new-cat-result.json',
        type: 'application/json',
        text: '{"kind":"alloflow-take-home-result","schemaVersion":3}',
      },
    }));
    await flush(2);
    expect(page.downloads.some((dl) => dl.download === 'new-cat-result.json')).toBe(true);

    // Reject disallowed MIME types (e.g. text/html disguised as .json)
    await new Promise((r) => setTimeout(r, 850));
    const beforeCount = page.downloads.length;
    page.w.dispatchEvent(new page.w.MessageEvent('message', {
      origin: 'null',
      source: frame.contentWindow,
      data: {
        kind: 'alloflow-packet-save',
        name: 'evil.json',
        type: 'text/html',
        text: '<script>alert(1)</script>',
      },
    }));
    await flush(2);
    expect(page.downloads.length).toBe(beforeCount);
  });

  it('A2: Unit Playlist resolves createWordSoundsCore() without WS_CORE crash and strips unsafe SVG on reopen', async () => {
    const loader = loadTakeHomeLoader();
    const verify = require('../packets_verify_core.js');
    const playlist = require('../packet_playlist_builder.js');
    const sel = require('../packet_sel_builder.js');

    // Create a Word Sounds packet stage with one safe SVG and one malicious SVG
    const safeSvg = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="8" height="8"/></svg>');
    const wsLesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: 'ws-stage-a2',
      revision: 'r1',
      title: 'Short A Words',
      language: 'en',
      mode: 'practice',
      images: { ok: safeSvg },
      activityTitles: { blending: 'Blend Sounds' },
      feedback: { correct: ['Nice!'], retry: 'Try again.' },
      blocks: [{
        activity: 'blending',
        items: [{ id: 'cat', word: 'cat', answer: 'cat', image: 'ok', text: 'cat', phonemes: ['k', 'a', 't'] }],
      }],
    };
    const wsHtml = loader.buildHtml(wsLesson, { core: loader._wsCore });
    const imp = playlist.importPacketAsStage(wsHtml, { verifyCore: verify });
    expect(imp.ok).toBe(true);

    // 1) Builder fallback: even when options.core is omitted and global WS_CORE is unset, createWordSoundsCore() works
    const prevWsCore = globalThis.WS_CORE;
    const prevCreate = globalThis.createWordSoundsCore;
    try {
      delete globalThis.WS_CORE;
      globalThis.createWordSoundsCore = () => loader._wsCore;
      const builtPl = playlist.buildPlaylistPacket({
        loader,
        title: 'Word Sounds + SEL Unit',
        stages: [imp.stage, { stageId: playlist.STAGE_CATALOG.find((s) => s.source === 'sel').id }],
        builders: { sel },
      });
      expect(builtPl.html).toContain('Word Sounds + SEL Unit');

      // 2) Tamper a reopened playlist's embedded lesson JSON to inject an unsafe SVG and verify readPlaylistPacket strips it
      const badSvg = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg/onload=alert(1)></svg>');
      const lessonRe = /(var lesson=)(\{[\s\S]*?\})(;\nvar labels=)/;
      const lm = lessonRe.exec(builtPl.html);
      expect(lm).toBeTruthy();
      const parsedLesson = JSON.parse(lm[2]);
      parsedLesson.images = Object.assign({}, parsedLesson.images || {}, { xss_img: badSvg, ok_img: safeSvg });
      const tamperedHtml = builtPl.html.replace(lessonRe, '$1' + JSON.stringify(parsedLesson).replace(/</g, '\\u003c') + '$3');

      const reopened = playlist.readPlaylistPacket(tamperedHtml, verify);
      expect(reopened.ok).toBe(true);
      const allReopenImages = Object.assign({}, ...(reopened.stages || []).map((s) => s.images || {}));
      expect(allReopenImages.xss_img).toBeUndefined();
      // Also verify direct cleanMediaMap inside readPlaylistPacket didn't keep xss_img in any stage
      expect(JSON.stringify(reopened.stages)).not.toContain('onload=alert');
    } finally {
      if (prevWsCore !== undefined) globalThis.WS_CORE = prevWsCore;
      else delete globalThis.WS_CORE;
      if (prevCreate !== undefined) globalThis.createWordSoundsCore = prevCreate;
      else delete globalThis.createWordSoundsCore;
    }

    // 3) Verify packets-playlist.js source checks createWordSoundsCore() without crashing when WS_CORE is absent
    const plPageSrc = read('packets-playlist.js');
    expect(plPageSrc).toContain('window.createWordSoundsCore');
    expect(plPageSrc).toContain('core: wsCore');
  });

  it('A3: packets-qr.js preserves CAT & Sound Check #score diagnostic fields in CSV and packets_results_reader ingests them with integrity ok', async () => {
    const reader = require('../packets_results_reader.js');
    const qrPage = await mountPage('packets-qr.html', {
      preload: ['packets_zip.js'],
      beforeParse: (w) => {
        Object.defineProperty(w, 'crypto', { configurable: true, value: globalThis.crypto });
      },
    });
    const Q = qrPage.w.AlloPacketQrCrypto;
    expect(Q).toBeTruthy();

    const pw = 'UnitTestQrPass9!';
    const kp = await Q.keyFromPassword(pw);

    // 1) Adaptive CAT result with full diagnostic fields
    const catResult = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'cat-qr-session-1',
      lessonId: 'cat-word-reading',
      lessonTitle: 'Adaptive Word Reading CAT',
      learnerName: 'OakFox2',
      packet: { id: 'cat-word-reading', version: '1', form: 'A', mode: 'probe', title: 'Adaptive Word Reading CAT' },
      startedLocal: '2026-12-06T09:00:00',
      finishedLocal: '2026-12-06T09:02:10',
      durationMs: 130000,
      activityTitles: { word_reading_cat: 'Adaptive Word Reading' },
      items: [
        { n: 1, itemId: 'cat1', activity: 'word_reading_cat', word: 'ship', target: 'ship', responses: ['ship'], correct: true, firstTry: true, attempts: 1, ms: 2100, scored: true, supports: {} },
        { n: 2, itemId: 'cat2', activity: 'word_reading_cat', word: 'train', target: 'train', responses: ['tran'], correct: false, firstTry: false, attempts: 1, ms: 3400, scored: true, supports: {} },
      ],
      score: {
        measure: 'word_reading_cat',
        score: 4,
        scoreUnit: 'tier_1_to_8',
        completion: 'complete',
        scoringVersion: 3,
        formVersion: 'A',
        attempt: 1,
        estimatedTier: 4,
        tierLow: 3,
        tierHigh: 5,
        theta: 0.42,
        se: 0.31,
        teachNextTier: 5,
        deliveryMode: 'student',
        audioFailures: 1,
        slowAudioUsed: true,
        stopReason: 'se_target',
        automatic: 1,
      },
    };
    const sealedCat = Q.sealResult(catResult, kp.publicKey);
    expect(sealedCat.code).toMatch(/^AFQR1:/);

    // Unlock via password input & paste textarea on packets-qr.html
    qrPage.d.getElementById('unlock-password').value = pw;
    qrPage.d.getElementById('code-input').value = sealedCat.code;
    qrPage.d.getElementById('code-add').click();
    for (let i = 0; i < 40 && qrPage.d.getElementById('collected-wrap').hidden; i++) await flush(3);
    expect(qrPage.d.getElementById('collected-wrap').hidden).toBe(false);

    // Export collected CSV/ZIP via the page's Open in Add up results button
    let handedZip = null;
    qrPage.w.AlloPacketHandoff.redirect = async (file) => { handedZip = file; };
    qrPage.w.AlloPacketHandoff.sendLiveResults = async () => false;
    qrPage.d.getElementById('open-results').click();
    await flush(8);
    expect(handedZip).toBeTruthy();

    const entries = listZipEntries(Buffer.from(handedZip.bytes));
    const csvName = Object.keys(entries).find((k) => /\.csv$/i.test(k));
    expect(csvName).toBeTruthy();
    const csvText = entries[csvName].toString('utf8');

    // Verify #score line contains diagnostic fields
    expect(csvText).toContain('"estimated_tier=4"');
    expect(csvText).toContain('"tier_low=3"');
    expect(csvText).toContain('"tier_high=5"');
    expect(csvText).toContain('"theta=0.42"');
    expect(csvText).toContain('"se=0.31"');
    expect(csvText).toContain('"teach_next_tier=5"');
    expect(csvText).toContain('"delivery_mode=student"');
    expect(csvText).toContain('"audio_failures=1"');
    expect(csvText).toContain('"slow_audio_used=1"');
    expect(csvText).toContain('"stop_reason=se_target"');

    // Verify packets_results_reader.js parses the Sealed QR CSV cleanly with intact SHA-256 integrity
    const parsed = await reader.read(csvText, { name: csvName });
    expect(parsed.ok).toBe(true);
    const sess = parsed.sessions[0];
    expect(sess.integrity).toBe('ok');
    expect(sess.score.estimatedTier).toBe(4);
    expect(sess.score.tierLow).toBe(3);
    expect(sess.score.tierHigh).toBe(5);
    expect(sess.score.theta).toBeCloseTo(0.42, 2);
    expect(sess.score.se).toBeCloseTo(0.31, 2);
    expect(sess.score.teachNextTier).toBe(5);
    expect(sess.score.deliveryMode).toBe('student');
    expect(sess.score.audioFailures).toBe(1);
    expect(sess.score.slowAudioUsed).toBe(true);
  });

  it('A4: Home Language Sound Lens uses kind:"word_sounds", Adaptive Skill Groups opens new tab without intercepting empty-word Sound Check links, & Results DOCX aimline separates paper from digital', () => {
    const followup = require('../packets_followup.js');
    // Build a Home Language Sound Lens contrast draft via followup source contract
    const fuSrc = read('packets_followup.js');
    expect(fuSrc).toMatch(/Sound Contrast Practice[\s\S]{0,80}/);
    expect(fuSrc).toMatch(/draft:\s*\{\s*kind:\s*'word_sounds',\s*title:\s*rep\.language\.name\s*\+\s*' Sound Contrast Practice'/);

    // Verify Adaptive Skill Groups and DOCX aimline separation in packets-results.js
    const resSrc = read('packets-results.js');
    expect(resSrc).toContain("handoff.redirectDraft(draft, 'packets-make.html', true)");
    expect(resSrc).toContain("if (!handoff || typeof handoff.redirectDraft !== 'function' || !(words && words.length)) return;");
    expect(resSrc).toContain("var aimPts = sr.kind === 'paper'");
    expect(resSrc).not.toContain('(sr.points || []).concat(paperFor(learner, sr)');
    // Verify onLaunchFollowup error path calls say(...) instead of empty catch
    expect(resSrc).toContain("say('Could not open the follow-up maker in this browser.');");
    expect(typeof followup.renderL1TransferCard).toBe('function');
  });
});

// ============================================================================
// WORKSTREAM B — Check-Mode Answer Sealing, Contiguity Grading, STEM Integrity
//                & Reopen Answer-Key Guards
// ============================================================================
describe('Wave 156 Workstream B — Check Security, STEM Integrity & Reopen Answer-Key Guards', () => {
  it('B1: vocab_picture Check mode seals choices as Picture 1..4 with zero word leak or cross-block oracle while preserving Practice mode', async () => {
    const loader = loadTakeHomeLoader();
    const verify = require('../packets_verify_core.js');
    const vocab = require('../packet_vocab_builder.js');
    const art = require('../word_sounds_packet_builder.js');
    const symbols = require('../word_sounds_symbols_en.js');
    for (const s of symbols.shards) symbols.add(JSON.parse(read(s.url)));
    const vocabBank = require('./fixtures/packets_vocab_bank_fixture.js');
    await vocabBank.load();

    const rows = vocab.draftRows({ words: ['bat', 'nest', 'owl', 'hunt', 'cat', 'apple'], bank: vocabBank, pictures: symbols });
    const chkLesson = vocab.lessonFromVocab({ loader, rows, types: ['picture', 'picword'], mode: 'check', pictures: symbols, art });
    const chkBuilt = vocab.buildVocabPacket({ lesson: chkLesson, loader, rows, bank: vocabBank });
    const parts = verify.readParts(chkBuilt.html);
    const picBlock = parts.lesson.blocks.find((b) => b.activity === 'vocab_picture');
    expect(picBlock).toBeTruthy();

    const scoredItems = picBlock.items.filter((it) => !it.practice);
    expect(scoredItems.length).toBeGreaterThan(0);
    for (const item of scoredItems) {
      expect(item.choices.map((c) => c.text)).toEqual(['Picture 1', 'Picture 2', 'Picture 3', 'Picture 4']);
      expect(item.answer).toBeUndefined(); // sealed in check hash/key
      expect(typeof item.answerHash === 'string' || typeof item.key === 'string' || typeof item.sealed === 'string' || typeof item.k === 'string').toBe(true);
      for (const c of item.choices) {
        expect(['bat', 'nest', 'owl', 'hunt', 'cat', 'apple']).not.toContain(c.text.toLowerCase());
      }
    }

    // Practice mode preserves choice word labels
    const prLesson = vocab.lessonFromVocab({ loader, rows, types: ['picture'], mode: 'practice', pictures: symbols, art });
    const prBlock = prLesson.blocks.find((b) => b.activity === 'vocab_picture');
    expect(prBlock.items[0].choices.some((c) => ['bat', 'nest', 'owl', 'hunt', 'cat', 'apple'].includes(c.text))).toBe(true);
  });

  it('B2: sort/sequence/choice_board Check mode emits opaque FNV-1a IDs & shuffled cards; compiler aligns 3-step Timeline minimum, 6-cat/24-card limits, and drops orphan cards', () => {
    const adapters = require('../packet_sort_write_adapters.js');
    const compiler = require('../packets_main_app_compiler.js');

    // 1) Sequence Order Check emits opaque k... IDs (never sequential s1,s2,s3)
    const seqPrep = adapters.ADAPTERS.sequence_order.prepare({
      id: 'seq-1',
      prompt: 'Put in order',
      steps: [
        { id: 's1', text: 'First seed' },
        { id: 's2', text: 'Sprout grows' },
        { id: 's3', text: 'Leaf opens' },
        { id: 's4', text: 'Flower blooms' },
      ],
    }, { mode: 'probe' });
    expect(seqPrep.item.steps.map((s) => s.id)).not.toEqual(['s1', 's2', 's3', 's4']);
    for (const st of seqPrep.item.steps) {
      expect(st.id).toMatch(/^k[a-z0-9]{3,6}$/);
    }
    const seqAnswer = seqPrep.item.answer;
    expect(seqAnswer).toBeTruthy();
    expect(adapters.ADAPTERS.sequence_order.score(seqPrep.item, seqAnswer, seqAnswer).correct).toBe(true);

    // 2) Concept Sort Check emits opaque card IDs AND shuffles strippedCards off category grouping
    const sortPrep = adapters.ADAPTERS.concept_sort.prepare({
      id: 'sort-1',
      prompt: 'Sort states',
      categories: [{ id: 'solid', label: 'Solid' }, { id: 'liquid', label: 'Liquid' }],
      cards: [
        { id: 'c1', text: 'Rock', category: 'solid' },
        { id: 'c2', text: 'Ice', category: 'solid' },
        { id: 'c3', text: 'Brick', category: 'solid' },
        { id: 'c4', text: 'Water', category: 'liquid' },
        { id: 'c5', text: 'Juice', category: 'liquid' },
        { id: 'c6', text: 'Milk', category: 'liquid' },
      ],
    }, { mode: 'probe' });
    for (const c of sortPrep.item.cards) {
      expect(c.id).toMatch(/^k[a-z0-9]{3,6}$/);
      expect(c.category).toBeUndefined();
    }
    expect(sortPrep.item.cards.map((c) => c.text)).not.toEqual(['Rock', 'Ice', 'Brick', 'Water', 'Juice', 'Milk']);

    // 3) 6 categories / 24 cards & dropping orphan cards (not silently assigning to Category 1!)
    const normSort = adapters.normalizeConceptSortItem({
      categories: [
        { id: 'g1', label: 'G1' }, { id: 'g2', label: 'G2' }, { id: 'g3', label: 'G3' },
        { id: 'g4', label: 'G4' }, { id: 'g5', label: 'G5' }, { id: 'g6', label: 'G6' },
      ],
      cards: [
        { text: 'A1', category: 'g1' }, { text: 'A2', category: 'g2' }, { text: 'A3', category: 'g3' },
        { text: 'A4', category: 'g4' }, { text: 'A5', category: 'g5' }, { text: 'A6', category: 'g6' },
        { text: 'OrphanCard', category: 'NON_EXISTENT_CAT' },
      ],
    });
    expect(normSort.categories).toHaveLength(6);
    expect(normSort.cards).toHaveLength(6);
    expect(normSort.cards.some((c) => c.text === 'OrphanCard')).toBe(false);

    // 4) Compiler rejects 2-step Timeline cleanly at inspection (< 3 steps)
    const twoStepTl = compiler.inspectBundle({
      timeline: { title: 'Too Short', events: [{ title: 'Step A', date: '1900' }, { title: 'Step B', date: '1910' }] },
    });
    const tlArt = (twoStepTl.artifacts || []).find((a) => a.kind === 'timeline' || a.type === 'timeline');
    expect(tlArt).toBeUndefined();
  });

  it('B3: STEM Lab enforces tile contiguity in Check mode, shuffles MC starters off index 0, renders angle SVG diagrams in Paper/HTML/DOCX, and preserves stretchItems', async () => {
    const loader = loadTakeHomeLoader();
    const verify = require('../packets_verify_core.js');
    const stem = require('../packet_stem_lab_builder.js');
    const docx = require('../packets_docx.js');
    const zip = require('../packets_zip.js');

    // 1) stem_geometry_grid Check mode enforces requireContiguous (;c=0 rejected, ;c=1 accepted)
    const geoPrep = stem.ADAPTERS.stem_geometry_grid.prepare({
      id: 'geo-c1',
      geoMode: 'tiles',
      prompt: 'Build a shape with area 6',
      targetArea: 6,
      requireContiguous: true,
    }, { mode: 'probe' });
    expect(geoPrep.item.requireContiguous).toBe(true);
    expect(stem.ADAPTERS.stem_geometry_grid.score(geoPrep.item, geoPrep.item.answer, 'a=6;p=14;c=0').correct).toBe(false);
    expect(stem.ADAPTERS.stem_geometry_grid.score(geoPrep.item, geoPrep.item.answer, 'a=6;p=10;c=1').correct).toBe(true);

    // 2) STEM Lab MC starters shuffle original choices[0] off index 0 in both Practice and Check
    for (const act of ['stem_circuit', 'stem_data_explorer', 'stem_forces_lever']) {
      const starter = stem.starters().find((s) => s.activity === act && s.items.some((it) => Array.isArray(it.choices) && it.choices.length >= 2));
      expect(starter).toBeTruthy();
      const origFirst = starter.items.find((it) => Array.isArray(it.choices) && it.choices.length >= 2).choices[0];
      const prLesson = stem.lessonFromStemLab(Object.assign({}, starter, { starterId: starter.id, mode: 'practice' }));
      const prItem = prLesson.blocks[0].items.find((it) => Array.isArray(it.choices) && it.choices.length >= 2);
      expect(prItem.choices[0]).not.toBe(origFirst);

      const rawMc = starter.items.find((it) => Array.isArray(it.choices) && it.choices.length >= 2);
      const chkPrep = stem.ADAPTERS[act].prepare(rawMc, { mode: 'probe' });
      expect(chkPrep.item.choices[0]).not.toBe(origFirst);
    }

    // 3) packets-stem-lab.html CSP allows img-src 'self' data:;
    const stemHtml = read('packets-stem-lab.html');
    expect(stemHtml).toContain("img-src 'self' data:;");

    // 4) Angle starter renders SVG angle diagrams in Paper, Printable HTML, and DOCX without leaking degree numbers + preserves stretchItems
    const page = await mountPage('packets-stem-lab.html', { preload: ['packets_zip.js', 'packets_docx.js'] });
    const angleBtn = page.d.querySelector('[data-starter-id="geom_angles_triangles"]');
    expect(angleBtn).toBeTruthy();
    angleBtn.click();
    await flush(2);
    page.d.getElementById('next-1').click();
    page.d.getElementById('next-2').click();
    await flush(5);

    // Paper sheet contains angle SVG diagrams without degree numbers (e.g. "45°" or "135°")
    const paperSheet = page.d.getElementById('paper-stem-sheet');
    const paperSvgs = paperSheet.querySelectorAll('svg.paper-stem-angle-svg');
    expect(paperSvgs.length).toBeGreaterThan(0);
    expect(paperSheet.textContent).not.toMatch(/\b(45|135|90)\s*°/);

    // Printable HTML download contains angle SVG diagrams without leaking degrees
    page.d.getElementById('download-worksheet').click();
    await flush(3);
    const htmlDl = page.downloads.find((d) => /\.html$/i.test(d.download));
    expect(htmlDl).toBeTruthy();
    const wsHtmlText = (await blobBytes(htmlDl.blob)).toString('utf8');
    expect(wsHtmlText).toContain('ws-angle-svg');
    expect(wsHtmlText).toContain('<svg');

    // DOCX payload & download passes SVG angle diagrams through prepareImagesAsync and embeds spatial descriptions without leaking degrees
    const seenAngleSvgs = [];
    const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    page.w.AlloPacketDocx.prepareImagesAsync = async (model) => {
      const cloned = JSON.parse(JSON.stringify(model));
      (cloned.sections || []).forEach((sec) => {
        (sec.items || []).forEach((it) => {
          if (it && typeof it.imgUri === 'string' && it.imgUri.startsWith('data:image/svg+xml')) {
            seenAngleSvgs.push(decodeURIComponent(it.imgUri.split(',')[1] || ''));
            it.imgUri = tinyPng;
          }
        });
      });
      return cloned;
    };
    page.d.getElementById('download-docx').click();
    await flush(5);
    expect(seenAngleSvgs.length).toBeGreaterThanOrEqual(2);
    expect(seenAngleSvgs[0]).toContain('<svg');
    const docxDl = page.downloads.find((d) => /\.docx$/i.test(d.download));
    expect(docxDl).toBeTruthy();
    const docxEntries = listZipEntries(await blobBytes(docxDl.blob));
    const docXml = docxEntries['word/document.xml'].toString('utf8');
    const studentDocXml = docXml.split('Teacher Answer Key')[0];
    expect(studentDocXml).toContain('<w:drawing>');
    expect(studentDocXml).toContain('Base ray points toward 3 o\u2019clock');
    expect(studentDocXml).not.toMatch(/45°|120°|135°/);

    // Stretch items preserved across Data Explorer build + reopen
    const dataStarter = stem.starters().find((s) => s.activity === 'stem_data_explorer' && s.stretchItems && s.stretchItems.length);
    expect(dataStarter).toBeTruthy();
    const dataBuilt = stem.buildStemLabPacket(Object.assign({}, dataStarter, {
      loader,
      starterId: dataStarter.id,
      activity: 'stem_data_explorer',
      mode: 'practice',
      adaptiveScaffold: true,
    }));
    const reopenedData = stem.readStemLabPacket(dataBuilt.html, verify);
    expect(reopenedData.ok).toBe(true);
    expect(Array.isArray(reopenedData.stretchItems) && reopenedData.stretchItems.length).toBe(dataStarter.stretchItems.length);
  });

  it('B4: Check-mode reopen blocks silent answer fabrication across Manipulatives, Timeline, Sequence/Choice Board, and Kitchen Safety', async () => {
    const loader = loadTakeHomeLoader();
    const verify = require('../packets_verify_core.js');
    const manip = require('../packet_manipulative_builder.js');
    const choice = require('../packet_choice_builder.js');
    const adapters = require('../packet_sort_write_adapters.js');
    const life = require('../packet_life_skills_builder.js');
    const compiler = require('../packets_main_app_compiler.js');

    // 1) Manipulatives: Check-mode reopen emits '?' and blocks Step 2 -> Step 3
    const manipCheck = manip.buildManipulativePacket({
      loader,
      activity: 'manip_base_ten',
      mode: 'probe',
      title: 'Base 10 Check',
    });
    const manipRe = manip.readManipulativePacket(manipCheck.html, verify);
    expect(manipRe.ok).toBe(true);
    const manipTxt = manip.formatItemsText('manip_base_ten', manipRe.items);
    expect(manipTxt).toMatch(/^\?\s*\|/m);

    const mPage = await mountPage('packets-manipulatives.html');
    const mBytes = new TextEncoder().encode(manipCheck.html);
    const mFile = new mPage.w.File([mBytes], 'base10-check.html', { type: 'text/html' });
    mFile.arrayBuffer = async () => mBytes.buffer;
    const mIn = mPage.d.getElementById('reopen-file');
    Object.defineProperty(mIn, 'files', { configurable: true, value: [mFile] });
    mIn.dispatchEvent(new mPage.w.Event('change', { bubbles: true }));
    await flush(5);
    mPage.d.getElementById('next-2').click();
    await flush(2);
    expect(mPage.d.getElementById('step-2-problem').textContent).toContain('Replace ?');

    // 2) Sequence Order Check reopen prefixes '? ' and blocks Step 2 -> Step 3 in packets-choice.html
    const seqTpl = choice.templates().find((t) => t.activity === 'sequence_order');
    const seqCheck = choice.buildChoicePacket({
      loader,
      adapters,
      activity: 'sequence_order',
      items: [seqTpl.item],
      mode: 'probe',
    });
    const cPage = await mountPage('packets-choice.html');
    const cBytes = new TextEncoder().encode(seqCheck.html);
    const cFile = new cPage.w.File([cBytes], 'seq-check.html', { type: 'text/html' });
    cFile.arrayBuffer = async () => cBytes.buffer;
    const cIn = cPage.d.getElementById('reopen-file');
    Object.defineProperty(cIn, 'files', { configurable: true, value: [cFile] });
    cIn.dispatchEvent(new cPage.w.Event('change', { bubbles: true }));
    await flush(5);
    expect(cPage.d.getElementById('f-sq-steps').value.startsWith('? ')).toBe(true);
    cPage.d.getElementById('next-2').click();
    await flush(2);
    expect(cPage.d.getElementById('step-2-problem').textContent).toContain('leading ?');

    // 3) Timeline Check reopen in compiler emits order: '?' and flags placeholder answers
    const tlCompiled = compiler.compileActivityPacket({
      title: 'Water Cycle Timeline',
      mode: 'probe',
      loader,
      adapters,
      artifact: {
        kind: 'timeline',
        id: 'tl-1',
        title: 'Water Cycle',
        events: [
          { title: 'Evaporation', date: 'Step 1' },
          { title: 'Condensation', date: 'Step 2' },
          { title: 'Precipitation', date: 'Step 3' },
        ],
      },
    });
    const tlBack = compiler.readCompiledPacket(tlCompiled.html, verify);
    expect(tlBack.ok).toBe(true);
    expect(tlBack.artifact.order).toBe('?');
    const tlInsp = compiler.inspectArtifact(tlBack.artifact);
    expect(tlInsp.ok).toBe(false);
    expect(tlInsp.error).toContain('Replace every "?" placeholder');

    // 4) Life Skills Kitchen sequence Check reopen prefixes '? ' and fails validateItemsText + parseItemsText
    const kitStarter = life.STARTER_SETS.find((s) => s.activity === 'life_kitchen' && s.items.some((i) => i.task === 'sequence'));
    expect(kitStarter).toBeTruthy();
    const kitCheck = life.buildLifeSkillsPacket({
      loader,
      starterId: kitStarter.id,
      activity: 'life_kitchen',
      mode: 'probe',
    });
    const kitRe = life.readLifeSkillsPacket(kitCheck.html, verify);
    expect(kitRe.ok).toBe(true);
    const kitTxt = life.formatItemsText('life_kitchen', kitRe.items);
    expect(kitTxt).toContain('| ? ');
    const kitSeqOnly = kitTxt.split('\n').filter((l) => /^sequence\b/i.test(l.trim())).join('\n');
    expect(kitSeqOnly).toContain('| ? ');
    expect(life.validateItemsText('life_kitchen', kitSeqOnly)).toContain('leading ?');
    const parsedSeq = life.parseItemsText('life_kitchen', kitTxt).filter((i) => i.task === 'sequence');
    expect(parsedSeq).toHaveLength(0);
  });
});

// ============================================================================
// WORKSTREAM C — CSP, Print/DOCX/Bundle Parity, Mic Safety & CSV/Scoring
// ============================================================================
describe('Wave 156 Workstream C — CSP, Print/DOCX/Bundle Parity, Recording Safety & CSV/Scoring', () => {
  it('C1: Math Practice CSP allows data: images, Independent HTML/DOCX omits Worked Examples, and Compile Adventure DOCX resolves c.to', async () => {
    expect(read('packets-math-practice.html')).toContain("img-src 'self' data:;");

    const mp = await mountPage('packets-math-practice.html', { preload: ['packets_zip.js', 'packets_docx.js'] });
    const kindRadio = mp.d.querySelector('input[name="kind"][value="mul"]') || mp.d.querySelector('input[name="kind"]');
    kindRadio.checked = true;
    kindRadio.dispatchEvent(new mp.w.Event('change', { bubbles: true }));
    await flush(2);
    const setRadio = mp.d.querySelector('input[name="set"]');
    if (setRadio) {
      setRadio.checked = true;
      setRadio.dispatchEvent(new mp.w.Event('change', { bubbles: true }));
    }
    mp.d.getElementById('next-1').click();
    await flush(3);
    const methRadio = mp.d.querySelector('input[name="method"]');
    if (methRadio) {
      methRadio.checked = true;
      methRadio.dispatchEvent(new mp.w.Event('change', { bubbles: true }));
    }
    mp.d.getElementById('next-2').click();
    for (let i = 0; i < 40 && mp.d.getElementById('download-bundle').hidden; i++) await flush(3);

    // Download Classroom Bundle and inspect Independent HTML vs Scaffolded HTML
    mp.d.getElementById('download-bundle').click();
    await flush(12);
    const zipDl = mp.downloads.find((d) => /\.zip$/i.test(d.download));
    expect(zipDl).toBeTruthy();
    const entries = listZipEntries(await blobBytes(zipDl.blob));
    const scaffHtml = entries['02-Worksheet-Scaffolded.html'].toString('utf8');
    const indepHtml = entries['03-Worksheet-Independent.html'].toString('utf8');
    const keyHtml = entries['04-Teacher-Answer-Key.html'].toString('utf8');
    expect(scaffHtml).toContain('Worked Example');
    expect(indepHtml).not.toContain('Worked Example');
    expect(keyHtml).not.toContain('Worked Example');

    // Independent DOCX also omits Worked Example Reference
    const indepDocxXml = listZipEntries(entries['06-Worksheet-Independent.docx'])['word/document.xml'].toString('utf8');
    expect(indepDocxXml).not.toContain('Worked Example');

    // Compile Adventure DOCX resolves c.to branch destinations
    const compileSrc = read('packets-compile.js');
    expect(compileSrc).toContain('c.to || c.next || c.nextSceneId || c.target');
  });

  it('C2: Read-Along Check mode suppresses customSupports in HTML/DOCX/Cornell, Bundle 04-Editable-Worksheet.docx omits Answer Key, and throwing recorder.start() releases mic', async () => {
    let tracksStopped = 0;
    const ra = await mountPage('packets-read-along.html', {
      preload: ['packets_zip.js', 'packets_docx.js'],
      beforeParse: (w) => {
        w.navigator.mediaDevices = {
          getUserMedia: async () => ({
            getTracks: () => [{ stop: () => { tracksStopped++; } }],
          }),
        };
        w.MediaRecorder = function () {
          this.state = 'inactive';
          this.start = () => { throw new Error('Hardware mic busy'); };
          this.stop = () => {};
        };
      },
    });
    const api = ra.w.AlloPacketReadAlongPage;
    expect(api).toBeTruthy();

    // Populate a passage, wait for 250ms debounce, then add custom support & check-in question
    ra.d.getElementById('f-title').value = 'River Habitats';
    ra.d.getElementById('f-text').value = 'The river flows into the quiet valley. Otters build dens along the muddy bank.';
    ra.d.getElementById('f-text').dispatchEvent(new ra.w.Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 320));
    ra.d.getElementById('sup-quote').value = 'valley';
    ra.d.getElementById('sup-text').value = 'Low land between hills — SECRET_SUPPORT_HINT';
    ra.d.getElementById('sup-add').click();
    ra.d.getElementById('chk-prompt').value = 'Where do otters build dens?';
    ra.d.getElementById('chk-choices').value = 'Muddy bank\nDesert sand';
    ra.d.getElementById('chk-add').click();
    await flush(3);

    // 1) Throwing recorder.start() in recordSupport & recordQuestion releases mic tracks and resets state.rec
    const supRecBtn = ra.d.querySelector('[data-sup-record]');
    expect(supRecBtn).toBeTruthy();
    supRecBtn.click();
    await flush(3);
    expect(tracksStopped).toBeGreaterThanOrEqual(1);
    expect(api.state.rec).toBeNull();
    expect(ra.d.getElementById('sup-problem').textContent).toContain('could not start microphone');

    const prevStopped = tracksStopped;
    const chkRecBtn = ra.d.querySelector('[data-chk-record]');
    expect(chkRecBtn).toBeTruthy();
    chkRecBtn.click();
    await flush(3);
    expect(tracksStopped).toBeGreaterThan(prevStopped);
    expect(api.state.rec).toBeNull();
    expect(ra.d.getElementById('chk-problem').textContent).toContain('could not start microphone');

    // 2) Switch to Check mode via #chk-help-mode = 'check' and verify customSupports suppressed across HTML, Cornell Notes & DOCX
    const helpSel = ra.d.getElementById('chk-help-mode');
    expect(helpSel).toBeTruthy();
    helpSel.value = 'check';
    helpSel.dispatchEvent(new ra.w.Event('change', { bubbles: true }));
    await flush(6);

    // Direct HTML worksheet & Cornell Notes & DOCX via bundle (stub AlloPacketPrintCards so ensurePrintCards resolves immediately in JSDOM)
    ra.w.AlloPacketPrintCards = {};
    for (let i = 0; i < 40 && !(api.state && api.state.built && api.state.built.html); i++) await flush(2);
    expect(api.state.built && api.state.built.html).toBeTruthy();

    ra.d.getElementById('download-bundle').click();
    await flush(8);
    const zipDl = ra.downloads.find((d) => /\.zip$/i.test(d.download));
    expect(zipDl).toBeTruthy();
    const entries = listZipEntries(await blobBytes(zipDl.blob));
    const stuHtml = entries['02-Student-Worksheet.html'].toString('utf8');
    const cornellHtml = entries['05-Cornell-Notes.html'].toString('utf8');
    const editDocxXml = listZipEntries(entries['04-Editable-Worksheet.docx'])['word/document.xml'].toString('utf8');

    expect(stuHtml).not.toContain('SECRET_SUPPORT_HINT');
    expect(cornellHtml).not.toContain('SECRET_SUPPORT_HINT');
    expect(editDocxXml).not.toContain('SECRET_SUPPORT_HINT');
    expect(editDocxXml).not.toContain('Teacher Answer Key');
  });

  it('C3: Vocab awaits built-in pictures for Frayer/Flashcards/Bundle & preserves 2-/4-distractor reopen/swap; SEL uses plain strings & DOCX boxes (no bullets)', async () => {
    const selBuilder = require('../packet_sel_builder.js');
    const docx = require('../packets_docx.js');
    const zip = require('../packets_zip.js');

    // 1) SEL Quick Board steps are plain strings (no [object Object]) and DOCX uses boxes (not bullets)
    const qbLesson = selBuilder.lessonFromSel({ quickBoardId: 'sel_qb_calming_corner' });
    const ftBlock = qbLesson.blocks.find((b) => b.activity === 'sel_first_then');
    expect(ftBlock).toBeTruthy();
    expect(ftBlock.items[0].steps.every((s) => typeof s === 'string')).toBe(true);

    const selPage = await mountPage('packets-sel.html', { preload: ['packets_zip.js', 'packets_docx.js'] });
    const qbBtn = selPage.d.querySelector('[data-quick-board="sel_qb_calming_corner"]');
    if (qbBtn) qbBtn.click();
    selPage.d.getElementById('next-1').click();
    selPage.d.getElementById('next-2').click();
    await flush(5);
    expect(selPage.d.getElementById('paper-sel-sheet').textContent).not.toContain('[object Object]');

    selPage.d.getElementById('download-docx').click();
    await flush(5);
    const selDocxDl = selPage.downloads.find((d) => /\.docx$/i.test(d.download));
    expect(selDocxDl).toBeTruthy();
    const selXml = listZipEntries(await blobBytes(selDocxDl.blob))['word/document.xml'].toString('utf8');
    expect(selXml).toContain('First-Then Step Model');
    expect(selXml).not.toContain('[object Object]');
    expect(read('packets-sel.js')).not.toContain("type: 'bullets'");

    // 2) Vocab: withVocabPicturesReady wraps Frayer/Flashcards/Bundle & 2..4 customWrong accepted on reopen
    const vocabPageSrc = read('packets-vocab.js');
    expect(vocabPageSrc).toContain('var withVocabPicturesReady = function');
    expect(vocabPageSrc).toContain('withVocabPicturesReady(function ()');
    expect(vocabPageSrc).toContain('var minW = Number(builder.MIN_WRONG) || 2;');
    expect(vocabPageSrc).toContain('var countSlots = (Array.isArray(activeWrong) && activeWrong.length) || builder.WRONG || 3;');
  });

  it('C4: Timed Math paper entry enforces ended_early / <20s null score / prorated / scoringVersion: 3 & all 9 CSV serializers match hardened formula regex', async () => {
    const reader = require('../packets_results_reader.js');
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

    let handed = null;
    mc.w.AlloPacketHandoff.redirect = async (file) => { handed = file; };

    // 1) Stopped early (10 attempted < totalItems, 60s < 120s limit) -> completion: 'ended_early', score: null, scoringVersion: 3
    mc.d.getElementById('f-ps-learner').value = ' =SUM(A1)'; // leading-space formula trigger also tests CSV integrity parity!
    mc.d.getElementById('f-ps-correct').value = '8';
    mc.d.getElementById('f-ps-attempted').value = '10';
    mc.d.getElementById('f-ps-digits').value = '16';
    mc.d.getElementById('f-ps-seconds').value = '60';
    mc.d.getElementById('f-ps-seconds').dispatchEvent(new mc.w.Event('input', { bubbles: true }));
    expect(mc.d.getElementById('ps-preview').textContent).toContain('stopped early');

    mc.d.getElementById('ps-open-results').click();
    await flush(3);
    const earlyJson = JSON.parse(Buffer.from(handed.bytes).toString('utf8'));
    expect(earlyJson.score.completion).toBe('ended_early');
    expect(earlyJson.score.score).toBeNull();
    expect(earlyJson.score.scoringVersion).toBe(3);

    const earlyRead = await reader.read(Buffer.from(handed.bytes).toString('utf8'), { name: handed.name });
    expect(earlyRead.ok).toBe(true);
    expect(earlyRead.sessions[0].integrity).toBe('ok');
    expect(earlyRead.sessions[0].flags).not.toContain('file_changed');
    expect(earlyRead.sessions[0].score.score).toBeNull();
    expect(earlyRead.sessions[0].score.noScore).toBe('stopped_early');

    // 2) Finished all items in 15s (<20s) -> score: null, noScore: 'too_fast'
    const totalCount = mc.d.querySelectorAll('#paper-learner .pi').length;
    expect(totalCount).toBeGreaterThan(10);
    mc.d.getElementById('f-ps-learner').value = '|cmdStudent';
    mc.d.getElementById('f-ps-correct').value = String(totalCount);
    mc.d.getElementById('f-ps-attempted').value = String(totalCount);
    mc.d.getElementById('f-ps-digits').value = String(totalCount * 2);
    mc.d.getElementById('f-ps-seconds').value = '15';
    mc.d.getElementById('f-ps-seconds').dispatchEvent(new mc.w.Event('input', { bubbles: true }));
    expect(mc.d.getElementById('ps-preview').textContent).toContain('under 20s');
    mc.d.getElementById('ps-open-results').click();
    await flush(3);
    const fastJson = JSON.parse(Buffer.from(handed.bytes).toString('utf8'));
    expect(fastJson.score.completion).toBe('complete');
    expect(fastJson.score.score).toBeNull();
    const fastRead = await reader.read(Buffer.from(handed.bytes).toString('utf8'), { name: handed.name });
    expect(fastRead.sessions[0].integrity).toBe('ok');
    expect(fastRead.sessions[0].score.noScore).toBe('too_fast');

    // 3) Finished all items in 60s (>=20s, <120s) -> prorated: true, score = digits * 60 / 60
    mc.d.getElementById('f-ps-seconds').value = '60';
    mc.d.getElementById('f-ps-seconds').dispatchEvent(new mc.w.Event('input', { bubbles: true }));
    expect(mc.d.getElementById('ps-preview').textContent).toContain('prorated');
    mc.d.getElementById('ps-open-results').click();
    await flush(3);
    const proJson = JSON.parse(Buffer.from(handed.bytes).toString('utf8'));
    expect(proJson.score.prorated).toBe(true);
    expect(proJson.score.score).toBe(totalCount * 2);
    const proRead = await reader.read(Buffer.from(handed.bytes).toString('utf8'), { name: handed.name });
    expect(proRead.sessions[0].integrity).toBe('ok');
    expect(proRead.sessions[0].score.prorated).toBe(true);
    expect(proRead.sessions[0].flags).not.toContain('score_differs');

    // 4) All hardened CSV serializers across the 6 modified files contain the full formula-injection regex
    const HARDENED = '/^(?:[\\t\\r\\n\\v\\f\\u00A0\\uFEFF ]*[=+\\-@|]|[\\t\\r\\n])/';
    for (const rel of [
      'packets-check.js',
      'packet_sound_check_builder.js',
      'packet_cat_builder.js',
      'packets-results.js',
      'packets-sound-check.js',
      'packets-cat.js',
    ]) {
      expect(read(rel)).toContain(HARDENED);
    }
  });
});

// ============================================================================
// WORKSTREAM D — Hidden-Word Diagram Filter, WCAG Row Labels & Mirror/Site Parity
// ============================================================================
describe('Wave 156 Workstream D — Hidden-Word Diagram Filter, WCAG Labels & Mirror/Site Parity', () => {
  it('D1: word_practice_media suppresses self-labeling curriculum diagrams on hidden-word activities while allowing diagrams on visible-word activities', () => {
    const g = {};
    g.window = g;
    new Function('window', read('word_sounds_core.js') + '\nwindow.WS_CORE = typeof createWordSoundsCore === "function" ? createWordSoundsCore() : window.WS_CORE;').call(g, g);
    new Function('window', read('word_practice_core.js')).call(g, g);
    new Function('window', read('word_practice_media.js')).call(g, g);
    const media = g.AlloWordPracticeMedia;
    expect(typeof media.buildWordSoundsWorksheetHtml).toBe('function');

    const diagramSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><circle cx="40" cy="40" r="30"/><text x="40" y="42">Equator</text></svg>';
    const cleanSymSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><circle cx="40" cy="40" r="30"/><line x1="10" y1="40" x2="70" y2="40"/></svg>';

    const fakeMatcher = {
      matchWord: (item, opts) => {
        if (opts && opts.preferDiagrams) {
          return { svg: diagramSvg, set: 'diagram', matchType: 'diagram' };
        }
        return { svg: cleanSymSvg, set: 'mulberry', matchType: 'symbol' };
      },
    };

    const hiddenHtml = media.buildWordSoundsWorksheetHtml({
      title: 'Earth Science Spelling',
      blocks: [
        { activity: 'missing_letter', items: [{ word: 'equator' }] },
        { activity: 'word_scramble', items: [{ word: 'equator' }] },
        { activity: 'spelling_bee', items: [{ word: 'equator' }] },
        { activity: 'counting', items: [{ word: 'equator' }] },
      ],
    }, {
      pictures: true,
      matcher: fakeMatcher,
    });

    // Extract the missing_letter, word_scramble, and spelling_bee sections and confirm diagram SVG text ("Equator") is NOT embedded there
    const extractSec = (act) => {
      const m = new RegExp('<section class="ws-section" data-activity="' + act + '">[\\s\\S]*?<\\/section>').exec(hiddenHtml);
      return m ? m[0] : '';
    };
    for (const act of ['missing_letter', 'word_scramble', 'spelling_bee']) {
      const sec = extractSec(act);
      expect(sec).toContain('<img ');
      const srcMatch = /src="data:image\/svg\+xml[^"]*,([^"]+)"/.exec(sec);
      expect(srcMatch).toBeTruthy();
      const decodedSvg = decodeURIComponent(srcMatch[1]);
      expect(decodedSvg.toLowerCase()).not.toContain('equator');
      expect(decodedSvg).toContain('<line');
    }

    // Visible-word section ('counting') still gets the curriculum diagram!
    const countSec = extractSec('counting');
    const countSrc = /src="data:image\/svg\+xml[^"]*,([^"]+)"/.exec(countSec);
    expect(countSrc).toBeTruthy();
    expect(decodeURIComponent(countSrc[1])).toContain('Equator');
  });

  it('D2: Read-Along support/question rows and Word Practice Picture Manager buttons expose WCAG item-contextual aria-labels', async () => {
    const ra = await mountPage('packets-read-along.html');
    ra.d.getElementById('f-title').value = 'A11y Check';
    ra.d.getElementById('f-text').value = 'The fox jumps over the log. The owl watches from the oak tree.';
    ra.d.getElementById('f-text').dispatchEvent(new ra.w.Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 320));
    ra.d.getElementById('sup-quote').value = 'fox';
    ra.d.getElementById('sup-text').value = 'A clever woodland animal.';
    ra.d.getElementById('sup-add').click();
    ra.d.getElementById('chk-prompt').value = 'Where does the owl watch from?';
    ra.d.getElementById('chk-choices').value = 'Oak tree\nRiver bank';
    ra.d.getElementById('chk-add').click();
    await flush(2);

    const supRec = ra.d.querySelector('[data-sup-record]');
    const supMake = ra.d.querySelector('[data-sup-make]');
    const supRm = ra.d.querySelector('[data-sup-remove]');
    expect(supRec.getAttribute('aria-label')).toBe('Record support 1');
    expect(supMake.getAttribute('aria-label')).toBe('Make with voice for support 1');
    expect(supRm.getAttribute('aria-label')).toBe('Remove support 1');

    const chkRec = ra.d.querySelector('[data-chk-record]');
    const chkVoice = ra.d.querySelector('[data-chk-voice]');
    const chkRm = ra.d.querySelector('[data-chk-remove]');
    expect(chkRec.getAttribute('aria-label')).toBe('Record question 1');
    expect(chkVoice.getAttribute('aria-label')).toBe('Make voice for question 1');
    expect(chkRm.getAttribute('aria-label')).toBe('Remove question 1');

    // Word Practice UI picture manager row buttons carry word-specific aria-labels
    const uiSrc = read('word_practice_ui.js');
    expect(uiSrc).toContain("word_practice.replace_image_for', 'Switch image for {word}'");
    expect(uiSrc).toContain("word_practice.import_image_for', 'Import image for {word}'");
    expect(uiSrc).toContain("word_practice.switch_symbol_for', 'Choose symbol for {word}'");
    expect(uiSrc).toContain("word_practice.remove_image_for', 'Remove image for {word}'");
  });

  it('D3: all 31 Wave 156 deliverables match SHA-256 across all 3 desktop mirrors and full and subset site plans succeed', () => {
    const deliverables = [
      'packets-open.js',
      'packet_sound_check_builder.js',
      'packet_cat_builder.js',
      'packets-playlist.js',
      'packet_playlist_builder.js',
      'packets-qr.js',
      'packets_followup.js',
      'packets-results.js',
      'packet_vocab_builder.js',
      'packet_sort_write_adapters.js',
      'packets_main_app_compiler.js',
      'packet_stem_lab_builder.js',
      'packets-stem-lab.html',
      'packets-stem-lab.js',
      'packet_manipulative_builder.js',
      'packets-manipulatives.js',
      'packet_life_skills_builder.js',
      'packets-choice.js',
      'packets-math-practice.html',
      'packets-math-practice.js',
      'packets-compile.js',
      'packets-vocab.js',
      'packets-read-along.js',
      'packet_sel_builder.js',
      'packets-sel.html',
      'packets-sel.js',
      'packets-check.js',
      'packets-sound-check.js',
      'packets-cat.js',
      'word_practice_media.js',
      'word_practice_ui.js',
    ];
    const roots = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const rel of deliverables) {
      const rootHash = sha256(rel);
      for (const mirrorRoot of roots) {
        expect(sha256(path.join(mirrorRoot, rel)), mirrorRoot + '/' + rel).toBe(rootHash);
      }
    }

    const siteBuilder = require('../dev-tools/build_packets_site.cjs');
    const full = siteBuilder.plan();
    expect(full.pages).toEqual(PACKETS_SITE_PAGES);
    const subPages = full.pages.filter((p) => p !== 'packets.html');
    expect(subPages).toHaveLength(PACKETS_SITE_PAGES.length - 1);
    for (const p of subPages) {
      const sub = siteBuilder.plan({ pages: ['packets.html', p] });
      const count = typeof sub.files.size === 'number' ? sub.files.size : (sub.files || []).length;
      expect(count).toBeGreaterThan(1);
    }
  // 2026-12-14: the site went from 36 to 57 pages, so this test now makes 56 subset plans, not 35 (about 4.1 s
  // against 2.7 s here, before 93 SHA-256 sums): at the edge of the default 5 s. Same margin as packets_make_batch.test.js.
  }, 30000);
});
