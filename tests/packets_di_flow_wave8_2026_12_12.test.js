// Wave 8 Direct Instruction flow enhancements (2026-12-13):
// 1. Literacy CBM (packets-literacy-cbm.js) -> openScript drafts (ORF, NWF, LNF/RAN) + ORF missed-words Word-Card DI drill + Symbol Runner / Phonics draft auto-open
// 2. Compile Activity (packets-compile.js + packets-open.js) openScript handoff from Open a practice file (Practice only)
// 3. Starter Pack Library (packets-packs.js + packets_handoff.js) real literacy item/sentence/word/symbol extraction in Live & HTML DI scripts
// 4. packets-about.html updated Direct Instruction guide + Wave 8 static hygiene (no //word.word, no regex lookbehind)

import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const handoffMod = require('../packets_handoff.js');
const starterPacks = require('../packets_starter_packs.js');
const wait = (ms = 25) => new Promise((r) => setTimeout(r, ms));
const waitUntil = async (fn, timeoutMs = 3000) => {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (fn()) return true;
    await wait(20);
  }
  return false;
};

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

describe('1. Literacy CBM -> Direct Instruction openScript drafts & ORF missed-word Word-Card drill', () => {
  it('sends real ORF/NWF/LNF drafts with openScript:true from #lit-cbm-open-script and mounts ORF missed-words Word-Card drill', async () => {
    const html = read('packets-literacy-cbm.html');
    const dom = new JSDOM(html, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-literacy-cbm.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:cbm-w8';
    w.URL.revokeObjectURL = () => {};
    const sent = [];
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      w.eval(read(src));
      if (src === 'packets_handoff.js') {
        w.AlloPacketHandoff.redirectDraft = async (draft, href) => { sent.push({ draft, href }); return true; };
      }
    }
    await wait(50);

    // Default kind is ORF. Flag first 2 live passage words as missed.
    const wordBtns = [...d.querySelectorAll('#lit-cbm-live-grid button[data-lit-idx]')];
    expect(wordBtns.length).toBeGreaterThan(5);
    wordBtns[0].click();
    wordBtns[1].click();
    await wait(25);

    const wcLink = d.querySelector('[data-lit-cbm-word-cards-script="1"]');
    expect(wcLink).toBeTruthy();
    expect(wcLink.hidden).toBe(false);
    expect(wcLink.getAttribute('href')).toContain('packets-present-export.html#words=');
    expect(wcLink.getAttribute('href')).toContain('&script=1');

    // Click Open Teacher script on ORF -> sends cbm_orf draft with passage & openScript:true
    d.getElementById('lit-cbm-open-script').click();
    await wait(25);
    expect(sent.length).toBe(1);
    expect(sent[0].href).toBe('packets-read-along.html');
    expect(sent[0].draft.kind).toBe('cbm_orf');
    expect(sent[0].draft.openScript).toBe(true);
    expect(sent[0].draft.text.length).toBeGreaterThan(40);

    // Switch to NWF -> sends cbm_nwf with openScript:true to packets-make.html
    const kindSel = d.getElementById('f-lit-kind');
    kindSel.value = 'NWF';
    kindSel.dispatchEvent(new w.Event('change'));
    await wait(25);
    expect(d.querySelector('[data-lit-cbm-word-cards-script="1"]').hidden).toBe(true);
    d.getElementById('lit-cbm-open-script').click();
    await wait(25);
    expect(sent[1].href).toBe('packets-make.html');
    expect(sent[1].draft.kind).toBe('cbm_nwf');
    expect(sent[1].draft.openScript).toBe(true);

    // Switch to LNF -> sends cbm_lnf_ran with openScript:true to packets-symbol-runner.html
    kindSel.value = 'LNF';
    kindSel.dispatchEvent(new w.Event('change'));
    await wait(25);
    d.getElementById('lit-cbm-open-script').click();
    await wait(25);
    expect(sent[2].href).toBe('packets-symbol-runner.html');
    expect(sent[2].draft.kind).toBe('cbm_lnf_ran');
    expect(sent[2].draft.openScript).toBe(true);
  });

  it('auto-opens Quick Naming Teacher DI script when receiving cbm_lnf_ran draft with openScript:true', async () => {
    const html = read('packets-symbol-runner.html');
    const dom = new JSDOM(html, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-symbol-runner.html#import-draft',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:sr-cbm-w8';
    w.URL.revokeObjectURL = () => {};
    w.scrollTo = () => {};
    let openedSr = null;
    w.AlloPacketPrintCards = { openSymbolRunnerDiScript: (st) => { openedSr = st; } };
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      w.eval(read(src));
      if (src === 'packets_handoff.js') {
        w.AlloPacketHandoff.takeDraft = async () => ({
          kind: 'cbm_lnf_ran',
          measure: 'lnf',
          title: 'LNF Practice',
          missedItems: ['b', 'd', 'p', 'q'],
          openScript: true,
        });
      }
    }
    await waitUntil(() => openedSr, 2500);
    expect(openedSr).toBeTruthy();
    expect(openedSr.mode).toBe('practice');
    expect(openedSr.title).toContain('LNF Practice');
  });
});

describe('2. Open a practice file + Compile Activity openScript handoff', () => {
  it('includes compile in packets-open.js SCRIPT_KINDS and wires file.openScript in packets-compile.js', () => {
    expect(read('packets-open.js')).toContain('compile: true');
    const compSrc = read('packets-compile.js');
    expect(compSrc).toContain('var wantHandedScript = file.openScript === true;');
    expect(compSrc).toContain("if ($('view-di-script') && !$('view-di-script').hidden) $('view-di-script').click();");
  });
});

describe('3. Starter Pack Library enriched literacy DI scripts', () => {
  it('extracts real words, definitions, sentences, and Maze lines into Live Teacher DI scripts and HTML exports', async () => {
    const html = read('packets-packs.html');
    const dom = new JSDOM(html, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-packs.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:packs-w8';
    w.URL.revokeObjectURL = () => {};
    const specs = [];
    w.AlloPacketPrintCards = { openCustomDiScript: (spec) => { specs.push(spec); } };
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await wait(50);

    // Click Live Teacher DI script on 4 distinct literacy starter pack types
    const targetIds = [
      'oer_phonics_cvc_k2',
      'oer_vocab_tier2_g35',
      'oer_read_along_seasons_g23',
      'oer_maze_reading_g45',
    ];
    for (const id of targetIds) {
      const btn = d.querySelector('[data-pack-di-preview="' + id + '"]');
      expect(btn, 'Live DI button should exist for ' + id).toBeTruthy();
      btn.click();
      await wait(15);
    }
    expect(specs.length).toBe(4);

    // 1. Phonics CVC pack -> real CVC words + phonics I Do cue (NOT generic 3-line fallback!)
    expect(specs[0].iDo).toContain('clip individual sounds');
    expect(specs[0].items.length).toBeGreaterThanOrEqual(4);
    expect(specs[0].items[0].primary).not.toContain('1. Model (I Do)');

    // 2. Vocab Tier 2 pack -> real vocab entries with meanings + vocab I Do cue
    expect(specs[1].iDo).toContain('student-friendly meaning');
    expect(specs[1].items.length).toBeGreaterThanOrEqual(4);
    expect(specs[1].items[0].secondary.length).toBeGreaterThan(10);

    // 3. Read-Along pack -> real passage sentences + echo-reading I Do cue
    expect(specs[2].iDo).toContain('echo-read');
    expect(specs[2].items[0].primary).toMatch(/^Sentence 1:/);

    // 4. Maze Reading pack -> real passage lines resolved from AlloPacketMaze + context-clue I Do cue
    expect(specs[3].iDo).toContain('trying all 3 choices');
    expect(specs[3].items[0].primary).toMatch(/^Line 1:/);

    // Also check packets_handoff.buildPackDiScriptHtml for Read-Along & LNF/RAN packs (and Check block!)
    const allPacks = Array.isArray(starterPacks) ? starterPacks : (starterPacks.PACKS || starterPacks.packs || []);
    const raPack = allPacks.find((p) => p.id === 'oer_read_along_seasons_g23');
    const srPack = allPacks.find((p) => p.id === 'oer_symbol_runner_letters_k2');
    const chkPack = allPacks.find((p) => p.id === 'oer_sound_check_k2_a');
    expect(handoffMod.buildPackDiScriptHtml(raPack)).toContain('Sentence 1:');
    expect(handoffMod.buildPackDiScriptHtml(srPack)).toContain('Quick naming symbol:');
    expect(handoffMod.buildPackDiScriptHtml(chkPack)).toBe('');
  });
});

describe('4. packets-about.html Direct Instruction guide & Wave 8 static hygiene', () => {
  it('updates packets-about.html cleanly with strict CSP and keeps Wave 8 JS free of //word.word and lookbehinds', () => {
    const aboutHtml = read('packets-about.html');
    expect(aboutHtml).toContain("connect-src 'none'");
    expect(aboutHtml).toContain('Direct Instruction Teacher script (I do, we do, you do)');
    expect(aboutHtml).toContain('href="packets-class.html"');
    expect(aboutHtml).toContain('href="packets-packs.html"');
    expect(aboutHtml).toContain('href="packets-open.html"');
    const british = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
    expect(aboutHtml.replace(/<head[\s\S]*?<\/head>/i, '')).not.toMatch(british);

    const files = [
      'packets-literacy-cbm.js',
      'packets-make.js',
      'packets-symbol-runner.js',
      'packets-open.js',
      'packets-compile.js',
      'packets-packs.js',
      'packets_handoff.js',
    ];
    for (const file of files) {
      const src = read(file);
      expect(src, file + ' should not contain //word.word').not.toMatch(/[^\\:]\/\/[a-z]+\.[a-z]+/i);
    }
    // Check our new Wave 8 slices for Safari < 16.4 lookbehind safety
    const packsSrc = read('packets-packs.js');
    const packsSpecSlice = packsSrc.slice(indexOfOrThrow(packsSrc, 'function buildPackDiScriptSpec'), indexOfOrThrow(packsSrc, 'function openPackDiScript'));
    const hoSrc = read('packets_handoff.js');
    const hoSpecSlice = hoSrc.slice(indexOfOrThrow(hoSrc, 'function buildPackDiScriptHtml'), indexOfOrThrow(hoSrc, 'function getDiGuides'));
    expect(packsSpecSlice).not.toContain('(?<=');
    expect(hoSpecSlice).not.toContain('(?<=');
  });
});
