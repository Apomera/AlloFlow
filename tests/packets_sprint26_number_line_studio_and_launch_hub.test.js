import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');

describe('Sprint 26 — Open Number Line / Integers / Decimals Studio (6/6 Visual Math Complete) & Live 13-Studio Launch Hub', () => {
  it('computes exact integer-hundredths landmark jumps (friendly tens, decimals, signed crossing zero), renders pure-DOM SVG, runs DI + Undo + manip_number_line CSV', () => {
    const nl = require(path.join(ROOT, 'packets_number_line_teach_studio.js'));

    // 1. Friendly-ten jump (28 + 15 = 43 -> +10, +2 to 40, +3 to 43)
    const pTen = nl.analyzeNumberLine('28 + 15');
    expect(pTen.answerAscii).toBe('43');
    expect(pTen.jumps.reduce((a, j) => a + j.delta100, 0)).toBe(1500);
    expect(pTen.jumps.some((j) => j.to100 === 4000)).toBe(true);

    // 2. Exact decimal arithmetic without float drift (0.85 + 0.45 = 1.3)
    const pDec = nl.analyzeNumberLine('0.85 + 0.45');
    expect(pDec.answerAscii).toBe('1.3');
    expect(pDec.isDecimal).toBe(true);
    expect(pDec.jumps.reduce((a, j) => a + j.delta100, 0)).toBe(45);
    expect(pDec.jumps.some((j) => j.to100 === 100)).toBe(true);

    // 3. Signed integers crossing zero (-5 + 8 = 3 -> +5 to 0, +3 to 3)
    const pInt = nl.analyzeNumberLine('-5 + 8');
    expect(pInt.answerAscii).toBe('3');
    expect(pInt.crossesZero).toBe(true);
    expect(pInt.jumps.length).toBe(2);
    expect(pInt.jumps[0].to100).toBe(0);
    expect(pInt.jumps[1].to100).toBe(300);

    // 4. Positive crossing into negatives (3 - 7 = -4 -> -3 to 0, -4 to -4)
    const pNeg = nl.analyzeNumberLine('3 - 7');
    expect(pNeg.answerAscii).toBe('-4');
    expect(pNeg.crossesZero).toBe(true);
    expect(pNeg.jumps[0].to100).toBe(0);
    expect(pNeg.jumps[1].to100).toBe(-400);

    const parsed = nl.parseNumberLineLines('28 + 15\n0.85 + 0.45\n-5 + 8\n-5 + 8\ninvalid');
    expect(parsed.length).toBe(3);

    // Pure-DOM SVG rendering with Zero benchmark and hidden vs revealed landing point
    const html = fs.readFileSync(path.join(ROOT, 'packets-number-line-teach.html'), 'utf8');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-number-line-teach.html#learners=BlueFox,RedPanda' });

    const svgJumpsHidden = nl.buildNumberLineSvg(dom.window.document, pInt, 'jumps', { revealAnswer: false });
    expect(svgJumpsHidden.tagName.toLowerCase()).toBe('svg');
    expect(svgJumpsHidden.querySelectorAll('path').length).toBe(2);
    expect(svgJumpsHidden.textContent).toContain('+5');
    expect(svgJumpsHidden.textContent).toContain('+3');
    expect(svgJumpsHidden.textContent).not.toContain('Landed at 3');

    const svgRev = nl.buildNumberLineSvg(dom.window.document, pInt, 'jumps', { revealAnswer: true });
    expect(svgRev.textContent).toContain('Landed at 3');

    // Full DI session + Undo (Z) + Small-Group + delayed return + 2-day firm-up
    const sess = nl.createNumberLineSession(parsed, { learners: ['BlueFox', 'RedPanda'] });
    expect(sess.phase()).toBe('predict');
    expect(sess.advancePhase()).toBe('jumps');
    expect(sess.jumpsShown()).toBe(true);
    expect(sess.advancePhase()).toBe('check');

    sess.markGroup({ BlueFox: true, RedPanda: false });
    expect(sess.phase()).toBe('fix');
    expect(sess.totalTurns()).toBe(4);
    expect(sess.undo()).toBe(true);
    expect(sess.phase()).toBe('check');
    expect(sess.totalTurns()).toBe(3);

    sess.markGroup({ BlueFox: true, RedPanda: false });
    sess.advancePhase();
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    expect(sess.current().isRecheck).toBe(true);
    sess.mark(true);
    expect(sess.done()).toBe(true);

    const sum = sess.summary();
    let store = nl.applyOutcomesToFirmUp(null, sum.outcomes, { day: '2026-12-13', moveOnDays: 2 });
    expect(nl.activeFirmUpEntries(store).map((e) => e.id)).toEqual(['28+15']);
    store = nl.applyOutcomesToFirmUp(store, [{ entry: parsed[0], firstTryCorrect: true }], { day: '2026-12-14' });
    expect(nl.activeFirmUpEntries(store).length).toBe(1);
    store = nl.applyOutcomesToFirmUp(store, [{ entry: parsed[0], firstTryCorrect: true }], { day: '2026-12-15' });
    expect(nl.activeFirmUpEntries(store).length).toBe(0);

    // CSV (manip_number_line) & zero-script printable worksheet
    const csv = nl.buildNumberLineResultCsv(sum, { title: 'Number Lines' });
    expect(csv).toContain('alloflow-packet-result/1');
    expect(csv).toContain(',manip_number_line,');
    expect(csv).toContain(',BlueFox,');
    expect(csv).toContain(',RedPanda,');

    const sheet = nl.buildNumberLineWorksheetHtml(parsed, { title: 'Open Number Line', learners: 'BlueFox, RedPanda' });
    expect(sheet).toContain("script-src 'none'");
    expect(sheet).not.toContain('<script');
    expect(sheet).toContain('Landmark Jumps');
    expect(sheet).toContain('28 + 15 = 43');

    // Google Form quiz lines (including signed-integer misconception distractors) parsed via packets_drive_deliver.js
    const drive = require(path.join(ROOT, 'packets_drive_deliver.js'));
    const formLines = nl.buildNumberLineFormLines(parsed);
    const items = drive.parseFormLines(formLines);
    expect(items.length).toBe(3);
    expect(items[2].correct).toBe('3');
    expect(items[2].options).toContain('-3');  // sign-flip misconception
    expect(items[2].options).toContain('-13'); // magnitude-sum misconception!
    expect(drive.parseFormDraftHash(nl.buildDriveFormHandoffHref('Number Line Quiz', formLines).split('#')[1]).items.length).toBe(3);

    // Mount checks #learners= pre-fill & CSS hardening
    nl.mount(dom.window.document, dom.window);
    expect(dom.window.document.getElementById('nl-learner').value).toBe('BlueFox, RedPanda');
    const css = fs.readFileSync(path.join(ROOT, 'packets-number-line-teach.css'), 'utf8');
    expect(css).toContain('prefers-color-scheme: dark');
    expect(css).toContain('forced-colors: active');
    expect(css).toContain(':focus-visible');
  });

  it('wires 11-studio Firm-Up Radar + live Quick-Launch Studio Hub in packets-lesson-block.html propagating #learners= and #words=', () => {
    const lb = require(path.join(ROOT, 'packets_lesson_block.js'));

    expect(lb.STUDIO_CATALOG.number_line.href).toBe('packets-number-line-teach.html');
    expect(lb.PRESETS.some((p) => p.id === 'number_line_20')).toBe(true);

    const fakeMap = new Map([[
      'alloflow-numline-teach-firmup/1',
      JSON.stringify({ kind: 'alloflow-numline-teach-firmup/1', items: { '-5+8': { raw: '-5 + 8', equation: '−5 + 8', active: true } } })
    ]]);
    const radar = lb.scanLocalFirmUpQueues({ getItem: (k) => fakeMap.get(k) || null });
    expect(radar.length).toBe(1);
    expect(radar[0].studio).toBe('number_line');

    // Mount Lesson Block Runner and type small-group learners + focus words -> verify all hub links live-update!
    const lbHtml = fs.readFileSync(path.join(ROOT, 'packets-lesson-block.html'), 'utf8');
    const dom = new JSDOM(lbHtml, { url: 'https://packets.test/packets-lesson-block.html' });
    lb.mount(dom.window.document, dom.window);

    const learnersInput = dom.window.document.getElementById('lb-learners');
    const wordsInput = dom.window.document.getElementById('lb-words');
    learnersInput.value = 'BlueFox, RedPanda';
    wordsInput.value = 'marsh, glide';
    learnersInput.dispatchEvent(new dom.window.Event('input'));
    wordsInput.dispatchEvent(new dom.window.Event('input'));

    const nlLink = dom.window.document.querySelector('a[data-lb-studio="number_line"]');
    const vocabLink = dom.window.document.querySelector('a[data-lb-studio="vocab"]');
    expect(nlLink.getAttribute('href')).toBe('packets-number-line-teach.html#learners=BlueFox%2CRedPanda');
    expect(vocabLink.getAttribute('href')).toBe('packets-vocab-teach.html#learners=BlueFox%2CRedPanda&words=marsh%2Cglide');

    // Confirm all quick-launch studio links exist in the hub
    expect(dom.window.document.querySelectorAll('#lb-studio-hub a[data-lb-studio]').length).toBeGreaterThanOrEqual(13);

    const pageJs = fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8');
    expect(pageJs).toContain('packets-number-line-teach.html');
  });
});
