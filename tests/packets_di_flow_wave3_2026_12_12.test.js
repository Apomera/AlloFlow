// 2026-12-12 (Wave 3): Direct Instruction flow enhancements across Choice, Sort & Write Teacher Script,
// Quick Naming (Symbol Runner) Teacher Script (including Incremental Rehearsal), Read-Along live tally & copy,
// and interactive on-screen Class Teacher Script viewer + plain-text export.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const cards = require('../packets-print-cards.js');
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { loader } = tool.loadParts();

const read = (rel) => readFileSync(rel, 'utf8');
const opened = [];
afterEach(() => { while (opened.length) { try { opened.pop().close(); } catch (_) {} } });

describe('1. Choice, Sort & Write Direct Instruction Teacher Script', () => {
  it('builds tailored scripts for Concept Sort, Sequence Order, Tiered Writing, and Choice Board, and blocks Check mode', () => {
    const checkBlocked = cards.buildChoiceDiScriptModel({
      title: 'States of Matter',
      mode: 'probe',
      activity: 'concept_sort',
      data: {
        categories: [{ id: 'solid', label: 'Solid' }, { id: 'liquid', label: 'Liquid' }],
        cards: [{ text: 'Ice cube', category: 'solid' }, { text: 'Milk', category: 'liquid' }],
      },
    });
    expect(checkBlocked.empty).toBe(true);
    expect(checkBlocked.isCheckMode).toBe(true);
    expect(checkBlocked.sections).toEqual([]);

    const sortModel = cards.buildChoiceDiScriptModel({
      title: 'States of Matter',
      mode: 'practice',
      activity: 'concept_sort',
      data: {
        categories: [{ id: 'solid', label: 'Solid', description: 'Keeps its shape' }, { id: 'liquid', label: 'Liquid', description: 'Flows and fills a container' }],
        cards: [{ text: 'Ice cube', category: 'solid', detail: 'Hard frozen block' }, { text: 'Milk', category: 'liquid' }],
      },
    });
    expect(sortModel.empty).toBe(false);
    expect(sortModel.sections.length).toBe(5);
    expect(cards.choiceDiScriptToText(sortModel)).toContain('Ice cube');
    expect(cards.choiceDiScriptToText(sortModel)).toContain('FIX A MISS RIGHT AWAY');

    const seqModel = cards.buildChoiceDiScriptModel({
      title: 'Water Cycle',
      mode: 'practice',
      activity: 'sequence_order',
      data: {
        prompt: 'Put the steps of the water cycle in order.',
        steps: [
          { order: 1, label: 'Evaporation', text: 'Sun warms water into vapor.' },
          { order: 2, label: 'Condensation', text: 'Vapor cools into clouds.' },
          { order: 3, label: 'Precipitation', text: 'Rain falls back to Earth.' },
        ],
      },
    });
    expect(seqModel.empty).toBe(false);
    expect(cards.choiceDiScriptToText(seqModel)).toContain('Evaporation');
    expect(cards.choiceDiScriptToText(seqModel)).toContain('Precipitation');

    const writeModel = cards.buildChoiceDiScriptModel({
      title: 'Habitat Report',
      mode: 'practice',
      activity: 'tiered_writing',
      data: {
        prompt: 'Explain how frogs survive winter.',
        minWords: 20,
        wordBank: ['pond', 'hibernate', 'mud'],
        frames: ['In winter, frogs ___ in the ___.'],
        starters: ['Frogs survive cold months by...'],
        checklist: ['Used at least two word-bank terms', 'Wrote complete sentences'],
      },
    });
    expect(writeModel.empty).toBe(false);
    expect(cards.choiceDiScriptToText(writeModel)).toContain('hibernate');
    expect(cards.choiceDiScriptToText(writeModel)).toContain('Level 1');

    const cbModel = cards.buildChoiceDiScriptModel({
      title: 'Ecosystems Choice Board',
      mode: 'practice',
      activity: 'choice_board',
      goal: 'Explain how producers and consumers interact.',
      pathways: [
        { kind: 'concept_sort', title: 'Sort roles', summary: 'Sort organisms into producers and consumers.', data: { categories: [{ id: 'p', label: 'Producer' }], cards: [{ text: 'Oak tree', category: 'p' }] } },
        { kind: 'tiered_writing', title: 'Write a claim', summary: 'Write 3 sentences with frames.', data: { prompt: 'Describe one food chain.', wordBank: ['producer', 'consumer'] } },
      ],
    });
    expect(cbModel.empty).toBe(false);
    const cbHtml = cards.buildChoiceDiScriptHtml(cbModel, { pageSize: 'letter' });
    expect(cbHtml).toContain("default-src 'none'");
    expect(cbHtml).not.toContain('<script');
    expect(cbHtml).toContain('Oak tree');
    expect(cbHtml).toContain('For the teacher');

    // Interactive modal with live tally and Fix a miss jump
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://packets.test/packets-choice.html' });
    opened.push(dom.window);
    const api = cards.create(dom.window.document, dom.window);
    api.openChoiceDiScript({ title: 'States of Matter', mode: 'practice', activity: 'concept_sort', data: sortModel.sections ? { categories: [{ id: 'solid', label: 'Solid' }], cards: [{ text: 'Ice cube', category: 'solid' }] } : {} });
    const view = api.diScriptView();
    expect(view && !view.hidden).toBe(true);
    expect(view.querySelector('[data-di-jump-fix="1"]')).toBeTruthy();
    view.querySelector('[data-di-mark="miss"]').click();
    expect(view.querySelector('[data-di-missed-bar="1"]').hidden).toBe(false);
    expect(view.querySelector('[data-di-missed-bar="1"]').textContent).toContain('Ice cube');
  });

  it('surfaces #print-choice-di-script in Together and On a device modes via packets-page.js without changing initial file count', async () => {
    const html = read('packets-choice.html');
    expect(html).not.toContain('packets-print-cards.css');
    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-choice.html?via=reading-together',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.eval(read('packets-page.js'));
    const src = d.getElementById('print-choice-di-script');
    expect(src).toBeTruthy();
    expect(src.hidden).toBe(true);
    expect(d.getElementById('together-teacher-script').hidden).toBe(true);
    expect(d.getElementById('device-teacher-script').hidden).toBe(true);
    expect(d.querySelector('.output-together button').textContent).toBe('Use one shared file');

    src.hidden = false;
    await new Promise((r) => setTimeout(r, 0));
    expect(d.getElementById('together-teacher-script').hidden).toBe(false);
    expect(d.getElementById('device-teacher-script').hidden).toBe(false);
  });
});

describe('2. Quick Naming (Symbol Runner) Practice-only Direct Instruction Teacher Script', () => {
  it('supports standard Practice and Incremental Rehearsal folding-in, blocks 1-minute Check mode, and renders live tally', () => {
    const checkBlocked = cards.buildSymbolRunnerDiScriptModel({
      title: 'Confusable Letters',
      packetMode: 'check',
      symbols: [{ display: 'b' }, { display: 'd' }, { display: 'p' }],
    });
    expect(checkBlocked.empty).toBe(true);
    expect(checkBlocked.isCheckMode).toBe(true);

    const irModel = cards.buildSymbolRunnerDiScriptModel({
      title: 'Letter Sounds Drill',
      packetMode: 'practice',
      audioMode: 'sound',
      rehearsal: true,
      symbols: [{ display: 'b' }, { display: 'd' }, { display: 'm' }, { display: 's' }, { display: 't' }],
      newSymbols: ['b', 'd'],
      knownSymbols: ['m', 's', 't'],
    });
    expect(irModel.empty).toBe(false);
    expect(irModel.sections.length).toBe(4);
    expect(irModel.sections[0].title).toContain('Incremental Rehearsal');
    const txt = cards.symbolRunnerDiScriptToText(irModel);
    expect(txt).toContain('without adding "uh"');
    expect(txt).toContain('1 new + 1 known');
    expect(txt).toContain('New symbol (fold in with known)');

    const html = cards.buildSymbolRunnerDiScriptHtml(irModel, { pageSize: 'letter' });
    expect(html).toContain("default-src 'none'");
    expect(html).not.toContain('<script');
    expect(html).toContain('For the teacher');

    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://packets.test/packets-symbol-runner.html' });
    opened.push(dom.window);
    const api = cards.create(dom.window.document, dom.window);
    api.openSymbolRunnerDiScript({ title: 'Letter Sounds Drill', packetMode: 'practice', symbols: [{ display: 'b' }, { display: 'd' }] });
    const view = api.diScriptView();
    expect(view && !view.hidden).toBe(true);
    expect(view.querySelector('[data-di-jump-fix="1"]')).toBeTruthy();
    view.querySelector('[data-di-mark="miss"]').click();
    expect(view.querySelector('[data-di-missed-bar="1"]').textContent).toContain('b');
  });

  it('surfaces #sr-di-script in Together and On a device modes via packets-page.js and mirrors Check-mode hiding', async () => {
    const html = read('packets-symbol-runner.html');
    expect(html).not.toContain('packets-print-cards.css');
    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-symbol-runner.html?via=reading-together',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.eval(read('packets-page.js'));
    const src = d.getElementById('sr-di-script');
    expect(src).toBeTruthy();
    expect(d.getElementById('together-teacher-script').hidden).toBe(false);
    expect(d.getElementById('device-teacher-script').hidden).toBe(false);
    const togetherBtns = [...d.querySelectorAll('.output-together button')];
    expect(togetherBtns[0].id).toBe('present-class');
    expect(togetherBtns[1].textContent).toBe('Use one shared file');
    expect(togetherBtns.some((b) => b.id === 'together-teacher-script')).toBe(true);

    src.hidden = true;
    await new Promise((r) => setTimeout(r, 0));
    expect(d.getElementById('together-teacher-script').hidden).toBe(true);
    expect(d.getElementById('device-teacher-script').hidden).toBe(true);
  });
});

describe('3. Read-Along Teacher Script live tally and Copy text', () => {
  it('wires #pc-ra-script-copy, live + / - tally buttons, and Ask again before closing bar in packets-read-along.js', () => {
    const src = read('packets-read-along.js');
    expect(src).toContain("copyBtn.id = 'pc-ra-script-copy'");
    expect(src).toContain("missedBar.setAttribute('data-di-missed-bar', '1')");
    expect(src).toContain("okBtn.setAttribute('data-di-mark', 'ok')");
    expect(src).toContain("missBtn.setAttribute('data-di-mark', 'miss')");
    expect(src).toContain('Ask again before closing (');
  });
});

describe('4. Make for my class interactive on-screen Class Teacher Script viewer', () => {
  it('builds structured data, plain text, and interactive DOM with live tally + Print/Copy/Download controls', () => {
    const dom = new JSDOM(read('packets-class.html'), { url: 'https://packets.test/packets-class.html', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.AlloPacketClass = require('../packets_class.js');
    w.AlloPacketClassLevels = require('../packets_class_levels.js');
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketBuilder = {};
    w.AlloPacketAudioKit = {};
    w.eval(read('packets_class_build.js'));

    const build = w.AlloPacketClassBuild;
    const variants = [
      {
        codes: ['BlueFox', 'RedPanda'],
        profile: { focus: 'blending', difficulty: 'guided' },
        ready: { total: 2, lesson: { blocks: [{ items: [{ word: 'cat' }, { word: 'sun' }] }] } },
      },
      {
        codes: ['GreenOwl'],
        profile: { focus: 'vocab_meaning', difficulty: 'medium' },
        ready: {
          total: 1,
          choices: [{ word: 'orbit', answer: 'path around a star' }],
          lesson: { blocks: [{ items: [{ word: 'orbit' }] }] },
        },
      },
    ];
    const dataModel = build.classTeacherScriptData(variants, {});
    expect(dataModel.groups).toHaveLength(2);
    expect(dataModel.groups[0].items.map((x) => x.primary)).toEqual(['cat', 'sun']);
    expect(dataModel.groups[1].items[0]).toEqual({ primary: 'orbit', secondary: 'path around a star' });

    const plain = build.classTeacherScriptText(variants, {});
    expect(plain).toContain('CLASS TEACHER SCRIPT (I do, we do, you do)');
    expect(plain).toContain('BlueFox, RedPanda');
    expect(plain).toContain('orbit: path around a star');
    expect(plain).toContain('3. FIX A MISS RIGHT AWAY (4 STEPS)');

    // HTML panel controls exist and obey strict CSP (zero inline scripts/styles)
    expect(d.getElementById('class-script-panel')).toBeTruthy();
    expect(d.getElementById('class-script-print')).toBeTruthy();
    expect(d.getElementById('class-script-copy')).toBeTruthy();
    expect(d.getElementById('class-script-download')).toBeTruthy();
    expect(d.getElementById('class-script-back')).toBeTruthy();
    expect(d.getElementById('class-script-missed')).toBeTruthy();
    expect(read('packets-class.css')).toContain('body.class-script-open');
  });
});

describe('5. Wave 3 static hygiene checks (no banned words, no URL-like regexes, Maze file-count intact)', () => {
  const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b(?!\s+mark)|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;

  it('keeps Wave 3 code free of British usage, AI literals, and URL-like regexes, and keeps Maze initial stylesheets clean', () => {
    expect(read('packets-maze.html')).not.toContain('packets-print-cards.css');

    const pc = read('packets-print-cards.js');
    const chIdx = indexOfOrThrow(pc, 'function buildChoiceDiScriptModel');
    const slice = pc.slice(chIdx, indexOfOrThrow(pc, 'function create(doc, win)'));
    expect(slice).not.toMatch(BRITISH);
    expect(slice).not.toMatch(/\bAI\b/);
    expect(slice).not.toMatch(/\/\/[a-z0-9.-]+\.[a-z]{2,}/i);

    const classBuild = read('packets_class_build.js');
    const qscIdx = indexOfOrThrow(classBuild, 'function studentQuickStartCardsHtml');
    const classBuildDi = qscIdx > 0 ? classBuild.slice(0, qscIdx) : classBuild;
    expect(classBuild).not.toMatch(BRITISH);
    expect(classBuildDi.replace(/Vertex AI Kore/g, '')).not.toMatch(/\bAI\b/);
    expect(classBuild).not.toMatch(/\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
  });
});
