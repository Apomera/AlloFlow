// Wave 108 verification (2026-12-03):
// - 100% Print/DOCX Worked-Example Parity: Symbol Runner Practice-only Worked Example Reference boxes
//   across all 3 printable HTML sheets (RAN 5x8, Flashcards, Cover-Copy-Compare) and DOCX (strictly omitted in Check mode)
// - Interactive Practice-only "See worked example" toggles in Maze Reading & all 5 Vocabulary student runtimes
//   (logging ctx.support('workedExample') once per open, strictly omitted in Check mode, closed verifyPacket)
// - In-place Bilingual Family Kit enrichment on 4 existing Practice Starter Packs -> 42/64 Bilingual Family Kits (still 64 packs)
import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd());
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const openWindows = [];

function loadModules(files) {
  const ctx = vm.createContext({
    console,
    TextEncoder,
    TextDecoder,
    URL,
    Blob,
    crypto: webcrypto,
    btoa,
    atob,
    setTimeout,
    clearTimeout,
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;
  ctx.self = ctx;
  for (const f of files) {
    vm.runInContext(read(f), ctx, { filename: f });
  }
  return ctx;
}

function unzipEntryText(zipBytes, entryName) {
  const buf = Buffer.from(zipBytes);
  let off = 0;
  while (off + 30 <= buf.length) {
    if (buf.readUInt32LE(off) !== 0x04034b50) break;
    const compMethod = buf.readUInt16LE(off + 8);
    const compSize = buf.readUInt32LE(off + 18);
    const nameLen = buf.readUInt16LE(off + 26);
    const extraLen = buf.readUInt16LE(off + 28);
    const name = buf.toString('utf8', off + 30, off + 30 + nameLen);
    const dataStart = off + 30 + nameLen + extraLen;
    const raw = buf.subarray(dataStart, dataStart + compSize);
    if (name === entryName) {
      return compMethod === 8 ? zlib.inflateRawSync(raw).toString('utf8') : raw.toString('utf8');
    }
    off = dataStart + compSize;
  }
  return '';
}

function localFetch(url) {
  const rel = String(url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\.?\//, '').split('?')[0].split('#')[0];
  const full = path.join(ROOT, rel);
  if (rel && fs.existsSync(full) && fs.statSync(full).isFile()) {
    const buf = fs.readFileSync(full);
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
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://alloflow.example/${htmlFile}${opts.hash || ''}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  openWindows.push(w);
  w.URL.createObjectURL = () => 'blob:w108-mock';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = localFetch;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.HTMLAnchorElement.prototype.click = function () {};
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

  for (const src of scripts) {
    w.eval(read(src));
  }
  if (opts.extraScripts) {
    for (const src of opts.extraScripts) w.eval(read(src));
  }
  if (w.document.readyState === 'loading') {
    w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  }
  return { w, d: w.document };
}

function bootStudentFile(html) {
  const dom = new JSDOM(html, {
    url: 'https://packets.local/student.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(w) {
      w.Audio = class { play() { return Promise.resolve(); } pause() {} };
      w.URL.createObjectURL = () => 'blob:w108-student';
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = function () {};
    },
  });
  openWindows.push(dom.window);
  const w = dom.window;
  const d = w.document;
  const readState = () => {
    for (let i = 0; i < w.localStorage.length; i++) {
      const k = w.localStorage.key(i);
      if (/^alloflow-take-home:/.test(k)) return JSON.parse(w.localStorage.getItem(k));
    }
    return null;
  };
  return {
    w,
    d,
    readState,
    start(name = 'Wren8') {
      const inp = d.getElementById('learner-name');
      if (inp) inp.value = name;
      const btn = d.querySelector('#app button.primary') || d.querySelector('button.primary');
      if (btn) btn.click();
      const begin = d.querySelector('[data-check-begin]');
      if (begin) begin.click();
    },
  };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 108 Task 1: Symbol Runner Practice-Only Worked-Example Reference Boxes (All 3 HTML Sheets & DOCX)', () => {
  it('renders sheet-specific Worked Example Reference boxes in Practice HTML/DOCX and strictly omits them in Check mode', () => {
    const ctx = loadModules(['packets_zip.js', 'packets_docx.js']);
    const { w } = mountPage('packets-symbol-runner.html');
    const SR = w.AlloPacketsSymbolRunner;
    expect(SR).toBeTruthy();

    // Practice mode: all 3 printable HTML sheets include Worked Example Reference
    const ranPractice = SR.buildPrintableRanHtml({ mode: 'practice' });
    expect(ranPractice).toContain('data-paper-examples="1"');
    expect(ranPractice).toContain('Worked Example Reference (Practice)');
    expect(ranPractice).toContain('Left-to-Right Row Tracking');

    const cardsPractice = SR.buildPrintableCardsHtml({ mode: 'practice' });
    expect(cardsPractice).toContain('data-paper-examples="1"');
    expect(cardsPractice).toContain('Flashcard Rapid-Check Routine');

    const cccPractice = SR.buildPrintableCccHtml({ mode: 'practice' });
    expect(cccPractice).toContain('data-paper-examples="1"');
    expect(cccPractice).toContain('Cover, Copy, Compare Steps');

    // Check mode: strictly omits Worked Example Reference on all 3 HTML sheets
    for (const checkMode of ['check', 'probe']) {
      expect(SR.buildPrintableRanHtml({ mode: checkMode }), `ran ${checkMode}`).not.toContain('data-paper-examples="1"');
      expect(SR.buildPrintableCardsHtml({ mode: checkMode }), `cards ${checkMode}`).not.toContain('data-paper-examples="1"');
      expect(SR.buildPrintableCccHtml({ mode: checkMode }), `ccc ${checkMode}`).not.toContain('data-paper-examples="1"');
    }

    // Practice DOCX includes Worked Example Reference box; Check DOCX strictly omits it
    const pPayload = SR.buildSymbolRunnerDocxPayload({ mode: 'practice' });
    expect(Array.isArray(pPayload.workedExamples) && pPayload.workedExamples.length).toBeGreaterThanOrEqual(2);
    const pDocx = ctx.AlloPacketDocx.buildSymbolRunnerDocx(pPayload, { zip: ctx.AlloPacketZip });
    const pXml = unzipEntryText(pDocx.bytes, 'word/document.xml');
    expect(pXml).toContain('Worked Example Reference (Practice)');
    expect(pXml).toContain('Left-to-Right Row Tracking');

    const cPayload = SR.buildSymbolRunnerDocxPayload({ mode: 'check' });
    expect(cPayload.workedExamples).toBeUndefined();
    const cDocx = ctx.AlloPacketDocx.buildSymbolRunnerDocx(cPayload, { zip: ctx.AlloPacketZip });
    const cXml = unzipEntryText(cDocx.bytes, 'word/document.xml');
    expect(cXml).not.toContain('Worked Example Reference (Practice)');
  });
});

describe('Wave 108 Task 2: Interactive Practice-Only Worked-Example Toggles in Maze Reading & Vocabulary Runtimes', () => {
  it('renders Practice-only See worked example toggle in Maze Reading, logs workedExample once, omits in Check mode, and verifies closed', () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packets_verify_core.js',
      'packet_maze_builder.js',
    ]);
    const TH = ctx.AlloWordSoundsTakeHome;
    const MAZE = ctx.AlloPacketMaze;
    const VERIFY = ctx.AlloPacketVerify;
    const psg = MAZE.passageById('g4_5_monarch_journey');

    // 1. Practice Maze file: toggle present, opens parallel example, logs workedExample once, verifies closed
    const pracBuilt = MAZE.buildMazePacket({
      loader: TH,
      title: psg.title,
      passage: psg.passage,
      everyN: psg.everyN,
      mode: 'practice',
    });
    const pracReport = VERIFY.verifyPacket(pracBuilt.html);
    expect([pracReport.ok, pracReport.result]).toEqual([true, 'closed']);
    expect(pracReport.counts).toMatchObject({ notExpected: 0, look: 0 });

    const pracApp = bootStudentFile(pracBuilt.html);
    pracApp.start('Lark4');
    const btn = pracApp.d.querySelector('[data-mz-example-btn]');
    const box = pracApp.d.querySelector('[data-mz-example]');
    expect(btn).toBeTruthy();
    expect(box).toBeTruthy();
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(box.hidden).toBe(true);

    btn.click();
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(btn.textContent).toBe('Hide worked example');
    expect(box.hidden).toBe(false);
    expect(box.textContent).toContain('Parallel example:');
    expect(box.textContent).toContain('muddy');

    // Closing and reopening does not double-count workedExample support
    btn.click();
    expect(box.hidden).toBe(true);
    btn.click();
    const st = pracApp.readState();
    const curItem = st && st.items && st.items[st.index];
    expect(curItem && curItem.supports && curItem.supports.workedExample).toBe(1);

    // 2. Check (probe) Maze file: strictly omits worked-example button & panel, verifies closed
    const checkBuilt = MAZE.buildMazePacket({
      loader: TH,
      title: psg.title,
      passage: psg.passage,
      everyN: psg.everyN,
      mode: 'probe',
      form: 'A',
    });
    const checkReport = VERIFY.verifyPacket(checkBuilt.html);
    expect([checkReport.ok, checkReport.result]).toEqual([true, 'closed']);
    expect(checkReport.counts).toMatchObject({ notExpected: 0, look: 0 });

    const checkApp = bootStudentFile(checkBuilt.html);
    checkApp.start('Lark5');
    expect(checkApp.d.querySelector('[data-mz-example-btn]')).toBeNull();
    expect(checkApp.d.querySelector('[data-mz-example]')).toBeNull();
  });

  it('renders Practice-only See worked example toggle across all 5 Vocabulary activities, omits in Check mode, and preserves zero-global invariant', async () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packets_verify_core.js',
      'packet_vocab_builder.js',
    ]);
    const TH = ctx.AlloWordSoundsTakeHome;
    const V = ctx.AlloPacketVocab;
    const VERIFY = ctx.AlloPacketVerify;
    const bank = require('./fixtures/packets_vocab_bank_fixture.js');
    await bank.load();

    // Preserve strict zero-global invariant on TH._vocabChoice
    expect(TH._vocabChoice.toString()).not.toMatch(/\b(?:document|window|localStorage|sessionStorage|globalThis)\b/);

    const dom = new JSDOM('<!doctype html><html><body><div id="r"></div></body></html>');
    openWindows.push(dom.window);
    const d = dom.window.document;
    const makeEl = (tag, attrs, kids) => {
      const n = d.createElement(tag);
      for (const [k, v] of Object.entries(attrs || {})) {
        if (k === 'on') for (const [ek, fn] of Object.entries(v)) n.addEventListener(ek, fn);
        else if (k === 'text') n.textContent = v;
        else if (k === 'hidden') n.hidden = !!v;
        else n.setAttribute(k, v);
      }
      for (const kid of kids || []) {
        if (kid == null) continue;
        n.appendChild(typeof kid === 'string' ? d.createTextNode(kid) : kid);
      }
      return n;
    };

    const cases = [
      { id: 'vocab_meaning', item: { word: 'habitat', ask: 'habitat', choices: [{ text: 'home of a living thing' }, { text: 'a kind of storm' }], answer: 'home of a living thing', read: false, lang: 'en' }, expectHint: 'evaporate' },
      { id: 'vocab_word', item: { word: 'habitat', ask: 'home of a living thing', choices: [{ text: 'habitat' }, { text: 'storm' }], answer: 'habitat', read: false, lang: 'en' }, expectHint: 'insulate' },
      { id: 'vocab_blank', item: { word: 'habitat', ask: 'A forest is a bear ___ .', choices: [{ text: 'habitat' }, { text: 'storm' }], answer: 'habitat', read: false, lang: 'en' }, expectHint: 'leaped' },
      { id: 'vocab_picture', item: { word: 'cat', ask: 'cat', choices: [{ text: 'cat', image: 'p1' }, { text: 'dog', image: 'p2' }], answer: 'cat', read: false, lang: 'en' }, expectHint: 'compass' },
      { id: 'vocab_picture_word', item: { word: 'cat', ask: 'picture', image: 'p1', choices: [{ text: 'cat' }, { text: 'dog' }], answer: 'cat', read: false, lang: 'en' }, expectHint: 'canoe' },
    ];

    for (const c of cases) {
      const adapter = TH.CHECK_ADAPTERS[c.id];
      const supports = [];
      const rootP = d.createElement('div');
      d.body.appendChild(rootP);
      adapter.render(c.item, {
        root: rootP,
        check: false,
        L: adapter.labels,
        el: makeEl,
        fmt: (s, m) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => m[k]),
        image: () => 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
        support: (name) => supports.push(name),
        announce: () => {},
        isDone: () => false,
        answer: () => 'correct',
        vocabChoice: (it, p, pic) => TH._vocabChoice(it, {
          root: rootP, check: false, L: adapter.labels, el: makeEl,
          fmt: (s, m) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => m[k]),
          image: () => 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
          support: (name) => supports.push(name), announce: () => {}, isDone: () => false, answer: () => 'correct',
        }, p, pic),
      });
      const btn = rootP.querySelector('[data-vocab-example-btn]');
      const box = rootP.querySelector('[data-vocab-example]');
      expect(btn, `${c.id} practice btn`).toBeTruthy();
      expect(box, `${c.id} practice box`).toBeTruthy();
      expect(box.hidden, `${c.id} initially hidden`).toBe(true);
      btn.click();
      expect(box.hidden, `${c.id} opened`).toBe(false);
      expect(box.textContent, `${c.id} parallel text`).toContain(c.expectHint);
      btn.click();
      btn.click();
      expect(supports.filter((s) => s === 'workedExample'), `${c.id} logged once`).toHaveLength(1);

      // Check mode strictly omits worked-example button & box
      const rootC = d.createElement('div');
      d.body.appendChild(rootC);
      adapter.render(c.item, {
        root: rootC,
        check: true,
        L: adapter.labels,
        el: makeEl,
        fmt: (s, m) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => m[k]),
        image: () => 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
        support: () => {},
        announce: () => {},
        isDone: () => false,
        answer: () => 'recorded',
        vocabChoice: (it, p, pic) => TH._vocabChoice(it, {
          root: rootC, check: true, L: adapter.labels, el: makeEl,
          fmt: (s, m) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => m[k]),
          image: () => 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
          support: () => {}, announce: () => {}, isDone: () => false, answer: () => 'recorded',
        }, p, pic),
      });
      expect(rootC.querySelector('[data-vocab-example-btn]'), `${c.id} check btn omitted`).toBeNull();
      expect(rootC.querySelector('[data-vocab-example]'), `${c.id} check box omitted`).toBeNull();
    }

    // Real end-to-end Practice & Check Vocabulary offline HTML builds verify closed
    const rows = V.draftRows({ words: V.parseWords('habitat, predator, prey, cell, adapt, ancient').words, bank });
    const pracLesson = V.lessonFromVocab({ loader: TH, rows, types: ['meaning', 'blank'], mode: 'practice' });
    const pracBuilt = V.buildVocabPacket({ lesson: pracLesson, loader: TH, rows, bank });
    const rP = VERIFY.verifyPacket(pracBuilt.html);
    expect([rP.ok, rP.result]).toEqual([true, 'closed']);
    expect(rP.counts).toMatchObject({ notExpected: 0, look: 0 });
  });
});

describe('Wave 108 Task 3: 42/64 In-Place Bilingual Family Kits (Still 64 Packs)', () => {
  it('enriches 4 existing Practice Starter Packs in place to 42/64 Bilingual Family Kits and builds closed offline files', () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packets_station_bilingual.js',
      'packets_verify_core.js',
      'packet_stem_lab_builder.js',
      'packet_life_skills_builder.js',
      'packet_manipulative_builder.js',
      'packets_starter_packs.js',
    ]);
    const SP = ctx.AlloPacketStarterPacks;
    const VERIFY = ctx.AlloPacketVerify;
    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)

    const kits = SP.filterPacks({ features: ['Bilingual Family Kit'] });
    expect(kits.length).toBeGreaterThanOrEqual(42);

    const directIds = [
      'oer_stem_parallel_g912',
      'oer_life_skills_calendar_g912',
      'oer_manip_elapsed_time_g35',
    ];
    for (const id of directIds) {
      const p = SP.packById(id);
      expect(p, id).toBeTruthy();
      expect(p.features, id).toContain('Bilingual Family Kit');
      expect(p.buildConfig.homeLanguages, id).toEqual(['es', 'ar']);
      expect(Object.keys(p.buildConfig.bilingualGlossary || {}), id).toHaveLength(6);
      const built = SP.buildPackFile(p);
      const rep = VERIFY.verifyPacket(built.html);
      expect([rep.ok, rep.result], id).toEqual([true, 'closed']);
      expect(rep.counts, id).toMatchObject({ notExpected: 0, look: 0 });
    }

    const srPack = SP.packById('oer_symbol_runner_letters_k2');
    expect(srPack.features).toContain('Bilingual Family Kit');
    expect(srPack.draft.homeLanguages).toEqual(['es', 'ar']);
    expect(Object.keys(srPack.draft.bilingualGlossary || {})).toHaveLength(6);

    // Preserve English-default regression pins
    expect(SP.packById('oer_math_facts_make10_k2').buildConfig.bilingualGlossary).toBeUndefined();
    expect(SP.packById('oer_stem_circuits_g46').buildConfig.homeLanguages).toBeUndefined();
  });
});
