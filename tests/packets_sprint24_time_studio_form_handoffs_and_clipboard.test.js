import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');

describe('Sprint 24 — Analog Clock & Elapsed Time Studio, Spelling/Sentence Drive Form Handoffs & 9-Studio Firm-Up Clipboard', () => {
  it('analyzes telling-time near-hour traps & elapsed-time Mountains/Hills/Rocks jumps, renders pure-DOM SVG, runs DI + Undo + manip_clock CSV + worksheet', () => {
    const tm = require(path.join(ROOT, 'packets_time_teach_studio.js'));

    // 1. Telling Time near-hour trap (2:50)
    const pTell = tm.analyzeTimeLine('2:50');
    expect(pTell.mode).toBe('tell');
    expect(pTell.nearNextHour).toBe(true);
    expect(pTell.answerText).toBe('2:50');

    // 2. Find End Time crossing :00 (2:40 + 1h 35m = 4:15)
    const pAdd = tm.analyzeTimeLine('2:40 + 1h 35m');
    expect(pAdd.mode).toBe('add');
    expect(pAdd.elapsedMin).toBe(95);
    expect(pAdd.answerText).toBe('4:15');
    expect(pAdd.jumps.reduce((a, j) => a + j.delta, 0)).toBe(95);
    expect(pAdd.jumps[0].kind).toBe('mountain');
    expect(pAdd.jumps.some((j) => j.toHour)).toBe(true);
    expect(tm.formatClock(pAdd.jumps[pAdd.jumps.length - 1].to)).toBe('4:15');

    // 3. Find Elapsed Duration crossing 12:00 (11:40 -> 1:15 = 1 hr 35 min)
    const pDiff = tm.analyzeTimeLine('11:40 -> 1:15');
    expect(pDiff.mode).toBe('diff');
    expect(pDiff.elapsedMin).toBe(95);
    expect(pDiff.answerText).toBe('1 hr 35 min');
    expect(pDiff.jumps.reduce((a, j) => a + j.delta, 0)).toBe(95);

    const parsed = tm.parseTimeLines('2:50\n10:45 + 25m\n8:20 -> 9:05\n2:50\ninvalid');
    expect(parsed.length).toBe(3);

    // Pure-DOM SVG rendering for both Telling Time (hour-zone wedge + :05 ring) and Elapsed Time (jumps hidden vs revealed)
    const html = fs.readFileSync(path.join(ROOT, 'packets-time-teach.html'), 'utf8');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-time-teach.html#learners=BlueFox,RedPanda' });

    const svgTellScaf = tm.buildClockElapsedSvg(dom.window.document, pTell, 'scaffold', { revealAnswer: false });
    expect(svgTellScaf.tagName.toLowerCase()).toBe('svg');
    expect(svgTellScaf.querySelectorAll('path').length).toBe(1); // shaded hour-zone wedge
    expect(svgTellScaf.textContent).toContain(':55');
    expect(svgTellScaf.textContent).not.toContain('2:50');

    const svgAddHidden = tm.buildClockElapsedSvg(dom.window.document, pAdd, 'scaffold', { revealAnswer: false });
    expect(svgAddHidden.textContent).toContain('+1 hr');
    expect(svgAddHidden.textContent).toContain('?:??');
    expect(svgAddHidden.textContent).not.toContain('4:15');

    const svgAddRev = tm.buildClockElapsedSvg(dom.window.document, pAdd, 'scaffold', { revealAnswer: true });
    expect(svgAddRev.textContent).toContain('4:15');

    // Full DI session + Undo (Z) + Small-Group + delayed return + 2-day firm-up
    const sess = tm.createTimeSession(parsed, { learners: ['BlueFox', 'RedPanda'] });
    expect(sess.phase()).toBe('inspect');
    expect(sess.advancePhase()).toBe('model');
    expect(sess.scaffoldShown()).toBe(true);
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
    let store = tm.applyOutcomesToFirmUp(null, sum.outcomes, { day: '2026-12-13', moveOnDays: 2 });
    expect(tm.activeFirmUpEntries(store).map((e) => e.raw)).toEqual(['2:50']);
    store = tm.applyOutcomesToFirmUp(store, [{ entry: pTell, firstTryCorrect: true }], { day: '2026-12-14' });
    expect(tm.activeFirmUpEntries(store).length).toBe(1);
    store = tm.applyOutcomesToFirmUp(store, [{ entry: pTell, firstTryCorrect: true }], { day: '2026-12-15' });
    expect(tm.activeFirmUpEntries(store).length).toBe(0);

    // CSV (manip_clock) & zero-script printable worksheet
    const csv = tm.buildTimeResultCsv(sum, { title: 'Clock Lesson' });
    expect(csv).toContain('alloflow-packet-result/1');
    expect(csv).toContain(',manip_clock,');
    expect(csv).toContain(',BlueFox,');
    expect(csv).toContain(',RedPanda,');

    const sheet = tm.buildTimeWorksheetHtml(parsed, { title: 'Clock Sheet', learners: 'BlueFox, RedPanda' });
    expect(sheet).toContain("script-src 'none'");
    expect(sheet).not.toContain('<script');
    expect(sheet).toContain('Teacher Key');
    expect(sheet).toContain('11:10');

    // Mount checks #learners= pre-fill & CSS accessibility hardening
    tm.mount(dom.window.document, dom.window);
    expect(dom.window.document.getElementById('tm-learner').value).toBe('BlueFox, RedPanda');
    const css = fs.readFileSync(path.join(ROOT, 'packets-time-teach.css'), 'utf8');
    expect(css).toContain('prefers-color-scheme: dark');
    expect(css).toContain('forced-colors: active');
    expect(css).toContain(':focus-visible');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("style-src 'self'");
  });

  it('generates Google Form Builder handoffs from Clock, Spelling & Sentence studios parsed cleanly by packets_drive_deliver.js', () => {
    const tm = require(path.join(ROOT, 'packets_time_teach_studio.js'));
    const st = require(path.join(ROOT, 'packets_spelling_teach_studio.js'));
    const se = require(path.join(ROOT, 'packets_sentence_teach_studio.js'));
    const drive = require(path.join(ROOT, 'packets_drive_deliver.js'));

    // 1. Time Studio Form Lines (near-hour +1h trap & base-100 subtraction bug)
    const tmLines = tm.buildTimeFormLines(tm.parseTimeLines('2:50\n10:45 + 25m\n8:20 -> 9:05'));
    const tmItems = drive.parseFormLines(tmLines);
    expect(tmItems.length).toBe(3);
    expect(tmItems[0].correct).toBe('2:50');
    expect(tmItems[0].options).toContain('3:50'); // near-hour +1h trap!
    expect(tmItems[1].correct).toBe('11:10');
    expect(tmItems[1].options).toContain('10:10'); // forgot hour rollover!
    expect(tmItems[2].correct).toBe('45 min');
    expect(tmItems[2].options).toContain('1 hr 25 min'); // 905 - 820 = 85m base-100 error!
    const tmHref = tm.buildDriveFormHandoffHref('Clock Check', tmLines);
    expect(drive.parseFormDraftHash(tmHref.slice(indexOfOrThrow(tmHref, '#'))).items.length).toBe(3);

    // 2. Spelling Studio Form Lines (masked context sentence + orthographic distractors)
    const spLines = st.buildSpellingFormLines([
      { word: 'train', sentence: 'We rode the train across the bridge.' },
      { word: 'glide', sentence: 'Hawks glide high over the valley.' }
    ]);
    const spItems = drive.parseFormLines(spLines);
    expect(spItems.length).toBe(2);
    expect(spItems[0].type).toBe('mc');
    expect(spItems[0].prompt).toContain('_____');
    expect(spItems[0].prompt).not.toContain('train');
    expect(spItems[0].correct).toBe('train');
    expect(spItems[0].options.length).toBe(4);
    expect(spItems[1].correct).toBe('glide');
    expect(spItems[1].options).toContain('glid'); // silent-e drop distractor!
    expect(st.buildDriveFormHandoffHref('Spelling Check', spLines)).toContain('packets-drive.html#form-title=');

    // 3. Sentence Building Studio Form Lines (short-answer prompts preserving cues)
    const seLines = se.buildSentenceFormLines([
      { mode: 'bbs', stem: 'The frog hid under the leaf', cues: ['because', 'but', 'so'], model: 'The frog hid under the leaf because a hawk flew overhead.' }
    ]);
    const seItems = drive.parseFormLines(seLines);
    expect(seItems.length).toBe(1);
    expect(seItems[0].type).toBe('short');
    expect(seItems[0].prompt).toContain('because / but / so');
    expect(se.buildDriveFormHandoffHref('Sentence Exit Ticket', seLines)).toContain('packets-drive.html#form-title=');
  });

  it('wires 9-studio Firm-Up Radar (including Clock & Time) and builds zero-script Printable Firm-Up Clipboard Sheet in Lesson Block Runner', () => {
    const lb = require(path.join(ROOT, 'packets_lesson_block.js'));

    expect(lb.STUDIO_CATALOG.time.href).toBe('packets-time-teach.html');
    expect(lb.PRESETS.some((p) => p.id === 'time_elapsed_20')).toBe(true);

    const fakeMap = new Map([
      ['alloflow-time-teach-firmup/1', JSON.stringify({ kind: 'alloflow-time-teach-firmup/1', items: { 'tell|2:50': { raw: '2:50', equation: '2:50', active: true } } })],
      ['alloflow-areamodel-teach-firmup/1', JSON.stringify({ kind: 'alloflow-areamodel-teach-firmup/1', items: { '24x18': { a: 24, b: 18, equation: '24 × 18', active: true } } })]
    ]);
    const radar = lb.scanLocalFirmUpQueues({ getItem: (k) => fakeMap.get(k) || null });
    expect(radar.map((r) => r.studio)).toEqual(['area_model', 'time']);

    const clipboard = lb.buildFirmUpClipboardHtml(radar, { learners: 'BlueFox, <RedPanda>', now: new Date('2026-12-13T12:00:00Z') });
    expect(clipboard).toContain("script-src 'none'");
    expect(clipboard).not.toContain('<script');
    expect(clipboard).toContain('Analog Clock &amp; Elapsed Time Studio');
    expect(clipboard).toContain('2:50');
    expect(clipboard).toContain('Day 1');
    expect(clipboard).toContain('Day 2');
    expect(clipboard).not.toContain('<RedPanda>');

    const lbHtml = fs.readFileSync(path.join(ROOT, 'packets-lesson-block.html'), 'utf8');
    const pageJs = fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8');
    expect(lbHtml).toContain('id="lb-print-firmup-sheet"');
    expect(pageJs).toContain('packets-time-teach.html');
  });
});
