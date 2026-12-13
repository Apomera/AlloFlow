import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');

describe('Sprint 22 — Place Value Studio, All-Studios Firm-Up Backup & Google Form Quiz Export', () => {
  it('analyzes place-value regrouping (carry, borrow, across-zero), renders pure-DOM Base-10 SVG, runs DI + undo + CSV + printable mat', () => {
    const pv = require(path.join(ROOT, 'packets_place_value_teach_studio.js'));

    // Addition carry
    const pAdd = pv.analyzePlaceValueProblem(27, '+', 15);
    expect(pAdd.answer).toBe(42);
    expect(pAdd.needsOnesRegroup).toBe(true);
    expect(pAdd.needsTensRegroup).toBe(false);
    expect(pAdd.expandedA).toBe('20 + 7');
    expect(pAdd.expandedB).toBe('10 + 5');

    // Subtraction borrow across zero (304 - 127 = 177)
    const pZero = pv.analyzePlaceValueProblem(304, '-', 127);
    expect(pZero.answer).toBe(177);
    expect(pZero.acrossZero).toBe(true);
    expect(pZero.needsOnesRegroup).toBe(true);
    expect(pZero.needsTensRegroup).toBe(true);
    expect(pZero.work).toEqual({ h: 2, t: 9, o: 14 });
    expect(pZero.regroupTag).toBe('Regroup across zero');

    // Rejects invalid bounds (sum > 999 or negative subtraction)
    expect(pv.analyzePlaceValueProblem(600, '+', 500)).toBeNull();
    expect(pv.analyzePlaceValueProblem(12, '-', 20)).toBeNull();

    const parsed = pv.parsePlaceValueLines('27 + 15\n42 - 17\n304 - 127\n27 + 15\nnot valid');
    expect(parsed.length).toBe(3);

    // Pure-DOM SVG Base-10 Chart (setup + trade stages, hidden vs revealed answer)
    const html = fs.readFileSync(path.join(ROOT, 'packets-place-value-teach.html'), 'utf8');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-place-value-teach.html#learners=BlueFox,RedPanda' });
    const svgSetup = pv.buildPlaceValueChartSvg(dom.window.document, pZero, 'setup', { revealAnswer: false });
    expect(svgSetup.tagName.toLowerCase()).toBe('svg');
    expect(svgSetup.querySelectorAll('rect').length).toBeGreaterThan(10);
    expect(svgSetup.textContent).toContain('Hundreds (100)');
    expect(svgSetup.textContent).not.toContain('= 177');

    const svgTradeHidden = pv.buildPlaceValueChartSvg(dom.window.document, pZero, 'trade', { revealAnswer: false });
    expect(svgTradeHidden.textContent).toContain('Regroup across zero');
    expect(svgTradeHidden.textContent).not.toContain('= 177');

    const svgTradeRev = pv.buildPlaceValueChartSvg(dom.window.document, pZero, 'trade', { revealAnswer: true });
    expect(svgTradeRev.textContent).toContain('304 − 127 = 177');

    // Full DI session + toggleTrade + delayed return + Undo (Z) + Small-Group scoring
    const sess = pv.createPlaceValueSession(parsed, { learners: ['BlueFox', 'RedPanda'] });
    expect(sess.phase()).toBe('expand');
    expect(sess.advancePhase()).toBe('model');
    expect(sess.tradeShown()).toBe(false);
    expect(sess.toggleTrade()).toBe(true);
    expect(sess.advancePhase()).toBe('check');

    // Mark group with RedPanda Not yet -> schedules delayed return + fix
    sess.markGroup({ BlueFox: true, RedPanda: false });
    expect(sess.phase()).toBe('fix');
    expect(sess.canUndo()).toBe(true);
    expect(sess.totalTurns()).toBe(4); // 3 original + 1 delayed recheck

    // Undo restores clean state before mark
    expect(sess.undo()).toBe(true);
    expect(sess.phase()).toBe('check');
    expect(sess.totalTurns()).toBe(3);

    // Re-mark Not yet -> finish all turns
    sess.markGroup({ BlueFox: true, RedPanda: false });
    sess.advancePhase(); // moves to 42 - 17
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    expect(sess.current().isRecheck).toBe(true);
    sess.mark(true);
    expect(sess.done()).toBe(true);

    const sum = sess.summary();
    expect(sum.firstTryRight.length).toBe(2);
    expect(sum.recheckRight.length).toBe(1);
    expect(sum.needFirmUp.length).toBe(1);

    // 2-day firm-up graduation
    let store = pv.applyOutcomesToFirmUp(null, sum.outcomes, { day: '2026-12-13', moveOnDays: 2 });
    expect(pv.activeFirmUpEntries(store).map((e) => e.id)).toEqual(['27+15']);
    store = pv.applyOutcomesToFirmUp(store, [{ entry: pAdd, firstTryCorrect: true }], { day: '2026-12-14' });
    expect(pv.activeFirmUpEntries(store).length).toBe(1);
    store = pv.applyOutcomesToFirmUp(store, [{ entry: pAdd, firstTryCorrect: true }], { day: '2026-12-15' });
    expect(pv.activeFirmUpEntries(store).length).toBe(0);

    // Standard CSV (manip_base_ten) + printable zero-script Base-10 mat
    const csv = pv.buildPlaceValueResultCsv(sum, { title: 'Regrouping Check' });
    expect(csv).toContain('alloflow-packet-result/1');
    expect(csv).toContain(',manip_base_ten,');
    expect(csv).toContain(',BlueFox,');
    expect(csv).toContain(',RedPanda,');

    const sheet = pv.buildPlaceValueWorksheetHtml(parsed, { title: 'Base-10 Mat', learners: 'BlueFox, RedPanda' });
    expect(sheet).toContain("script-src 'none'");
    expect(sheet).not.toContain('<script');
    expect(sheet).toContain('Teacher Key');
    expect(sheet).toContain('304 − 127 = 177');

    // Mount checks #learners= pre-fill & CSS accessibility rules
    pv.mount(dom.window.document, dom.window);
    expect(dom.window.document.getElementById('pv-learner').value).toBe('BlueFox, RedPanda');

    const css = fs.readFileSync(path.join(ROOT, 'packets-place-value-teach.css'), 'utf8');
    expect(css).toContain('prefers-color-scheme: dark');
    expect(css).toContain('forced-colors: active');
    expect(css).toContain(':focus-visible');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("style-src 'self'");
  });

  it('exports & imports unified All-Studios Firm-Up backups across all 7 studios with strict key whitelisting', () => {
    const lb = require(path.join(ROOT, 'packets_lesson_block.js'));

    // Verify place_value is wired into Lesson Block catalog and presets
    expect(lb.STUDIO_CATALOG.place_value.href).toBe('packets-place-value-teach.html');
    expect(lb.PRESETS.some((p) => p.id === 'place_value_regroup_20')).toBe(true);

    const makeStorage = () => {
      const m = new Map();
      return {
        getItem: (k) => (m.has(k) ? m.get(k) : null),
        setItem: (k, v) => m.set(k, String(v)),
        keys: () => Array.from(m.keys())
      };
    };

    const srcStorage = makeStorage();
    srcStorage.setItem('alloflow-placeval-teach-firmup/1', JSON.stringify({
      kind: 'alloflow-placeval-teach-firmup/1',
      items: { '42-17': { a: 42, op: 'sub', b: 17, equation: '42 − 17', active: true } }
    }));
    srcStorage.setItem('alloflow-spelling-teach-firmup/1', JSON.stringify({
      kind: 'alloflow-spelling-teach-firmup/1',
      items: { bright: { word: 'bright', active: true } }
    }));
    srcStorage.setItem('unrelated-secret-key', JSON.stringify({ secret: 'must-not-export' }));

    // Radar detects Place Value + Spelling queues
    const radar = lb.scanLocalFirmUpQueues(srcStorage);
    expect(radar.map((r) => r.studio)).toEqual(['spelling', 'place_value']);
    expect(radar[1].preview).toEqual(['42 − 17']);

    // Export bundle includes ONLY whitelisted studio keys
    const bundle = lb.exportAllFirmUpQueues(srcStorage, { now: new Date('2026-12-13T12:00:00Z') });
    expect(bundle.kind).toBe('alloflow-firmup-bundle/1');
    expect(bundle.studioCount).toBe(2);
    expect(Object.keys(bundle.studios)).toEqual([
      'alloflow-spelling-teach-firmup/1',
      'alloflow-placeval-teach-firmup/1'
    ]);
    expect(bundle.studios['unrelated-secret-key']).toBeUndefined();

    // Import onto a fresh device with an injected malicious/unknown key + __proto__ attempt
    const poisoned = JSON.stringify({
      kind: 'alloflow-firmup-bundle/1',
      version: 1,
      studios: {
        'alloflow-placeval-teach-firmup/1': bundle.studios['alloflow-placeval-teach-firmup/1'],
        'alloflow-spelling-teach-firmup/1': bundle.studios['alloflow-spelling-teach-firmup/1'],
        'malicious-key': { items: { x: { active: true } } },
        'alloflow-math-teach-firmup/1': { wrongShape: true }
      }
    });

    const dstStorage = makeStorage();
    const res = lb.importAllFirmUpQueues(poisoned, dstStorage);
    expect(res.ok).toBe(true);
    expect(res.restoredCount).toBe(2);
    expect(res.ignoredCount).toBe(2);
    expect(dstStorage.keys().sort()).toEqual([
      'alloflow-placeval-teach-firmup/1',
      'alloflow-spelling-teach-firmup/1'
    ]);

    // Reject invalid bundle files cleanly
    expect(lb.importAllFirmUpQueues('{"kind":"wrong"}', dstStorage).ok).toBe(false);
    expect(lb.importAllFirmUpQueues('not json', dstStorage).ok).toBe(false);

    // Mount Lesson Block on destination device and confirm radar illuminates immediately
    const lbHtml = fs.readFileSync(path.join(ROOT, 'packets-lesson-block.html'), 'utf8');
    const dom = new JSDOM(lbHtml, { url: 'https://packets.test/packets-lesson-block.html' });
    Object.defineProperty(dom.window, 'localStorage', { value: dstStorage });
    lb.mount(dom.window.document, dom.window);
    expect(dom.window.document.getElementById('lb-firmup-radar').hidden).toBe(false);
    expect(dom.window.document.getElementById('lb-radar-list').textContent).toContain('Place Value & Regrouping Studio');
    expect(dom.window.document.getElementById('lb-export-firmup-bundle')).toBeTruthy();
    expect(dom.window.document.getElementById('lb-import-firmup-bundle')).toBeTruthy();
  });

  it('generates pipe-formatted Google Form quiz lines from Place Value, Fraction & Word-Problem studios parsed cleanly by packets_drive_deliver.js', () => {
    const pv = require(path.join(ROOT, 'packets_place_value_teach_studio.js'));
    const fr = require(path.join(ROOT, 'packets_fraction_teach_studio.js'));
    const wp = require(path.join(ROOT, 'packets_word_problem_teach_studio.js'));
    const drive = require(path.join(ROOT, 'packets_drive_deliver.js'));

    // 1. Place Value Form Lines (includes forgot-to-carry / borrow diagnostic distractors)
    const pvProbs = pv.parsePlaceValueLines('27 + 15\n42 - 17\n304 - 127');
    const pvLines = pv.buildPlaceValueFormLines(pvProbs);
    const pvItems = drive.parseFormLines(pvLines);
    expect(pvItems.length).toBe(3);
    expect(pvItems[0].type).toBe('mc');
    expect(pvItems[0].correct).toBe('42');
    expect(pvItems[0].options).toContain('32'); // forgot to carry ten!
    expect(pvItems[0].options.length).toBe(4);
    expect(pvItems[1].correct).toBe('25');
    expect(pvItems[1].options).toContain('35'); // forgot to subtract borrowed ten!
    expect(pvItems[2].correct).toBe('177');

    // 2. Fraction Comparison Form Lines
    const frPairs = fr.parseFractionLines('1/4 vs 1/8\n2/3 vs 4/6\n3/8 vs 1/2');
    const frLines = fr.buildFractionFormLines(frPairs);
    const frItems = drive.parseFormLines(frLines);
    expect(frItems.length).toBe(3);
    expect(frItems[0].type).toBe('mc');
    expect(frItems[0].correct).toBe('1/4 > 1/8');
    expect(frItems[1].correct).toBe('2/3 = 4/6');
    expect(frItems[2].correct).toBe('3/8 < 1/2');
    expect(frItems[0].options.length).toBe(3);

    // 3. Word-Problem Schema Form Lines (numeric with opposite-op distractor + non-numeric schema fallback)
    const wpEntries = wp.PRESETS[0].entries.slice(0, 3).concat([
      { schema: 'compare', story: 'Compare two towers without a numeric answer key.', a: 'A', b: 'B', unknown: 'Diff', equation: '', answer: '' }
    ]);
    const wpLines = wp.buildSchemaFormLines(wpEntries);
    const wpItems = drive.parseFormLines(wpLines);
    expect(wpItems.length).toBe(4);
    expect(wpItems[0].type).toBe('mc');
    expect(wpItems[0].correct).toBe('14 apples');
    expect(wpItems[0].options).toContain('2 apples'); // 8 - 6 opposite-operation distractor!
    expect(wpItems[1].correct).toBe('8 birds');
    expect(wpItems[1].options).toContain('22 birds'); // 15 + 7 opposite-operation distractor!
    expect(wpItems[3].correct).toContain('Compare');
    expect(wpItems[3].options.length).toBe(4);

    // Verify all 3 studios have the Google Form export buttons in HTML + nav link in packets-page.js
    const frHtml = fs.readFileSync(path.join(ROOT, 'packets-fraction-teach.html'), 'utf8');
    const wpHtml = fs.readFileSync(path.join(ROOT, 'packets-word-problem-teach.html'), 'utf8');
    const pvHtml = fs.readFileSync(path.join(ROOT, 'packets-place-value-teach.html'), 'utf8');
    const pageJs = fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8');
    expect(frHtml).toContain('id="fr-copy-form-lines"');
    expect(wpHtml).toContain('id="wp-copy-form-lines"');
    expect(pvHtml).toContain('id="pv-copy-form-lines"');
    expect(pageJs).toContain('packets-place-value-teach.html');
  });
});
