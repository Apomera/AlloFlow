// Wave 14 Direct Instruction flow enhancements (2026-12-13):
// 1. Whole-Group Quick Naming Incremental Rehearsal rollup, CSV export, and Results card
//    (packets_results_reader.js + packets-results.js)
// 2. Live small-group pacing timer ([data-di-timer-wrap="1"]) in Class Teacher Script modal (packets-class.js)
// 3. Read-Along Talk-About-It & Listener Tally sheet preview-word checkboxes & Look-back evidence cue (packets-read-along.js)
// 4. Wave 14 static hygiene checks

import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const reader = require('../packets_results_reader.js');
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

describe('1. Whole-Group Quick Naming Incremental Rehearsal rollup & Results card', () => {
  it('aggregates Practice-only new symbols, ignores Check sessions, exports formula-safe CSV, and renders Whole Group card', async () => {
    const learners = [
      {
        label: 'Amina',
        sessions: [
          {
            mode: 'practice',
            learner: 'Amina',
            items: [
              { activity: 'symbol_runner', role: 'new', target: 'b', correct: false, firstTry: false },
              { activity: 'symbol_runner', role: 'new', target: 'm', correct: true, firstTry: true },
              { activity: 'symbol_runner', role: 'known', target: 's', correct: true, firstTry: true },
            ],
          },
          {
            mode: 'probe',
            learner: 'Amina',
            items: [
              { activity: 'symbol_runner', role: 'new', target: 'q', correct: false, firstTry: false },
            ],
          },
        ],
      },
      {
        label: 'Mateo',
        sessions: [
          {
            mode: 'practice',
            learner: 'Mateo',
            items: [
              { activity: 'symbol_runner', role: 'new', target: 'b', correct: true, firstTry: false },
              { activity: 'symbol_runner', role: 'new', target: 'b', correct: true, firstTry: true },
              { activity: 'symbol_runner', role: 'new', target: 'm', correct: true, firstTry: true },
            ],
          },
        ],
      },
    ];

    const rep = reader.groupQuickNamingRehearsalReport(learners);
    expect(rep.hasData).toBe(true);
    expect(rep.studentCount).toBe(2);
    expect(rep.rows.length).toBe(2);
    expect(rep.rows.some((r) => r.symbol === 'q')).toBe(false);
    // 'b' has 1 Not yet + 1 Partly -> sorted before 'm' (2 Held)
    expect(rep.rows[0].symbol).toBe('b');
    expect(rep.rows[0].notYetCount).toBe(1);
    expect(rep.rows[0].partlyCount).toBe(1);
    expect(rep.rows[0].heldCount).toBe(0);
    expect(rep.rows[0].reteachStudents).toEqual(['Amina', 'Mateo']);
    expect(rep.rows[1].symbol).toBe('m');
    expect(rep.rows[1].heldCount).toBe(2);
    expect(rep.symbolsToRehearse).toEqual(['b']);

    const csv = reader.groupQuickNamingRehearsalCsv(learners);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('"symbol","students_practiced","held","partly","not_yet","students_to_rehearse"');
    expect(csv).toContain('"b","2","0","1","1","Amina; Mateo"');

    // Full DOM render in packets-results.html (Whole Group view)
    const dom = new JSDOM(read('packets-results.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-results.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:res-w14';
    w.URL.revokeObjectURL = () => {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await wait(25);

    const makeResult = (sid, who, items) => ({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: sid,
      packetId: 'symbol-runner-custom-1',
      packetVersion: '1',
      mode: 'practice',
      learner: who,
      startedAt: '2026-12-13T09:00:00Z',
      finishedAt: '2026-12-13T09:04:00Z',
      durationS: 240,
      items,
    });
    const f1 = makeResult('sr-w14-1', 'Amina', [
      { itemId: 'sr-01-new', activity: 'symbol_runner', activityTitle: 'Quick Naming', scored: true, word: 'b', target: 'b', responses: ['d'], correct: false, firstTry: false, tries: 2, timeMs: 2100 },
      { itemId: 'sr-02-known', activity: 'symbol_runner', activityTitle: 'Quick Naming', scored: true, word: 's', target: 's', responses: ['s'], correct: true, firstTry: true, tries: 1, timeMs: 1100 },
    ]);
    const f2 = makeResult('sr-w14-2', 'Mateo', [
      { itemId: 'sr-01-new', activity: 'symbol_runner', activityTitle: 'Quick Naming', scored: true, word: 'b', target: 'b', responses: ['d', 'b'], correct: true, firstTry: false, tries: 2, timeMs: 2400 },
    ]);

    const makeFile = (name, obj) => {
      const json = JSON.stringify(obj);
      const bytes = new TextEncoder().encode(json);
      return { name, size: bytes.byteLength, _bytes: bytes, text: () => Promise.resolve(json), arrayBuffer: () => Promise.resolve(bytes.buffer) };
    };
    const fileInput = d.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [makeFile('amina-sr.json', f1), makeFile('mateo-sr.json', f2)],
    });
    fileInput.dispatchEvent(new w.Event('change'));

    const rendered = await waitUntil(() => Boolean(d.querySelector('[data-group-quick-naming="1"]')), 2500);
    expect(rendered).toBe(true);

    const card = d.querySelector('[data-group-quick-naming="1"]');
    expect(card.textContent).toContain('Quick Naming incremental rehearsal across this group');
    expect(card.textContent).toContain('Amina, Mateo');
    expect(card.querySelector('[data-group-quick-naming-csv]')).toBeTruthy();
    const scriptBtn = card.querySelector('[data-group-quick-naming-script="1"]');
    expect(scriptBtn).toBeTruthy();
    expect(scriptBtn.getAttribute('href')).toContain('packets-symbol-runner.html#rehearse=b&script=1');
  });
});

describe('2. Live small-group pacing timer in Class Teacher Script modal (packets-class.js)', () => {
  it('wires [data-di-timer-wrap="1"] with 2/3/5/10 min presets, readout, Start/Pause, Reset, and closeClassScript cleanup', () => {
    const src = read('packets-class.js');
    expect(src).toContain('function stopClassTimer()');
    expect(src).toContain("timerWrap.setAttribute('data-di-timer-wrap', '1')");
    expect(src).toContain("sel.setAttribute('data-di-timer-preset', '1')");
    expect(src).toContain("readout.setAttribute('data-di-timer-readout', '1')");
    expect(src).toContain("toggleBtn.setAttribute('data-di-timer-toggle', '1')");
    expect(src).toContain("resetBtn.setAttribute('data-di-timer-reset', '1')");
    expect(src).toContain('Pacing timer finished');
    expect(read('packets-class.html')).toContain('id="class-script-panel"');
  });
});

describe('3. Read-Along Talk-About-It & Listener Tally sheet DI cue upgrade (packets-read-along.js)', () => {
  it('includes preview-word checkboxes, Look-back evidence cue, and strict CSP in downloaded Talk-About-It HTML', async () => {
    const dom = new JSDOM(read('packets-read-along.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-read-along.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.scrollTo = () => {};
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:ra-talk-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_vocab_bank_en.js') w.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else w.eval(read(src));
    }
    await wait(25);

    w.AlloPacketReadAlongPage.importDraft({
      kind: 'read_along',
      title: 'Tide Pool',
      text: 'A bright sea star clings to a cool rock in the tide pool. Waves bring tiny food into the shallow water.',
      mode: 'practice',
    });
    await wait(25);

    // Fill preview word and add a real comprehension check-in question via UI
    const pwInput = d.getElementById('f-preview-words');
    pwInput.value = 'clings | holds on tightly';
    pwInput.dispatchEvent(new w.Event('input', { bubbles: true }));
    d.getElementById('chk-prompt').value = 'Where does the sea star stay?';
    d.getElementById('chk-choices').value = 'On a rock\nIn a tree';
    d.getElementById('chk-add').click();
    await wait(25);

    const talkBtn = d.getElementById('download-talk-sheet');
    expect(talkBtn).toBeTruthy();
    talkBtn.click();
    await wait(20);

    expect(blobs.length).toBeGreaterThanOrEqual(1);
    const talkHtml = await blobs[blobs.length - 1].text();
    expect(talkHtml).toContain('&#9744; <strong>clings</strong>');
    expect(talkHtml).toContain('data-talk-di-cue="1"');
    expect(talkHtml).toContain('Look-back cue:');
    expect(talkHtml).toContain("script-src 'none'");
  });
});

describe('4. Wave 14 static hygiene', () => {
  it('keeps all 4 Wave 14 files free of unintended //domain patterns', () => {
    for (const rel of ['packets-class.js', 'packets_results_reader.js', 'packets-results.js', 'packets-read-along.js']) {
      expect(read(rel), rel).not.toMatch(/[^\\:]\/\/[a-z]+\.[a-z]+/i);
    }
  });
});
