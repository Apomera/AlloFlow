// Wave 109 verification (2026-12-03):
// - Unified Practice-only "See worked example" strategy toggle across all 20 Word Sounds activities
//   (isolation + 19 adapters), subsetted to used activities only, logging workedExample once, omitted in Check mode
// - Fixes for slowAudio double-count in Maze Read-Aloud and 0.73 rounding artifact in takeHomeVocab (unified 0.75x)
// - In-place Bilingual Family Kit enrichment on 4 existing Practice Starter Packs -> 46/64 Bilingual Family Kits
//   (100% of Word Sounds Starter Packs, still 64 packs total)
import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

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

function tinyWav() {
  const bytes = Buffer.alloc(44 + 80);
  bytes.write('RIFF', 0);
  bytes.writeUInt32LE(36 + 80, 4);
  bytes.write('WAVEfmt ', 8);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20);
  bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(8000, 24);
  bytes.writeUInt32LE(16000, 28);
  bytes.writeUInt16LE(2, 32);
  bytes.writeUInt16LE(16, 34);
  bytes.write('data', 36);
  bytes.writeUInt32LE(80, 40);
  return 'data:audio/wav;base64,' + bytes.toString('base64');
}

function bootStudentFile(html) {
  const dom = new JSDOM(html, {
    url: 'https://packets.local/ws-student.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(w) {
      w.Audio = class {
        constructor() { this.playbackRate = 1; this.preservesPitch = true; }
        play() { return Promise.resolve(); }
        pause() {}
      };
      w.URL.createObjectURL = () => 'blob:w109-student';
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
    start(name = 'Finch6') {
      const inp = d.getElementById('learner-name');
      if (inp) inp.value = name;
      const btn = d.querySelector('#app button.primary') || d.querySelector('button.primary');
      if (btn) btn.click();
    },
  };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 109 Task 1: Unified Practice-Only Worked-Example Toggle for Word Sounds Activities', () => {
  it('embeds subsetted wsWorkedExamples in Practice Word Sounds files, toggles cleanly, logs workedExample once, and omits in Check mode', () => {
    const tool = require('../dev-tools/make_word_sounds_packet.cjs');
    const { core, loader: TH } = tool.loadParts();
    const banks = tool.loadBanks({ shards: false });
    const VERIFY = require('../packets_verify_core.js');

    const wav = tinyWav();
    const row = {
      word: 'cat',
      targetWord: 'cat',
      _ttsAssets: { cat: wav },
      activityItems: { spelling_bee: {} },
    };

    // 1. Practice Word Sounds build: subsetted map contains spelling_bee, NOT unrelated word_scramble; verifies closed
    // 2026-12-09: Fewer words on screen (owner): an example spells its word out, so it is there only when the letters show.
    const made = TH.lessonFromPack([row], { core, banks, activities: ['spelling_bee'], title: 'Spelling Practice', lessonId: 'W109-sb', showLetters: true });
    const hiddenLetters = TH.lessonFromPack([row], { core, banks, activities: ['spelling_bee'], title: 'Spelling Practice', lessonId: 'W109-sb' });
    expect(TH.buildHtml(hiddenLetters.lesson, { core })).not.toContain('kit.wsWorkedExamples=');
    const html = TH.buildHtml(made.lesson, { core });
    expect(html).toContain('kit.wsWorkedExamples=');
    expect(html).toContain('"spelling_bee"');
    expect(html).not.toContain('"word_scramble"');
    const rep = VERIFY.verifyPacket(html);
    expect([rep.ok, rep.result]).toEqual([true, 'closed']);
    expect(rep.counts).toMatchObject({ notExpected: 0, look: 0 });

    const app = bootStudentFile(html);
    app.start('Finch6');
    const btn = app.d.querySelector('[data-ws-example-btn]');
    const box = app.d.querySelector('[data-ws-example]');
    expect(btn).toBeTruthy();
    expect(box).toBeTruthy();
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(box.hidden).toBe(true);

    btn.click();
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(btn.textContent).toBe('Hide worked example');
    expect(box.hidden).toBe(false);
    expect(box.textContent).toContain('Parallel example:');
    expect(box.textContent).toContain('/s/ /t/ /o/ /p/');

    // Closing & reopening does not double-count workedExample
    btn.click();
    expect(box.hidden).toBe(true);
    btn.click();
    const st = app.readState();
    expect(st && st.items && st.items[0] && st.items[0].supports && st.items[0].supports.workedExample).toBe(1);

    // 2. Help-ladder Check mode strictly omits wsWorkedExamples & toggle button
    const checkLesson = Object.assign({}, made.lesson, { helpPlan: { mode: 'check', steps: [], before: false, afterItem: false } });
    const checkHtml = TH.buildHtml(checkLesson, { core });
    expect(checkHtml).not.toContain('kit.wsWorkedExamples=');
    const checkApp = bootStudentFile(checkHtml);
    checkApp.start('Finch7');
    expect(checkApp.d.querySelector('[data-ws-example-btn]')).toBeNull();
    expect(checkApp.d.querySelector('[data-ws-example]')).toBeNull();
  });
});

describe('Wave 109 Task 2: Unified 0.75x Slow Speech Rate in takeHomeVocab', () => {
  it('applies exact 0.75 speechSynthesis rate (never 0.73) when speedRate() is 0.75', () => {
    const ctx = loadModules(['word_sounds_take_home_loader.js']);
    const TH = ctx.AlloWordSoundsTakeHome;
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'https://packet.test/' });
    openWindows.push(dom.window);
    const w = dom.window;
    const rates = [];
    w.SpeechSynthesisUtterance = class {
      constructor(text) { this.text = text; this.rate = 1; }
    };
    w.speechSynthesis = {
      getVoices: () => [{ localService: true, lang: 'en-US', name: 'Local English' }],
      cancel: () => {},
      speak: (u) => { if (u.text) rates.push(u.rate); if (u.onend) u.onend(); },
    };
    const el = (tag, attrs, children) => {
      const node = w.document.createElement(tag);
      Object.entries(attrs || {}).forEach(([k, v]) => {
        if (v == null || v === false) return;
        if (k === 'text') node.textContent = v;
        else if (k === 'on') Object.entries(v).forEach(([ev, fn]) => node.addEventListener(ev, fn));
        else node.setAttribute(k, v === true ? '' : String(v));
      });
      (children || []).forEach((c) => { if (c) node.appendChild(typeof c === 'string' ? w.document.createTextNode(c) : c); });
      return node;
    };
    const root = w.document.getElementById('root');
    TH._vocabChoice({
      word: 'sun', ask: 'sun', read: true, lang: 'en',
      choices: [{ text: 'star' }, { text: 'moon' }], answer: 'star',
    }, {
      root, el,
      fmt: (s) => s,
      L: TH.CHECK_ADAPTERS.vocab_meaning.labels,
      isDone: () => false,
      speedRate: () => 0.75,
      toolPref: (k) => (k === 'audioSpeed' ? 1 : 0),
      support: () => {},
      announce: () => {},
      play: () => Promise.resolve(true),
      answer: () => 'correct',
    }, 'vocab_meaning_', false);
    root.querySelector('[data-read-aloud="question"]').click();
    expect(rates).toEqual([0.75]);
  });
});

describe('Wave 109 Task 3: 46/64 In-Place Bilingual Family Kits (100% of Word Sounds Packs, Still 64 Packs)', () => {
  it('reaches 46/64 Bilingual Family Kits in place with 100% Word Sounds coverage and closed direct-download builds', () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packets_station_bilingual.js',
      'packets_verify_core.js',
      'packet_stem_lab_builder.js',
      'packet_manipulative_builder.js',
      'packets_starter_packs.js',
    ]);
    const SP = ctx.AlloPacketStarterPacks;
    const VERIFY = ctx.AlloPacketVerify;
    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)

    const kits = SP.filterPacks({ features: ['Bilingual Family Kit'] });
    expect(kits.length).toBeGreaterThanOrEqual(46);

    // 100% of Word Sounds Starter Packs are now Bilingual Family Kits with ES+AR glossaries
    const wsPacks = SP.PACKS.filter((p) => p.makerName === 'Phonics & Sounds'); // 2026-12-09: plain wording (owner)
    expect(wsPacks.length).toBeGreaterThanOrEqual(4);
    for (const p of wsPacks) {
      expect(p.features, p.id).toContain('Bilingual Family Kit');
      expect(p.draft.homeLanguages, p.id).toEqual(/^oer_word_sounds_pt_/.test(p.id) ? ['pt'] : ['es', 'ar']); // 2026-12-07 round 4: the two packs for Portuguese speakers carry a Portuguese glossary
      expect(Object.keys(p.draft.bilingualGlossary || {}), p.id).toHaveLength(6);
    }

    for (const id of ['oer_stem_simple_machines_g35', 'oer_manip_compare_add_fracs_g35']) {
      const p = SP.packById(id);
      expect(p.features, id).toContain('Bilingual Family Kit');
      expect(p.buildConfig.homeLanguages, id).toEqual(['es', 'ar']);
      expect(Object.keys(p.buildConfig.bilingualGlossary || {}), id).toHaveLength(6);
      const built = SP.buildPackFile(p);
      const rep = VERIFY.verifyPacket(built.html);
      expect([rep.ok, rep.result], id).toEqual([true, 'closed']);
      expect(rep.counts, id).toMatchObject({ notExpected: 0, look: 0 });
    }

    // Preserve English-default regression pins
    expect(SP.packById('oer_math_facts_make10_k2').buildConfig.bilingualGlossary).toBeUndefined();
    expect(SP.packById('oer_stem_circuits_g46').buildConfig.homeLanguages).toBeUndefined();
  });
});
