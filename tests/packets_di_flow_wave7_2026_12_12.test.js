// Wave 7 Direct Instruction flow enhancements (2026-12-13):
// 1. Live Board Presentation DI Cue Drawer (packets-try.js): all literacy activities + I Do models + Jump to missed + Word-Card DI drill
// 2. Sound Skills Check & Word Reading Check (packets-sound-check.js, packets-cat.js): printed/copied DI routines + CAT missed-word Word-Card drill
// 3. Open a practice file (packets-open.html/.js + packets_handoff.js + 7 literacy makers): 1-click "Open Teacher script" handoff (Practice only, Check blocked)
// 4. Online Word Lookup (packets-vocab-lookup.js): post-lookup Word-Card DI drill & Vocabulary Teacher script handoffs
// 5. Wave 7 static hygiene

import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const RA = require('../packet_read_along_builder.js');
const Maze = require('../packet_maze_builder.js');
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

function buildSamplePacketHtml(mode, blocks, title) {
  const manifest = {
    kind: 'alloflow-packet-manifest',
    title: title || 'Phonics Practice',
    packet: { mode: mode || 'practice' },
    stores: [{ key: 'alloflow-take-home:w7-test:1' }],
  };
  const lesson = {
    lessonId: 'w7-test',
    revision: '1',
    title: title || 'Phonics Practice',
    mode: mode || 'practice',
    blocks,
  };
  return '<!doctype html><html><head><meta charset="utf-8"></head><body>'
    + '<script type="application/json" id="packet-manifest">' + JSON.stringify(manifest) + '</script>'
    + '<script type="application/json" id="packet-data">' + JSON.stringify(lesson) + '</script>'
    + '</body></html>';
}

describe('1. Live Board Presentation DI Cue Drawer (packets-try.js)', () => {
  it('shows literacy-specific I Do models & fixes, cycles Jump to missed, links Word-Card DI drill, and hides in Check mode', async () => {
    const practiceHtml = buildSamplePacketHtml('practice', [
      { activity: 'mapping', items: [{ word: 'frog', prompt: 'Map the sounds in frog' }] },
      { activity: 'vocab_blank', items: [{ word: 'habitat', prompt: 'Pick the word for the blank' }] },
    ], 'Mapping & Context Practice');

    const tryHtml = read('packets-try.html');
    const dom = new JSDOM(tryHtml, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-try.html#blob:https://site.test/w7-practice',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.fetch = async () => ({ ok: true, text: async () => practiceHtml });
    w.URL.createObjectURL = () => 'blob:https://site.test/frame-1';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));

    await waitUntil(() => {
      const btn = d.getElementById('try-di-toggle');
      return btn && !btn.hidden;
    }, 2000);

    d.getElementById('try-di-toggle').click();
    await wait(20);
    const drawer = d.getElementById('try-di-drawer');
    expect(drawer.hidden).toBe(false);
    // Item 1 (mapping) has literacy-specific I Do model and Fix a Miss
    expect(drawer.querySelector('[data-try-di-ido="1"]').textContent).toContain('tap one box per sound');
    expect(drawer.querySelector('[data-try-di-fix="1"]').textContent).toContain('sound box per phoneme');

    // Mark item 1 as missed ("- Ask again"), move to item 2 (vocab_blank), check cues + Jump to missed + Word-Card drill
    drawer.querySelector('[data-try-di-mark="miss"]').click();
    await wait(10);
    const nextBtn = [...drawer.querySelectorAll('button')].find((b) => b.textContent === 'Next cue');
    nextBtn.click();
    await wait(10);
    expect(drawer.querySelector('[data-try-di-ido="1"]').textContent).toContain('context clues');
    expect(drawer.querySelector('[data-try-di-fix="1"]').textContent).toContain('Read the full sentence with the blank');

    const wcLink = drawer.querySelector('[data-try-di-word-cards="1"]');
    expect(wcLink).toBeTruthy();
    expect(wcLink.getAttribute('href')).toContain('packets-present-export.html#words=frog&script=1');

    const jumpBtn = drawer.querySelector('[data-try-di-jump-missed="1"]');
    expect(jumpBtn).toBeTruthy();
    jumpBtn.click();
    await wait(10);
    expect(drawer.textContent).toContain('Item 1 of 2');

    // Check mode must keep DI drawer hidden
    const checkHtml = buildSamplePacketHtml('probe', [
      { activity: 'mapping', items: [{ word: 'frog', prompt: 'Map frog' }] },
    ], 'Check Packet');
    const domCheck = new JSDOM(tryHtml, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-try.html#blob:https://site.test/w7-check',
    });
    opened.push(domCheck.window);
    const wc = domCheck.window, dc = wc.document;
    wc.fetch = async () => ({ ok: true, text: async () => checkHtml });
    wc.URL.createObjectURL = () => 'blob:https://site.test/frame-2';
    wc.URL.revokeObjectURL = () => {};
    wc.eval(read('packets-try.js'));
    await wait(60);
    expect(dc.getElementById('try-di-toggle').hidden).toBe(true);
  });
});

describe('2. Sound Skills Check & Word Reading Check DI routines & missed-word drills', () => {
  it('wires level/tier Direct Instruction cues and CAT missed-word Word-Card drill with zero banned words', () => {
    const scSrc = read('packets-sound-check.js');
    const catSrc = read('packets-cat.js');
    expect(scSrc).toContain('data-sc-di-cue');
    expect(scSrc).toContain('Direct Instruction routine (I do, we do, you do):');
    expect(catSrc).toContain('data-cat-di-cue');
    expect(catSrc).toContain('data-cat-word-cards-script');
    expect(catSrc).toContain('packets-present-export.html#words=');

    const banned = /\b(test|tests|testing|assessment|assessments|probe|probes|norms?|normed|benchmarks?|at grade level|percentile|diagnos\w*|learners?)\b/i;
    const scBlock = scSrc.slice(indexOfOrThrow(scSrc, 'var SC_DI_CUES'), indexOfOrThrow(scSrc, 'var scCue ='));
    const catBlock = catSrc.slice(indexOfOrThrow(catSrc, 'var CAT_DI_CUES'), indexOfOrThrow(catSrc, 'var catCue ='));
    expect(scBlock).not.toMatch(banned);
    expect(catBlock).not.toMatch(banned);
  });
});

describe('3. Open a practice file -> Open Teacher script handoff (Practice only)', () => {
  it('shows #open-teacher-script for Practice literacy packets, hides it for Check packets, and auto-opens Teacher script in Read-Along & Maze makers', async () => {
    // Build a real Practice Read-Along packet & a Check Maze packet
    const lender = { crypto: webcrypto };
    lender.window = lender;
    new Function('window', read('word_sounds_take_home_loader.js')).call(lender, lender);
    const loader = lender.AlloWordSoundsTakeHome;
    const sentences = RA.splitPassage('The little fox ran across the meadow. It found a shady oak tree.');
    const madeRa = RA.lessonFromReadAlong({ loader, title: 'Fox Meadow', sentences, clips: {}, mode: 'practice' });
    const builtRa = RA.buildReadAlongPacket({ made: madeRa, loader });
    const raBytes = new TextEncoder().encode(builtRa.html).buffer;

    const passageText = 'Behind our school there is a small pond with tall green grass all around it. Every morning we walk slowly on a wooden path to see the animals wake up. Tiny green frogs sit on wide lily pads near the cool water while bright dragonflies zoom past. Little fish swim quickly between smooth rocks whenever a shadow moves across the surface. In spring the frogs lay clear eggs that turn into tadpoles with long swimming tails.';
    const genPracticeMaze = Maze.generateMaze(passageText, { everyN: 7 });
    const builtPracticeMaze = Maze.buildMazePacket({
      loader,
      title: 'Pond Maze Practice',
      mode: 'practice',
      passage: passageText,
      generated: genPracticeMaze,
    });
    const mazePracticeBytes = new TextEncoder().encode(builtPracticeMaze.html).buffer;

    const builtCheckMaze = Maze.buildMazePacket({
      loader,
      title: 'Pond Maze Check',
      mode: 'probe',
      passage: passageText,
      generated: genPracticeMaze,
    });
    const mazeCheckBytes = new TextEncoder().encode(builtCheckMaze.html).buffer;

    // Step A: Test packets-open.html UI visibility + handoff payload
    const openHtml = read('packets-open.html');
    const domOpen = new JSDOM(openHtml, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-open.html',
    });
    opened.push(domOpen.window);
    const wo = domOpen.window, docO = wo.document;
    wo.TextEncoder = TextEncoder;
    wo.TextDecoder = TextDecoder;
    Object.defineProperty(wo, 'crypto', { value: webcrypto, configurable: true });
    let handedPayload = null;
    for (const s of [...docO.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      wo.eval(read(src));
      if (src === 'packets_handoff.js') {
        wo.AlloPacketHandoff.put = async (payload) => { handedPayload = payload; return true; };
      }
    }
    await wait(25);

    const chooseFile = async (name, buf) => {
      const input = docO.getElementById('file');
      const f = { name, size: buf.byteLength, arrayBuffer: async () => buf };
      Object.defineProperty(input, 'files', { value: [f], configurable: true });
      input.dispatchEvent(new wo.Event('change'));
      await wait(80);
    };

    // Practice Read-Along -> #open-teacher-script visible!
    await chooseFile('fox-meadow.html', raBytes);
    expect(docO.getElementById('open-teacher-script').hidden).toBe(false);
    docO.getElementById('open-teacher-script').click();
    await wait(30);
    expect(handedPayload).toBeTruthy();
    expect(handedPayload.openScript).toBe(true);
    expect(handedPayload.name).toBe('fox-meadow.html');

    // Check Maze -> #open-teacher-script MUST stay hidden!
    await chooseFile('pond-check.html', mazeCheckBytes);
    expect(docO.getElementById('open-teacher-script').hidden).toBe(true);

    // Step B: Verify packets-read-along.html#open-file auto-opens #preview-ra-script-view when openScript:true
    const raPageDom = new JSDOM(read('packets-read-along.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-read-along.html#open-file',
    });
    opened.push(raPageDom.window);
    const wra = raPageDom.window, dra = wra.document;
    wra.TextEncoder = TextEncoder;
    wra.TextDecoder = TextDecoder;
    wra.URL.createObjectURL = () => 'blob:ra-open';
    wra.URL.revokeObjectURL = () => {};
    wra.scrollTo = () => {};
    for (const s of [...dra.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_vocab_bank_en.js') wra.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else wra.eval(read(src));
      if (src === 'packets_handoff.js') {
        wra.AlloPacketHandoff.take = async () => ({ name: 'fox-meadow.html', bytes: raBytes, openScript: true });
      }
    }
    wra.eval(read('packets-print-cards.js'));
    await waitUntil(() => {
      const m = dra.getElementById('preview-ra-script-view');
      return m && !m.hidden;
    }, 2500);
    expect(dra.getElementById('preview-ra-script-view').textContent).toContain('Fox Meadow');

    // Step C: Verify packets-maze.html#open-file auto-opens Maze DI script for Practice, and blocks Check!
    const runMazeHandoff = async (bytes, name) => {
      const mDom = new JSDOM(read('packets-maze.html'), {
        runScripts: 'outside-only',
        pretendToBeVisual: true,
        url: 'https://site.test/packets-maze.html#open-file',
      });
      opened.push(mDom.window);
      const wm = mDom.window, dm = wm.document;
      wm.TextEncoder = TextEncoder;
      wm.TextDecoder = TextDecoder;
      wm.URL.createObjectURL = () => 'blob:mz-open';
      wm.URL.revokeObjectURL = () => {};
      wm.scrollTo = () => {};
      let openedScript = null;
      wm.AlloPacketPrintCards = { openMazeDiScript: (st) => { openedScript = st; } };
      for (const s of [...dm.querySelectorAll('script[src]')]) {
        const src = s.getAttribute('src');
        if (!src) continue;
        wm.eval(read(src));
        if (src === 'packets_handoff.js') {
          wm.AlloPacketHandoff.take = async () => ({ name, bytes, openScript: true });
        }
      }
      await waitUntil(() => openedScript, 1500);
      return openedScript;
    };

    const practiceOpened = await runMazeHandoff(mazePracticeBytes, 'pond-practice.html');
    expect(practiceOpened).toBeTruthy();
    expect(practiceOpened.mode).toBe('practice');

    const checkOpened = await runMazeHandoff(mazeCheckBytes, 'pond-check.html');
    expect(checkOpened).toBeNull();
  });
});

describe('4. Online Word Lookup post-save Direct Instruction links', () => {
  it('renders Word-Card DI drill and Vocabulary Teacher script links after saving a looked-up meaning', async () => {
    const html = read('packets-vocab-lookup.html');
    const dom = new JSDOM(html, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-vocab-lookup.html#word=habitat',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.fetch = async () => ({
      ok: true,
      status: 200,
      headers: { get: () => null },
      text: async () => JSON.stringify([{
        word: 'habitat',
        license: { name: 'CC BY-SA 3.0' },
        meanings: [{
          partOfSpeech: 'noun',
          definitions: [{ definition: 'The natural home of an animal or plant.', example: 'A wetland is a frog habitat.' }],
        }],
      }]),
    });
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await wait(20);
    expect(d.querySelector('[data-lookup-di-actions="1"]')).toBeNull();

    const consent = d.getElementById('online-on');
    consent.checked = true;
    consent.dispatchEvent(new w.Event('change'));
    d.getElementById('look').click();
    await waitUntil(() => !d.getElementById('found').hidden, 1500);
    d.getElementById('use').click();
    await wait(25);

    const actions = d.querySelector('[data-lookup-di-actions="1"]');
    expect(actions).toBeTruthy();
    expect(actions.hidden).toBe(false);
    expect(actions.querySelector('[data-lookup-di-cards="1"]').getAttribute('href')).toBe('packets-present-export.html#words=habitat&script=1');
    expect(actions.querySelector('[data-lookup-di-vocab="1"]').getAttribute('href')).toBe('packets-vocab.html#rehearse=habitat&script=1');
  });
});

describe('5. Wave 7 static hygiene', () => {
  it('keeps packets-open.html CSP & file count intact and all 13 Wave 7 edited JS files free of //word.word', () => {
    const openHtml = read('packets-open.html');
    expect(openHtml).toContain("default-src 'none'");
    // The shared studio helpers now load before the verifier.
    expect(openHtml.match(/<script\b[^>]*\bsrc=/g)).toHaveLength(6);
    expect(openHtml).toContain('This page loads ten files');
    const files = [
      'packets-try.js',
      'packets-sound-check.js',
      'packets-cat.js',
      'packets_handoff.js',
      'packets-open.js',
      'packets-make.js',
      'packets-vocab.js',
      'packets-read-along.js',
      'packets-maze.js',
      'packets-symbol-runner.js',
      'packets-choice.js',
      'packets-playlist.js',
      'packets-vocab-lookup.js',
    ];
    for (const file of files) {
      expect(read(file), file + ' should not contain //word.word').not.toMatch(/[^\\:]\/\/[a-z]+\.[a-z]+/i);
    }
  });
});
