// Wave 6 Direct Instruction flow enhancements (2026-12-13):
// 1. RTI measure-aware DI script routing + bare #script=1 deep-linking on Maze, Quick Naming, Vocabulary & Phonics
// 2. Sound Skills Guide DI (I do, we do, you do) cue column + one-click Teacher script links for all 7 steps
// 3. Automatic DI Teacher script bundling in Class ZIP (00-Class-Teacher-Script.html) & Vocab 4-Day Week ZIP (00b-Teacher-Script-DI.html)
// 4. Group-level Decoding & Spelling Practice Scaffolds + Group Read-Along Comprehension DI Focus in Results
// 5. Wave 6 static hygiene (no banned words, no //word.word)

import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const reader = require('../packets_results_reader.js');
const zipLib = require('../packets_zip.js');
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

describe('1. RTI routing and bare #script=1 deep-linking across literacy makers', () => {
  it('routes RTI literacy measures to the matching Teacher DI script maker', () => {
    const rtiSrc = read('packets-rti.js');
    expect(rtiSrc).toContain("/maze/.test(mId) ? 'packets-maze.html#practice-mode&script=1'");
    expect(rtiSrc).toContain("/orf/.test(mId) ? 'packets-read-along.html#script=1'");
    expect(rtiSrc).toContain("/nwf/.test(mId) ? 'packets-make.html#activities=blending,decoding&script=1'");
    expect(rtiSrc).toContain("/lnf|ran/.test(mId) ? 'packets-symbol-runner.html#script=1'");
  });

  it('auto-opens Quick Naming Teacher DI script on bare #script=1 in Practice mode', async () => {
    const html = read('packets-symbol-runner.html');
    const dom = new JSDOM(html, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-symbol-runner.html#script=1',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:sr-w6';
    w.URL.revokeObjectURL = () => {};
    w.scrollTo = () => {};
    let openedSr = null;
    w.AlloPacketPrintCards = {
      openSymbolRunnerDiScript: (st) => { openedSr = st; },
    };
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await waitUntil(() => openedSr, 2500);
    expect(openedSr).toBeTruthy();
    expect(openedSr.mode).toBe('practice');
    expect(w.location.hash).toBe('');
  });

  it('handles bare #script=1 on Maze safely when empty and auto-opens Teacher script in Practice mode when a passage exists', async () => {
    // Case A: explicitly empty passage -> stays on step 1 with clear prompt, does not crash
    const html = read('packets-maze.html');
    const domBlank = new JSDOM(html, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-maze.html#script=1',
    });
    opened.push(domBlank.window);
    const wb = domBlank.window, db = wb.document;
    wb.TextEncoder = TextEncoder;
    wb.TextDecoder = TextDecoder;
    wb.URL.createObjectURL = () => 'blob:maze-b';
    wb.URL.revokeObjectURL = () => {};
    wb.localStorage.setItem('alloflow-packets-maze/1', JSON.stringify({ v: 1, mode: 'practice', title: '', passage: '' }));
    let openedBlank = null;
    wb.AlloPacketPrintCards = { openMazeDiScript: (st) => { openedBlank = st; } };
    for (const s of [...db.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) wb.eval(read(src));
    }
    await wait(50);
    expect(openedBlank).toBeNull();
    expect(db.getElementById('step-1-problem').textContent).toContain('Teacher script');

    // Case B: remembered probe passage -> overrides to Practice mode, advances to step 3, and auto-opens Maze Teacher script
    const domReady = new JSDOM(html, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-maze.html#script=1',
    });
    opened.push(domReady.window);
    const wr = domReady.window, dr = wr.document;
    wr.TextEncoder = TextEncoder;
    wr.TextDecoder = TextDecoder;
    wr.URL.createObjectURL = () => 'blob:maze-r';
    wr.URL.revokeObjectURL = () => {};
    wr.scrollTo = () => {};
    wr.localStorage.setItem('alloflow-packets-maze/1', JSON.stringify({
      v: 1,
      mode: 'probe', // bare #script=1 must override probe back to practice!
      title: 'The Quiet Pond',
      passage: 'Maya walked down the sandy path beside the quiet pond every sunny morning. Green frogs rested on wide lily pads near the shallow water while red dragonflies darted above the tall reeds. She carried a small notebook in her pocket and sketched every bird she spotted near the wooden dock. Before walking back home for lunch, Maya counted five painted turtles warming themselves on a mossy cedar log.',
    }));
    let openedMaze = null;
    wr.AlloPacketPrintCards = { openMazeDiScript: (st) => { openedMaze = st; } };
    for (const s of [...dr.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) wr.eval(read(src));
    }
    await waitUntil(() => openedMaze, 3000);
    expect(openedMaze).toBeTruthy();
    expect(openedMaze.mode).toBe('practice');
    expect(openedMaze.title).toContain('The Quiet Pond');
  });

  it('opens Vocabulary Teacher script automatically on bare #script=1 when words are present', async () => {
    const html = read('packets-vocab.html');
    const dom = new JSDOM(html, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-vocab.html#script=1',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:voc-w6';
    w.URL.revokeObjectURL = () => {};
    w.scrollTo = () => {};
    w.localStorage.setItem('alloflow-packets-vocab/1', JSON.stringify({
      v: 1,
      mode: 'check',
      title: 'Habitats Review',
      words: 'habitat\npredator\nprey\nshelter',
    }));
    let openedVoc = null;
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_vocab_bank_en.js') w.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else if (src === 'packets-print-cards.js') {
        w.eval(read(src));
        w.AlloPacketPrintCards.openVocabDiScript = (st) => { openedVoc = st; };
      } else w.eval(read(src));
    }
    await waitUntil(() => openedVoc, 3000);
    expect(openedVoc).toBeTruthy();
    expect(openedVoc.mode).toBe('practice');
    expect(openedVoc.entries.length).toBeGreaterThanOrEqual(4);
  });
});

describe('2. Sound Skills Guide Direct Instruction cues & Teacher script links', () => {
  it('adds I do / We do / You do cues and #activities=...&script=1 links to all 7 steps while staying free of banned words', () => {
    const html = read('packets-sound-skills-guide.html');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain('Direct Instruction (I do, we do, you do)');
    expect(html).toContain('href="packets-make.html#help=practice&amp;script=1"');

    const scriptLinks = html.match(/href="packets-make\.html#activities=[^"]+&amp;script=1"/g) || [];
    expect(scriptLinks.length).toBe(7);

    const visible = html.replace(/<head[\s\S]*?<\/head>/i, '').replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .replace('It is not a standardized test.', ' ');
    const soundGuideBanned = /\b(test|tests|testing|assessment|assessments|probe|probes|norms?|normed|benchmarks?|at grade level|percentile|diagnos\w*|learners?)\b/i;
    const britishBanned = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
    expect(visible).not.toMatch(soundGuideBanned);
    expect(visible).not.toMatch(britishBanned);
  });
});

describe('3. Automatic DI Teacher script bundling in Class ZIP and Vocabulary 4-Day Week ZIP', () => {
  it('includes optional extraFiles (00-Class-Teacher-Script.html) in packets_class_build.archive while keeping 3-arg calls compatible', async () => {
    const sandbox = {
      crypto: webcrypto,
      TextEncoder,
      TextDecoder,
      Blob,
      AlloPacketZip: zipLib,
      AlloWordSoundsTakeHome: {},
      AlloPacketBuilder: { withCodeName: (h, c) => h.replace('Student packet', 'Student packet for ' + c) },
    };
    sandbox.window = sandbox;
    new Function('window', read('packets_class.js')).call(sandbox, sandbox);
    new Function('window', read('packets_class_build.js')).call(sandbox, sandbox);
    const build = sandbox.AlloPacketClassBuild;
    expect(typeof build.archive).toBe('function');

    const row = {
      name: 'Alex-practice.html',
      code: 'Alex',
      size: 64,
      variant: { codes: ['Alex'], ready: { html: '<!doctype html><html><body><p>Student packet</p></body></html>', lesson: {} } },
    };
    const plainZip = await build.archive([row]);
    expect(plainZip.type).toBe('application/zip');
    const plainBytes = new Uint8Array(await plainZip.arrayBuffer());
    const plainText = new TextDecoder().decode(plainBytes);
    expect(plainText).toContain('Alex-practice.html');
    expect(plainText).not.toContain('00-Class-Teacher-Script.html');

    const scriptZip = await build.archive([row], null, null, [
      { name: '00-Class-Teacher-Script.html', data: '<!doctype html><html><body><h1>Class Teacher Script</h1></body></html>' },
    ]);
    const scriptBytes = new Uint8Array(await scriptZip.arrayBuffer());
    const scriptText = new TextDecoder().decode(scriptBytes);
    expect(scriptText).toContain('00-Class-Teacher-Script.html');
    expect(scriptText).toContain('Class Teacher Script');
    expect(scriptText).toContain('Alex-practice.html');

    expect(read('packets-class.js')).toContain("name: '00-Class-Teacher-Script.html'");
    expect(read('packets-vocab.js')).toContain("zip.add('00b-Teacher-Script-DI.html'");
  });
});

describe('4. Group-level Decoding/Spelling Scaffolds & Comprehension DI Guide in Results', () => {
  it('aggregates Practice-only decoding & spelling scaffolds across multiple students, ignores Check sessions, and renders Whole Group cards', async () => {
    const learners = [
      {
        label: 'Devon',
        sessions: [
          {
            mode: 'practice',
            learner: 'Devon',
            items: [
              { activity: 'decoding', word: 'ship', target: 'ship', correct: true, firstTry: false, supports: { decodingScaffold: 1 } },
              { activity: 'mapping', word: 'frog', target: 'f r o g', correct: false, firstTry: false, supports: { firstSoundHint: 1 } },
            ],
          },
          {
            mode: 'probe',
            learner: 'Devon',
            items: [
              { activity: 'decoding', word: 'checkonly', target: 'checkonly', correct: false, firstTry: false, supports: { decodingScaffold: 2 } },
            ],
          },
        ],
      },
      {
        label: 'Sora',
        sessions: [
          {
            mode: 'practice',
            learner: 'Sora',
            items: [
              { activity: 'missing_letter', word: 'frog', target: 'o', correct: false, firstTry: false, supports: { slowWordCue: 1 } },
            ],
          },
        ],
      },
    ];

    const rep = reader.groupLiteracyScaffoldReport(learners);
    expect(rep.hasData).toBe(true);
    expect(rep.studentCount).toBe(2);
    expect(rep.totalUses).toBe(3);
    expect(rep.rows[0].word).toBe('frog'); // 2 students still missed -> sorted first
    expect(rep.rows[0].studentCount).toBe(2);
    expect(rep.rows[0].stillMissedCount).toBe(2);
    expect(rep.rows.some((r) => r.word === 'checkonly')).toBe(false);
    expect(rep.wordsToReteach).toEqual(['frog', 'ship']);

    const csv = reader.groupLiteracyScaffoldCsv(learners);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('"word","students_needing_scaffold","still_missed_count","activities","scaffolds_used","scaffold_count","student_codes"');
    expect(csv).toContain('"frog","2","2"');

    // Full DOM check in packets-results.html (Whole group view is default!)
    const html = read('packets-results.html');
    const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://site.test/packets-results.html' });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:res-w6';
    w.URL.revokeObjectURL = () => {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await wait(25);

    const p1 = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'grp-w6-1',
      packetId: 'ws-grp-1',
      packetVersion: '1',
      mode: 'practice',
      learner: 'Devon',
      startedAt: '2026-12-13T09:00:00Z',
      finishedAt: '2026-12-13T09:04:00Z',
      durationS: 240,
      items: [
        { itemId: 'mapping-01', activity: 'mapping', activityTitle: 'Sound Mapping', scored: true, word: 'frog', target: 'f r o g', responses: ['f o r g'], correct: false, firstTry: false, tries: 2, timeMs: 4200, supports: { firstSoundHint: 1 } },
      ],
    };
    const p2 = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'grp-w6-2',
      packetId: 'ra-grp-1',
      packetVersion: '1',
      mode: 'practice',
      learner: 'Sora',
      startedAt: '2026-12-13T09:10:00Z',
      finishedAt: '2026-12-13T09:15:00Z',
      durationS: 300,
      items: [
        {
          itemId: 'read_along-01',
          activity: 'read_along',
          activityTitle: 'Read Along',
          scored: false,
          word: 'Page 1',
          responses: ['read', '1: Clouds are heavy (not right, 3 tries)'],
          questionMeta: [
            { n: 1, id: 'q1', page: 1, kind: 'mc', skill: 'inference', prompt: 'Why did the plants droop?', helpLevel: 4 },
          ],
          timeMs: 11000,
        },
      ],
    };
    const b1 = new TextEncoder().encode(JSON.stringify(p1));
    const b2 = new TextEncoder().encode(JSON.stringify(p2));
    const fileInput = d.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      value: [
        { name: 'devon-ws.json', size: b1.byteLength, _bytes: b1 },
        { name: 'sora-ra.json', size: b2.byteLength, _bytes: b2 },
      ],
      configurable: true,
    });
    fileInput.dispatchEvent(new w.Event('change'));
    await waitUntil(() => d.querySelector('[data-group-literacy-scaffolds="1"]') && d.querySelector('[data-group-comp-di-guide="1"]'), 2500);

    const scCard = d.querySelector('[data-group-literacy-scaffolds="1"]');
    expect(scCard).toBeTruthy();
    expect(scCard.textContent).toContain('Decoding & spelling scaffolds used across this group');
    expect(scCard.textContent).toContain('frog');
    expect(scCard.textContent).toContain('Devon');
    expect(scCard.querySelector('[data-group-literacy-scaffolds-csv]')).toBeTruthy();
    expect(scCard.querySelector('[data-group-literacy-scaffolds-script="1"]').getAttribute('href')).toContain('packets-make.html#rehearse=frog&script=1');
    expect(scCard.querySelector('[data-group-literacy-scaffolds-cards="1"]').getAttribute('href')).toContain('packets-present-export.html#words=frog&script=1');

    const compCard = d.querySelector('[data-group-comp-di-guide="1"]');
    expect(compCard).toBeTruthy();
    expect(compCard.textContent).toContain('Group comprehension teaching focus (Direct Instruction)');
    expect(compCard.textContent).toContain('Inference');
    expect(compCard.textContent).toContain('My turn:');
    expect(compCard.querySelector('[data-group-comp-di-link="1"]')).toBeTruthy();
  });
});

describe('5. Wave 6 static hygiene', () => {
  it('keeps all Wave 6 edited JS files free of //word.word', () => {
    const files = [
      'packets-rti.js',
      'packets-maze.js',
      'packets-symbol-runner.js',
      'packets-vocab.js',
      'packets-make.js',
      'packets_class_build.js',
      'packets-class.js',
      'packets_results_reader.js',
      'packets-results.js',
    ];
    for (const file of files) {
      expect(read(file), file + ' should not contain //word.word').not.toMatch(/[^\\:]\/\/[a-z]+\.[a-z]+/i);
    }
  });
});
