// 2026-12-12 (Wave 2): Direct Instruction flow enhancements across Vocabulary pre-practice preview deck,
// Maze Direct Instruction Teacher Script + Together/device surfacing, Read-Along pre-reading key words box,
// Results Guided-fading breakdown + small-group Teacher script handoffs, and Class Teacher Script.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { loader } = tool.loadParts();
const vocab = require('../packet_vocab_builder.js');
const maze = require('../packet_maze_builder.js');
const readAlong = require('../packet_read_along_builder.js');
const cards = require('../packets-print-cards.js');
const verify = require('../packets_verify_core.js');
const reader = require('../packets_results_reader.js');

const read = (rel) => readFileSync(rel, 'utf8');
const opened = [];
afterEach(() => { while (opened.length) { try { opened.pop().close(); } catch (_) {} } });

function openStudentPacket(html) {
  const played = [];
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    url: 'https://packets.test/student.html',
    beforeParse(w) {
      w.fetch = () => Promise.reject(new Error('offline'));
      w.Audio = class FakeAudio {
        constructor(src) { this.src = src || ''; this.preservesPitch = true; this.playbackRate = 1; }
        play() {
          played.push(this.src);
          setTimeout(() => { if (this.onended) this.onended(); }, 0);
          return Promise.resolve();
        }
        pause() {}
      };
      w.Element.prototype.scrollIntoView = function () {};
    },
  });
  opened.push(dom.window);
  return { dom, w: dom.window, d: dom.window.document, played };
}

function sampleVocabRows() {
  return [
    {
      word: 'orbit', key: 'orbit', senseId: 'orbit|noun|1', def: 'the curved path a planet takes around a star',
      example: 'Earth stays in orbit around the sun.', pos: 'noun', own: true,
      wrong: [
        { id: 'w1', word: 'crater', def: 'a deep bowl-shaped hole on a moon or planet', from: 'own' },
        { id: 'w2', word: 'glacier', def: 'a slow-moving river of thick ice', from: 'own' },
        { id: 'w3', word: 'canopy', def: 'the high leafy roof of a forest', from: 'own' },
      ],
    },
    {
      word: 'crater', key: 'crater', senseId: 'crater|noun|1', def: 'a deep bowl-shaped hole on a moon or planet',
      example: 'A large crater marks the surface of the moon.', pos: 'noun', own: true,
      wrong: [
        { id: 'w1', word: 'orbit', def: 'the curved path a planet takes around a star', from: 'own' },
        { id: 'w2', word: 'glacier', def: 'a slow-moving river of thick ice', from: 'own' },
        { id: 'w3', word: 'canopy', def: 'the high leafy roof of a forest', from: 'own' },
      ],
    },
    {
      word: 'glacier', key: 'glacier', senseId: 'glacier|noun|1', def: 'a slow-moving river of thick ice',
      example: 'The glacier carved a wide valley between the peaks.', pos: 'noun', own: true,
      wrong: [
        { id: 'w1', word: 'orbit', def: 'the curved path a planet takes around a star', from: 'own' },
        { id: 'w2', word: 'crater', def: 'a deep bowl-shaped hole on a moon or planet', from: 'own' },
        { id: 'w3', word: 'canopy', def: 'the high leafy roof of a forest', from: 'own' },
      ],
    },
  ];
}

describe('1. Vocabulary optional "Learn the words first" pre-practice study deck', () => {
  it('defaults off (preserving lessonId and straight-to-Q1 flow), and when opted in shows unscored preview cards before Q1', () => {
    const rows = sampleVocabRows();
    const fakeClip = 'data:audio/wav;base64,' + Buffer.from('RIFF0000WAVEclip').toString('base64');
    const lessonBase = vocab.lessonFromVocab({
      loader, rows, types: ['meaning'], mode: 'practice', readAloud: true,
      clips: { orbit: fakeClip, crater: fakeClip },
    });
    const baseBuilt = vocab.buildVocabPacket({ lesson: lessonBase, loader, rows });
    const baseParts = verify.readParts(baseBuilt.html);
    expect(baseParts.lesson.previewWords).toBeUndefined();
    expect(vocab.readBack(baseParts).previewWords).toBe(false);

    const optBuilt = vocab.buildVocabPacket({ lesson: lessonBase, loader, rows, previewWords: true });
    const optParts = verify.readParts(optBuilt.html);
    expect(optParts.lesson.lessonId).toBe(baseParts.lesson.lessonId);
    expect(optParts.lesson.blocks).toEqual(baseParts.lesson.blocks);
    expect(optParts.lesson.previewWords.rows.map((r) => r.word)).toEqual(rows.map((r) => r.word));
    expect(optParts.lesson.previewWords.rows[0].wordAudio).toBeTruthy();
    expect(vocab.readBack(optParts).previewWords).toBe(true);

    const { d, played } = openStudentPacket(optBuilt.html);
    const nameInp = d.getElementById('learner-name');
    if (nameInp) nameInp.value = 'Sam';
    const startBtn = [...d.querySelectorAll('button')].find((b) => /Start/i.test(b.textContent));
    expect(startBtn).toBeTruthy();
    startBtn.click();

    // Should land on Learn the words first preview deck before Question 1
    expect(d.querySelector('[data-vocab-preview="1"]')).toBeTruthy();
    expect(d.querySelector('[data-vocab-preview-count="1"]').textContent).toContain('1 of 3');
    const w1 = d.querySelector('[data-vocab-preview-word="1"]').textContent;
    expect(rows.map((r) => r.word)).toContain(w1);

    // Hear word button plays the reused clip
    const hearBtn = d.querySelector('[data-vocab-preview-hear="1"]');
    expect(hearBtn).toBeTruthy();
    hearBtn.click();
    expect(played.length).toBeGreaterThanOrEqual(1);

    // Flip Next -> Previous -> Start practice
    d.querySelector('[data-vocab-preview-next="1"]').click();
    expect(d.querySelector('[data-vocab-preview-count="1"]').textContent).toContain('2 of 3');
    d.querySelector('[data-vocab-preview-prev="1"]').click();
    expect(d.querySelector('[data-vocab-preview-count="1"]').textContent).toContain('1 of 3');

    d.querySelector('[data-vocab-preview-start="1"]').click();
    expect(d.querySelector('[data-vocab-preview="1"]')).toBeNull();
    expect(d.querySelector('[data-choice="1"]')).toBeTruthy();
  });

  it('strictly strips previewWords in Check mode and keeps #f-preview-words disabled in packets-vocab.html', () => {
    const rows = sampleVocabRows();
    const checkLesson = vocab.lessonFromVocab({ loader, rows, types: ['meaning'], mode: 'check' });
    const checkBuilt = vocab.buildVocabPacket({ lesson: checkLesson, loader, rows, previewWords: true });
    const parts = verify.readParts(checkBuilt.html);
    expect(parts.lesson.previewWords).toBeUndefined();
    expect(parts.lesson.teachWords).toBeUndefined();
    expect(parts.manifest.vocab.previewWords).toBeUndefined();
    expect(vocab.readBack(parts).previewWords).toBe(false);

    const html = read('packets-vocab.html');
    const dom = new JSDOM(html);
    const cb = dom.window.document.getElementById('f-preview-words');
    expect(cb).toBeTruthy();
    expect(cb.checked).toBe(false);
  });
});

describe('2. Maze Reading Direct Instruction Teacher Script & maker surfacing', () => {
  it('builds a full 5-section Practice script, blocks Check mode, renders live tally + Fix a miss jump, and exports CSP-safe HTML', () => {
    const starter = maze.passages()[0];
    const gen = maze.generateMaze(starter.passage, { everyN: 7 });
    expect(gen.items.length).toBeGreaterThan(5);

    const checkModel = cards.buildMazeDiScriptModel({ title: starter.title, mode: 'probe', items: gen.items });
    expect(checkModel.empty).toBe(true);
    expect(checkModel.isCheckMode).toBe(true);
    expect(checkModel.sections).toEqual([]);

    const model = cards.buildMazeDiScriptModel({ title: starter.title, mode: 'practice', items: gen.items, readAloud: true });
    expect(model.empty).toBe(false);
    expect(model.kind).toBe('maze_di_script');
    expect(model.sections.length).toBe(5);
    expect(model.sections.map((s) => s.id)).toEqual(['intro_maze', 'model_maze', 'test_maze_blanks', 'correction', 'close']);

    const plain = cards.mazeDiScriptToText(model);
    expect(plain).toContain('I do, we do, you do');
    expect(plain).toContain(gen.items[0].answer);
    expect(plain).toContain('FIX A MISS RIGHT AWAY');

    const html = cards.buildMazeDiScriptHtml(model, { pageSize: 'letter' });
    expect(html).toContain("default-src 'none'");
    expect(html).not.toContain('<script');
    expect(html).toContain('For the teacher');
    expect(html).toContain(gen.items[0].answer);

    // Interactive on-screen modal via create(doc, win)
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://packets.test/packets-maze.html' });
    opened.push(dom.window);
    const api = cards.create(dom.window.document, dom.window);
    api.openMazeDiScript({ title: starter.title, mode: 'practice', items: gen.items });
    const view = api.diScriptView();
    expect(view && !view.hidden).toBe(true);
    expect(view.querySelector('[data-di-jump-fix="1"]')).toBeTruthy();
    const missBtn = view.querySelector('[data-di-mark="miss"]');
    expect(missBtn).toBeTruthy();
    missBtn.click();
    const missedBar = view.querySelector('[data-di-missed-bar="1"]');
    expect(missedBar.hidden).toBe(false);
    expect(missedBar.textContent).toContain(gen.items[0].answer);
  });

  it('surfaces #print-maze-di-script in Together and On a device modes via packets-page.js and mirrors hidden state', async () => {
    const dom = new JSDOM(read('packets-maze.html'), {
      url: 'https://packets.test/packets-maze.html?via=reading-together',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.eval(read('packets-page.js'));
    const src = d.getElementById('print-maze-di-script');
    expect(src).toBeTruthy();
    expect(src.hidden).toBe(true);
    const togetherBtn = d.getElementById('together-teacher-script');
    const deviceBtn = d.getElementById('device-teacher-script');
    expect(togetherBtn).toBeTruthy();
    expect(deviceBtn).toBeTruthy();
    expect(togetherBtn.hidden).toBe(true);
    expect(deviceBtn.hidden).toBe(true);

    // Keep "Use one shared file" as the first button in .output-together
    expect(d.querySelector('.output-together button').textContent).toBe('Use one shared file');

    // Unhiding source (Practice mode ready) syncs both proxies
    src.hidden = false;
    await new Promise((r) => setTimeout(r, 0));
    expect(togetherBtn.hidden).toBe(false);
    expect(deviceBtn.hidden).toBe(false);

    // Re-hiding source (Check mode) hides both proxies
    src.hidden = true;
    await new Promise((r) => setTimeout(r, 0));
    expect(togetherBtn.hidden).toBe(true);
    expect(deviceBtn.hidden).toBe(true);
  });
});

describe('3. Read-Along Practice-only "Key words to know before reading" pre-reading box', () => {
  it('renders a collapsible pre-reading box on Page 1 when glossary or teacher supports exist, and omits it without them or on Page 2', () => {
    const passage = 'A glacier moves slowly down a mountain valley. Scientists measure the glacier each spring.';
    const dict = {
      glacier: { word: 'glacier', pos: 'noun', def: 'a slow-moving river of thick ice' },
      valley: { word: 'valley', pos: 'noun', def: 'low land between hills or mountains' },
    };
    const made = readAlong.lessonFromReadAlong({
      loader,
      text: passage,
      title: 'Mountain Ice',
      lang: 'en',
      deviceVoice: true,
      dictionary: (w) => dict[String(w || '').toLowerCase()] || null,
      customSupports: [
        { line: 0, quote: 'glacier', text: 'Think of a giant frozen river of ice.' },
      ],
    });
    const built = readAlong.buildReadAlongPacket({ loader, made });
    const { d } = openStudentPacket(built.html);
    const nameInp = d.getElementById('learner-name');
    if (nameInp) nameInp.value = 'Ana';
    [...d.querySelectorAll('button')].find((b) => /Start/i.test(b.textContent)).click();

    const pre = d.querySelector('[data-ra-preteach="1"]');
    expect(pre).toBeTruthy();
    expect(pre.tagName).toBe('DETAILS');
    expect(pre.open).toBe(false);
    expect(pre.querySelector('summary').textContent).toContain('Key words to know before reading (2)');
    // Custom support takes priority for 'glacier', deduplicated with glossary entry; 'valley' also appears
    const words = [...pre.querySelectorAll('[data-ra-preteach-word]')].map((li) => li.getAttribute('data-ra-preteach-word'));
    expect(words).toEqual(['glacier', 'valley']);
    expect(pre.textContent).toContain('giant frozen river of ice');
    expect(pre.textContent).toContain('low land between hills or mountains');
    // Appears before the reading passage box
    const passageBox = d.querySelector('[data-read-along-text]');
    expect(pre.compareDocumentPosition(passageBox) & 4).toBe(4);

    // Without glossary or supports: no pre-reading box
    const plainMade = readAlong.lessonFromReadAlong({ loader, text: passage, title: 'Plain Passage', lang: 'en', deviceVoice: true });
    const plainBuilt = readAlong.buildReadAlongPacket({ loader, made: plainMade });
    const { d: d2 } = openStudentPacket(plainBuilt.html);
    if (d2.getElementById('learner-name')) d2.getElementById('learner-name').value = 'Ana';
    [...d2.querySelectorAll('button')].find((b) => /Start/i.test(b.textContent)).click();
    expect(d2.querySelector('[data-ra-preteach="1"]')).toBeNull();
  });
});

describe('4. Results Guided-fading breakdown and small-group Teacher script handoff', () => {
  it('computes fadingBreakdown and fadingLine when a session has both modeled-first and faded independent items', () => {
    const rep = reader.dynamicResponsivenessReport([{
      learner: 'Leo',
      date: '2026-12-12',
      items: [
        { word: 'cat', activity: 'blending', helpMode: 'guided', helpLevel: 0, modeledFirst: true, correct: true, firstTry: true, done: true },
        { word: 'hat', activity: 'blending', helpMode: 'guided', helpLevel: 0, modeledFirst: true, correct: true, firstTry: true, done: true },
        { word: 'sun', activity: 'blending', helpMode: 'guided', helpLevel: 0, modeledFirst: false, correct: true, firstTry: true, done: true },
        { word: 'map', activity: 'blending', helpMode: 'guided', helpLevel: 2, modeledFirst: false, correct: true, firstTry: false, done: true },
        { word: 'dog', activity: 'blending', helpMode: 'guided', helpLevel: 0, modeledFirst: false, correct: true, firstTry: true, done: true },
      ],
    }]);
    expect(rep).toBeTruthy();
    expect(rep.fadingBreakdown).toEqual({
      modeledRight: 2,
      modeledTotal: 2,
      independentRightAlone: 2,
      independentTotal: 3,
    });
    expect(rep.fadingLine).toBe('Guided fading: 2 of 2 right after modeling first \u00b7 2 of 3 right alone after modeling faded.');

    const noFade = reader.dynamicResponsivenessReport([{
      learner: 'Leo',
      date: '2026-12-12',
      items: [
        { word: 'sun', activity: 'blending', helpMode: 'dynamic', helpLevel: 0, modeledFirst: false, correct: true, firstTry: true, done: true },
      ],
    }]);
    expect(noFade.fadingBreakdown).toBeNull();
    expect(noFade.fadingLine).toBe('');
  });

  it('wires data-dynamic-fading and small-group Teacher script handoff (&script=1) in packets-results.js', () => {
    const src = read('packets-results.js');
    expect(src).toContain("fadeLineEl.setAttribute('data-dynamic-fading', '1')");
    expect(src).toContain("link.setAttribute('data-group-script', '1')");
    expect(src).toContain("+ '&script=1'");
  });
});

describe('5. Make for my class Differentiated Class Teacher Script', () => {
  it('generates a strict-CSP, XSS-safe printable Class Teacher Script for literacy variants and hides for math-only', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://packets.test/packets-class.html', runScripts: 'outside-only' });
    const w = dom.window;
    opened.push(w);
    w.AlloPacketClass = require('../packets_class.js');
    w.AlloPacketClassLevels = require('../packets_class_levels.js');
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketBuilder = {};
    w.AlloPacketAudioKit = {};
    w.eval(read('packets_class_build.js'));

    const build = w.AlloPacketClassBuild;
    expect(typeof build.hasLiteracyScript).toBe('function');
    expect(typeof build.classTeacherScriptHtml).toBe('function');

    const unsupportedOnly = [{
      codes: ['BlueFox'],
      profile: { focus: 'unsupported_focus', difficulty: 'medium' },
      ready: { total: 4, lesson: { blocks: [{ items: [{ word: 'x' }] }] } },
    }];
    expect(build.hasLiteracyScript(unsupportedOnly)).toBe(false);
    expect(build.classTeacherScriptHtml(unsupportedOnly, {})).toBe('');

    const mixedLit = [
      {
        codes: ['BlueFox', 'Red<Panda>'],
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
    expect(build.hasLiteracyScript(mixedLit)).toBe(true);
    const html = build.classTeacherScriptHtml(mixedLit, {});
    expect(html).toContain("script-src 'none'");
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain('Class Teacher Script (I do, we do, you do)');
    expect(html).toContain('For the teacher');
    expect(html).toContain('BlueFox, Red&lt;Panda&gt;');
    expect(html).not.toContain('Red<Panda>');
    expect(html).toContain('cat');
    expect(html).toContain('orbit');
    expect(html).toContain('path around a star');
    expect(html).toContain('Fix a miss right away');

    const classHtml = read('packets-class.html');
    expect(classHtml).toContain('id="class-di-script"');
  });
});

describe('6. Wave 2 static hygiene checks (no banned words, no URL-like regexes)', () => {
  const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b(?!\s+mark)|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;

  it('keeps new Wave 2 code clean of British usage and URL-like regex false positives', () => {
    const classBuild = read('packets_class_build.js');
    expect(classBuild).not.toMatch(BRITISH);
    expect(classBuild).not.toMatch(/\/\/[a-z0-9.-]+\.[a-z]{2,}/i);

    const mazeScriptIdx = read('packets-print-cards.js').indexOf('function buildMazeDiScriptModel');
    const mazeSlice = read('packets-print-cards.js').slice(mazeScriptIdx, mazeScriptIdx + 8200);
    expect(mazeSlice).not.toMatch(BRITISH);
    expect(mazeSlice).not.toMatch(/\bAI\b/);
    expect(mazeSlice).not.toMatch(/\/\/[a-z0-9.-]+\.[a-z]{2,}/i);

    const raSrc = read('word_sounds_take_home/check_adapters/read_along.js');
    const preIdx = indexOfOrThrow(raSrc, 'data-ra-preteach');
    const preSlice = raSrc.slice(Math.max(0, preIdx - 1800), preIdx + 1200);
    expect(preSlice).not.toMatch(BRITISH);
    expect(preSlice).not.toMatch(/\bAI\b/);
  });
});
