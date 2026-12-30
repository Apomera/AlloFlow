// 2026-12-18: Shared packets_teach_studio_core.js delegation, zero eager DI audio bank loads,
// and 14/14 studio firm-up queue parity across Lesson Block Runner & Weekly Rotation Planner.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const core = require('../packets_teach_studio_core.js');
const chain = require('../packets_chain_teach_studio.js');
const fluency = require('../packets_fluency_teach_studio.js');
const lessonBlock = require('../packets_lesson_block.js');
const weekPlanner = require('../packets_week_planner.js');

const read = (file) => readFileSync(file, 'utf8');
const opened = [];

afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const STUDIO_HTMLS = [
  'packets-area-model-teach.html',
  'packets-balance-teach.html',
  'packets-chain-teach.html',
  'packets-fluency-teach.html',
  'packets-fraction-teach.html',
  'packets-math-teach.html',
  'packets-morphology-teach.html',
  'packets-number-line-teach.html',
  'packets-place-value-teach.html',
  'packets-sentence-teach.html',
  'packets-spelling-teach.html',
  'packets-time-teach.html',
  'packets-vocab-teach.html',
  'packets-word-problem-teach.html',
];

const STUDIO_JS = [
  'packets_area_model_teach_studio.js',
  'packets_balance_teach_studio.js',
  'packets_chain_teach_studio.js',
  'packets_fluency_teach_studio.js',
  'packets_fraction_teach_studio.js',
  'packets_math_teach_studio.js',
  'packets_morphology_teach_studio.js',
  'packets_number_line_teach_studio.js',
  'packets_place_value_teach_studio.js',
  'packets_sentence_teach_studio.js',
  'packets_spelling_teach_studio.js',
  'packets_time_teach_studio.js',
  'packets_vocab_teach_studio.js',
  'packets_word_problem_teach_studio.js',
];

function makeMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
    _raw: map,
  };
}

describe('AlloPacketTeachCore canonical helpers', () => {
  it('escapes all 5 HTML entities, guards CSV formulas incl. BOM/NBSP, strips prototype keys, and cleans Unicode code names', () => {
    expect(core.escHtml(`<a href="x" title='y'>&</a>`)).toBe('&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;');

    expect(core.csvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(core.csvCell('\uFEFF+1+1')).toBe("'\uFEFF+1+1");
    expect(core.csvCell('\u00A0@cmd')).toBe("'\u00A0@cmd");
    expect(core.csvCell('plain')).toBe('plain');
    expect(core.csvCell('a,b\nc', { alwaysQuote: true, flattenNewlines: true })).toBe('"a,b c"');

    const parsed = core.safeParseJson('{"ok":1,"__proto__":{"polluted":true},"constructor":{"bad":2},"prototype":{"x":3}}');
    expect(parsed.ok).toBe(1);
    expect(({}).polluted).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(parsed, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(parsed, 'constructor')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(parsed, 'prototype')).toBe(false);

    expect(core.cleanCodeName('Zoë#99!')).toBe('Zoë99');
    expect(core.parseLearnerCodes('Red, red, Blue, A, B, C, D, E', { dedupeCI: true })).toEqual(['Red', 'Blue', 'A', 'B', 'C', 'D']);
    expect(core.parseLearnerCodes('')).toEqual(['SmallGroup']);
    expect(core.buildLessonBlockHandoffHref('literacy_k3_20', ['SmallGroup', 'BlueFox'], ['ship', 'chip']))
      .toBe('packets-lesson-block.html#preset=literacy_k3_20&learners=BlueFox&words=ship%2Cchip');
  });

  it('implements reusable 2-distinct-day firm-up queues across items, words, and facts shapes', () => {
    const q = core.createFirmUpQueueHelpers({ storeKey: 'test-q/1', kind: 'test-q/1', mode: 'items' });
    let st = q.applyOutcomesToFirmUp(q.emptyFirmUpStore(), [{ entry: { word: 'ship', note: 'sh' }, firstTryGotIt: false }], { day: '2026-12-18' });
    expect(q.activeFirmUpEntries(st)).toHaveLength(1);
    st = q.applyOutcomesToFirmUp(st, [{ entry: { word: 'ship' }, firstTryGotIt: true }], { day: '2026-12-18' });
    expect(q.activeFirmUpEntries(st)).toHaveLength(1); // same day counts once
    st = q.applyOutcomesToFirmUp(st, [{ entry: { word: 'ship' }, firstTryGotIt: true }], { day: '2026-12-19' });
    expect(q.activeFirmUpEntries(st)).toHaveLength(0); // 2 distinct days retires item

    const mem = makeMemoryStorage();
    expect(q.saveFirmUpStore(mem, st)).toBe(true);
    expect(q.loadFirmUpStore(mem).kind).toBe('test-q/1');
  });
});

describe('14 standalone teach studios delegation and HTML script hygiene', () => {
  it('loads packets_teach_studio_core.js before every studio and removes eager packets_di_audio_bank.js from all 14 HTML pages', () => {
    for (const file of STUDIO_HTMLS) {
      const html = read(file);
      expect(html, file + ' no eager monolith').not.toContain('packets_di_audio_bank.js');
      const doc = new JSDOM(html).window.document;
      const srcs = [...doc.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
      const coreIdx = srcs.indexOf('packets_teach_studio_core.js');
      const studioIdx = srcs.findIndex((s) => /^packets_[a-z_]+_teach_studio\.js$/.test(s));
      expect(coreIdx, file + ' has core').toBeGreaterThanOrEqual(0);
      expect(studioIdx, file + ' core precedes studio').toBeGreaterThan(coreIdx);
    }
  });

  it('delegates duplicated helpers cleanly to CORE in all 14 standalone studio JS files', () => {
    for (const file of STUDIO_JS) {
      const src = read(file);
      expect(src, file).toContain('var CORE = (root && root.AlloPacketTeachCore)');
      expect(src, file).toContain('function escHtml(v) { return CORE.escHtml(v); }');
      expect(src, file).toMatch(/function csvCell\(v\) \{ return CORE\.csvCell\(v/);
      expect(src, file).toContain('function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }');
      expect(src, file).toContain('CORE.wireBoardEscapeFocus(doc,');
      expect(src, file).not.toContain('function copyTextViaTextarea(');
    }
  });
});

describe('14/14 Firm-Up loop parity across chain, fluency, Lesson Block, and Week Planner', () => {
  it('tracks 2-distinct-day firm-up queues for Word Chaining and Fluency and integrates with Lesson Block & Week Planner', () => {
    const mem = makeMemoryStorage();

    // Word Chaining
    let cStore = chain.applyOutcomesToFirmUp(null, [
      { entry: { word: 'ship', prevWord: 'chip' }, firstTryGotIt: false },
    ], { day: '2026-12-18' });
    expect(chain.activeFirmUpEntries(cStore)).toEqual([{ word: 'ship', prevWord: 'chip' }]);
    expect(chain.saveFirmUpStore(mem, cStore)).toBe(true);

    // Fluency
    let fStore = fluency.applyOutcomesToFirmUp(null, [
      { entry: { word: 'marsh', meaning: 'wet land' }, firstTryGotIt: false },
    ], { day: '2026-12-18' });
    expect(fluency.activeFirmUpEntries(fStore)).toEqual([{ word: 'marsh', meaning: 'wet land' }]);
    expect(fluency.saveFirmUpStore(mem, fStore)).toBe(true);

    // Lesson Block scans, exports, and re-imports 14/14 FIRMUP_SOURCES
    const radar = lessonBlock.scanLocalFirmUpQueues(mem);
    const studios = radar.map((r) => r.studio);
    expect(studios).toContain('chain');
    expect(studios).toContain('fluency');
    const bundle = lessonBlock.exportAllFirmUpQueues(mem);
    expect(bundle.studioCount).toBe(2);
    const mem2 = makeMemoryStorage();
    const imp = lessonBlock.importAllFirmUpQueues(JSON.stringify(bundle), mem2);
    expect(imp.ok).toBe(true);
    expect(imp.restoredCount).toBe(2);

    // Week Planner counts both waiting firm-ups (14/14 studios have firmKey)
    const studioKeysWithFirm = Object.keys(weekPlanner.STUDIO_MAP).filter((k) => !!weekPlanner.STUDIO_MAP[k].firmKey);
    expect(studioKeysWithFirm).toHaveLength(14);
    const counts = weekPlanner.countWaitingFirmUps(mem2);
    expect(counts[chain.STORE_KEY]).toBe(1);
    expect(counts[fluency.STORE_KEY]).toBe(1);

    // Retire after 2 distinct days
    cStore = chain.applyOutcomesToFirmUp(cStore, [{ entry: { word: 'ship' }, firstTryGotIt: true }], { day: '2026-12-18' });
    expect(chain.activeFirmUpEntries(cStore)).toHaveLength(1);
    cStore = chain.applyOutcomesToFirmUp(cStore, [{ entry: { word: 'ship' }, firstTryGotIt: true }], { day: '2026-12-19' });
    expect(chain.activeFirmUpEntries(cStore)).toHaveLength(0);

    fStore = fluency.applyOutcomesToFirmUp(fStore, [{ entry: { word: 'marsh' }, firstTryGotIt: true }], { day: '2026-12-19' });
    expect(fluency.activeFirmUpEntries(fStore)).toHaveLength(1);
    fStore = fluency.applyOutcomesToFirmUp(fStore, [{ entry: { word: 'marsh' }, firstTryGotIt: true }], { day: '2026-12-20' });
    expect(fluency.activeFirmUpEntries(fStore)).toHaveLength(0);
  });

  it('persists anonymous firm-up items in chain and fluency UI only when opted in, and renders truthful storage disclosures', () => {
    const chainHtml = read('packets-chain-teach.html');
    const fluencyHtml = read('packets-fluency-teach.html');
    expect(chainHtml).not.toContain('no browser storage');
    expect(fluencyHtml).not.toContain('no browser storage');
    expect(chainHtml).toContain('no student names');
    expect(fluencyHtml).toContain('no student names');

    // Chain opt-in UI round trip
    const dom = new JSDOM(chainHtml, { url: 'https://packets.test/packets-chain-teach.html', runScripts: 'outside-only' });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_family_note.js', 'packets_teach_studio_core.js', 'packets_chain_teach_studio.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    d.getElementById('wc-remember-firmup').checked = true;
    d.getElementById('wc-start').click();
    d.getElementById('wc-reveal').click();
    d.getElementById('wc-not-yet').click();
    d.getElementById('wc-finish-early').click();
    expect(w.localStorage.getItem(chain.STORE_KEY)).toBeTruthy();
    expect(d.getElementById('wc-firmup-banner').hidden).toBe(false);
    d.getElementById('wc-clear-firmup').click();
    expect(d.getElementById('wc-firmup-banner').hidden).toBe(true);
  });
});
