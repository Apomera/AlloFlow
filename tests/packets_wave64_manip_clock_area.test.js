// Wave 64 Tests: Track 3 Expansion Part B — Math Manipulatives
// Interactive SVG Analog/Digital Clock & Elapsed Time (manip_clock)
// and Area Model / Multiplication Array Builder (manip_area_model):
// Practice + Check modes, AM/PM rollover, keyboard support, Practice hints/worked examples,
// Check answer stripping & grading, verifyPacket closed verdict, monochrome HTML + .docx + Classroom Bundle .zip,
// reopen round-trip, zero inline styles, zero raw URLs, and loading MB accuracy.
import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const M = require(path.join(ROOT, 'packet_manipulative_builder.js'));
const V = require(path.join(ROOT, 'packets_verify_core.js'));
const Q = require(path.join(ROOT, 'packets_qr_crypto.js'));
const SB = require(path.join(ROOT, 'packets_station_bilingual.js'));
const ZIP = require(path.join(ROOT, 'packets_zip.js'));
const DOCX = require(path.join(ROOT, 'packets_docx.js'));
require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const TH = globalThis.AlloWordSoundsTakeHome;

const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().window.close(); } catch (_) {}
  }
});

function openPacket(html) {
  let clock = 2000;
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    url: 'https://alloflow.local/manip-wave64.html',
    beforeParse(w) {
      Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
      Object.defineProperty(w, 'performance', { configurable: true, value: { now: () => clock } });
      w.Audio = class { play() { return Promise.resolve(); } pause() {} };
      w.HTMLElement.prototype.scrollIntoView = function () {};
    },
  });
  opened.push(dom);
  const d = dom.window.document;
  const q = (sel) => d.querySelector(sel);
  const qa = (sel) => [...d.querySelectorAll(sel)];
  const seen = (node) => !!node && !node.hidden && !node.closest('[hidden]');
  const button = (text) => qa('#app button').filter(seen).find((b) => b.textContent.trim() === text);
  return {
    dom, w: dom.window, d, q, qa, seen, button,
    tick: (ms) => { clock += ms; },
  };
}

async function expectClosedVerified(html) {
  const report = await V.verifyPacket(html);
  expect(report.ok).toBe(true);
  expect(report.result).toBe('closed');
  expect(report.counts.look).toBe(0);
  expect(report.counts.notExpected).toBe(0);
  expect(html).toContain("connect-src 'none'");
  expect(html.split('http').length - 1).toBe(html.split('http-equiv').length - 1);
  return report;
}

function assertStrictMonochromeHtml(html, label) {
  expect(html, label + ' no raw http(s) URLs').not.toMatch(/https?:\/\//i);
  expect(html, label + ' no protocol-relative URLs').not.toMatch(/\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
  expect(html, label + ' strict script-src none').toContain("script-src 'none'");
  const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/i);
  expect(styleMatch, label + ' has style block').toBeTruthy();
  const css = styleMatch[1];
  expect(css, label + ' no rgb/hsl colors').not.toMatch(/\b(?:rgb|rgba|hsl|hsla)\s*\(/i);
  const hexes = (css.match(/#[0-9a-f]{3,8}\b/gi) || []).map((c) => c.toLowerCase());
  expect(hexes.length, label + ' has monochrome hexes').toBeGreaterThan(0);
  for (const hex of hexes) {
    expect(['#000000', '#ffffff', '#808080'], `${label} disallowed color ${hex}`).toContain(hex);
  }
}

function parseZipToMap(bytes) {
  const entries = ZIP.readZip(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  const map = Object.create(null);
  for (const e of entries) {
    expect(e.crcOk, 'CRC ok for ' + e.name).toBe(true);
    map[e.name] = e.bytes;
  }
  return map;
}

function readDocxXml(bytes) {
  const files = parseZipToMap(bytes);
  const dec = new TextDecoder('utf-8');
  return {
    files,
    docXml: dec.decode(files['word/document.xml']),
    stylesXml: dec.decode(files['word/styles.xml']),
  };
}

function mountManipMaker() {
  const html = read('packets-manipulatives.html');
  const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/packets-manipulatives.html',
  });
  opened.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  const NodeBlob = globalThis.Blob;
  w.Blob = function MockBlob(parts, opts) {
    const normalized = Array.isArray(parts)
      ? parts.map((p) => (ArrayBuffer.isView(p) ? Buffer.from(p.buffer, p.byteOffset, p.byteLength) : p))
      : [];
    return new NodeBlob(normalized, opts);
  };
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  if (!w.crypto || !w.crypto.subtle) Object.defineProperty(w, 'crypto', { value: webcrypto });

  const downloads = [];
  const blobsByUrl = new Map();
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    const u = `blob:https://packets.test/w64-${++seq}`;
    blobsByUrl.set(u, blob);
    return u;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    if (this.download) {
      downloads.push({ name: this.download, href: this.href, blob: blobsByUrl.get(this.href) || null });
    }
  };

  // Provide DOCX helper for synchronous/lazy bundle & docx builds
  w.AlloPacketDocx = DOCX;

  for (const src of headScripts) {
    w.eval(read(src));
  }
  if (d.readyState === 'loading') {
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  }

  return { dom, w, d, $: (id) => d.getElementById(id), downloads };
}

// =============================================================================
// 1. Interactive Clock & Elapsed Time (manip_clock)
// =============================================================================
describe('Wave 64 — Interactive Clock & Elapsed Time (manip_clock)', () => {
  it('renders pure SVG clock face with moving hands, 8 elapsed hop buttons, keyboard arrows, digital toggle, AM/PM rollover, and Practice hints/worked examples', async () => {
    expect(M.ACTIVITIES).toContain('manip_clock');
    const setStarter = M.findStarter('clk_tell_time_g2');
    const elapsedStarter = M.findStarter('clk_elapsed_time_g3');
    expect(setStarter.items.length).toBeGreaterThanOrEqual(4);
    expect(elapsedStarter.items.length).toBeGreaterThanOrEqual(4);

    const made = M.buildManipulativePacket({
      loader: TH,
      activity: 'manip_clock',
      items: [
        setStarter.items[0],      // Show 3:45 (start 12:00)
        elapsedStarter.items[1],  // Start at 11:30 AM. Add 45 minutes -> 12:15 PM (AM/PM rollover!)
        { id: 'el-mid', task: 'elapsed', word: '12:15 AM - 30m', prompt: 'Start at 12:15 AM. Subtract 30 minutes.', startMin: 15, targetMin: 1425, useAmPm: true, target: '11:45 PM', hint: 'Cross midnight backward into PM.' },
      ],
    });
    await expectClosedVerified(made.html);

    const t = openPacket(made.html);
    t.d.getElementById('learner-name').value = 'Maya';
    t.button('Start').click();

    // Pure SVG analog dial with 60 radial marks, 12 numerals, and hour/minute hands
    const svg = t.q('[data-clk-svg]');
    expect(svg).toBeTruthy();
    expect(svg.tagName.toLowerCase()).toBe('svg');
    expect(t.qa('[data-clk-mark]')).toHaveLength(60);
    expect(t.qa('.clk-num')).toHaveLength(12);
    expect(t.q('[data-clk-hand="hour"]')).toBeTruthy();
    expect(t.q('[data-clk-hand="minute"]')).toBeTruthy();

    // All 8 accessible hop buttons present
    for (const delta of [-60, -15, -5, -1, 1, 5, 15, 60]) {
      expect(t.q(`[data-clk-hop="${delta}"]`), `hop ${delta}`).toBeTruthy();
    }
    expect(M.EXTRA_CSS).toContain('.clk-hops button{min-width:48px;min-height:44px;');

    // 2026-11-29: the readout is not a live region. Every change is sent to ctx.announce (the page's one polite
    // status line), so a live readout was said twice (tests/packets_round2_player_a11y_2026_11_29.test.js).
    expect(t.q('[data-clk-readout]').hasAttribute('aria-live')).toBe(false);

    // 2026-12-25: Digital readout starts hidden in default "after" Practice mode and toggles cleanly on demand
    const dig = t.q('[data-clk-digital]');
    expect(dig.hidden).toBe(true);
    t.q('[data-clk-toggle-digital]').click();
    expect(dig.hidden).toBe(false);
    expect(dig.textContent).toBe('12:00 PM');
    t.q('[data-clk-toggle-digital]').click();
    expect(dig.hidden).toBe(true);
    t.q('[data-clk-toggle-digital]').click();
    expect(dig.hidden).toBe(false);

    // Practice hint & worked example toggles
    t.q('[data-mn-hint-btn]').click();
    expect(t.q('[data-mn-hint]').hidden).toBe(false);
    t.q('[data-clk-example-btn]').click();
    expect(t.q('[data-clk-example]').hidden).toBe(false);
    // 2026-12-12: worked examples are strictly parallel and never spoil the active target (3:45).
    expect(t.q('[data-clk-example]').textContent).toContain('Parallel example');
    expect(t.q('[data-clk-example]').textContent).not.toContain('3:45');

    // Item 1: Show 3:45 via +60m x3, +15m x2, +5m x2, ArrowUp (+5m) -> 3:45!
    const stage = t.q('[data-clk-stage]');
    for (let i = 0; i < 3; i++) t.q('[data-clk-hop="60"]').click();
    t.q('[data-clk-hop="15"]').click();
    t.q('[data-clk-hop="15"]').click();
    t.q('[data-clk-hop="5"]').click();
    t.q('[data-clk-hop="5"]').click();
    stage.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(dig.textContent).toBe('3:45 PM');
    // Minute hand at 45m = 270 deg; hour hand at 3:45 = (3 + 0.75)*30 = 112.5 deg
    expect(Number(t.q('[data-clk-hand="minute"]').getAttribute('data-angle'))).toBeCloseTo(270, 1);
    expect(Number(t.q('[data-clk-hand="hour"]').getAttribute('data-angle'))).toBeCloseTo(112.5, 1);

    // Test ArrowRight (+1m -> 3:46) and Undo hop (back to 3:45)
    stage.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(dig.textContent).toBe('3:46 PM');
    t.q('[data-clk-undo]').click();
    expect(dig.textContent).toBe('3:45 PM');

    t.q('[data-mn-submit]').click();
    expect(t.q('[data-feedback]').textContent).toContain('Right');
    t.button('Next').click();

    // Item 2: Start at 11:30 AM. Add 45 minutes -> 12:15 PM (AM -> PM rollover!)
    expect(t.q('[data-clk-digital]').hidden).toBe(true);
    for (let i = 0; i < 3; i++) t.q('[data-clk-hop="15"]').click();
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-clk-digital]').hidden).toBe(false);
    expect(t.q('[data-clk-digital]').textContent).toBe('12:15 PM');
    expect(t.q('[data-feedback]').textContent).toContain('Right');
    t.button('Next').click();

    // Item 3: Start at 12:15 AM. Subtract 30 minutes -> 11:45 PM (backward midnight rollover!)
    expect(t.q('[data-clk-digital]').hidden).toBe(true);
    t.q('[data-clk-hop="-15"]').click();
    t.q('[data-clk-hop="-15"]').click();
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-clk-digital]').hidden).toBe(false);
    expect(t.q('[data-clk-digital]').textContent).toBe('11:45 PM');
    expect(t.q('[data-feedback]').textContent).toContain('Right');
    t.button('See my results').click();

    const saved = JSON.parse(t.w.localStorage.getItem('alloflow-take-home:' + made.lesson.lessonId + ':' + made.lesson.revision));
    expect(saved.items.every((r) => r.correct)).toBe(true);
    expect(saved.items[0].supports.hint).toBe(1);
    expect(saved.items[0].supports.workedExample).toBe(1);
    expect(saved.items.map((r) => r.responses[0])).toEqual(['3:45', '12:15 PM', '11:45 PM']);
  });

  it('strips answers and hides digital readout in Check mode, grades strictly on H:MM and AM/PM, and round-trips formatItemsText/parseItemsText', async () => {
    const kp = Q.generateKeyPair('Clock Check');
    const elapsedStarter = M.findStarter('clk_elapsed_time_g3');

    // Text editor round-trip
    const txt = M.formatItemsText('manip_clock', elapsedStarter.items);
    const reparsed = M.parseItemsText('manip_clock', txt);
    expect(reparsed).toHaveLength(4);
    expect(reparsed[0].startMin).toBe(855);
    expect(reparsed[0].targetMin).toBe(900);
    expect(reparsed[0].useAmPm).toBe(true);
    expect(reparsed[0].hint).toBe(elapsedStarter.items[0].hint);
    expect(reparsed[0].workedExample).toBe(elapsedStarter.items[0].workedExample);

    const checkMade = M.buildManipulativePacket({
      loader: TH,
      activity: 'manip_clock',
      mode: 'probe',
      items: [
        { id: 'c1', task: 'set', word: 'Show 2:30', prompt: 'Show 2:30 on the clock.', startMin: 720, targetMin: 870, useAmPm: false, hint: 'Secret hint' },
        { id: 'c2', task: 'elapsed', word: '11:30 AM + 45m', prompt: 'Start at 11:30 AM. Add 45 minutes.', startMin: 690, targetMin: 735, useAmPm: true },
      ],
      qrPublicKey: kp.publicKey,
      qrCrypto: Q,
    });
    await expectClosedVerified(checkMade.html);
    const lessonJson = /var lesson=(.*);\nvar labels=/.exec(checkMade.html)[1];
    expect(lessonJson).not.toContain('"targetMin"');
    expect(lessonJson).not.toContain('"hint"');
    expect(lessonJson).not.toContain('"workedExample"');

    // Direct score() unit assertions
    expect(M.ADAPTERS.manip_clock.score({}, '3:45', '3:45').correct).toBe(true);
    expect(M.ADAPTERS.manip_clock.score({}, '3:45', '3:45 PM').correct).toBe(true);
    expect(M.ADAPTERS.manip_clock.score({}, '3:45', '225').correct).toBe(true);
    expect(M.ADAPTERS.manip_clock.score({}, '12:15 PM', '12:15 PM').correct).toBe(true);
    expect(M.ADAPTERS.manip_clock.score({}, '12:15 PM', '12:15 AM').correct).toBe(false);
    expect(M.ADAPTERS.manip_clock.score({}, '12:15 PM', '12:15').correct).toBe(false);

    const t = openPacket(checkMade.html);
    t.d.getElementById('learner-name').value = 'Noah';
    t.button('Next').click();
    t.q('[data-check-begin]').click();

    // Digital readout hidden and toggle absent in Check mode
    expect(t.q('[data-clk-digital]').hidden).toBe(true);
    expect(t.q('[data-clk-toggle-digital]')).toBeNull();
    expect(t.q('[data-mn-hint-btn]')).toBeNull();

    // Item 1: 12:00 + 2h 30m = 2:30 (right)
    t.tick(500);
    t.q('[data-clk-hop="60"]').click();
    t.q('[data-clk-hop="60"]').click();
    t.q('[data-clk-hop="15"]').click();
    t.q('[data-clk-hop="15"]').click();
    t.q('[data-mn-submit]').click();

    // Item 2: 11:30 AM + 30m = 12:00 PM (wrong; expected 12:15 PM)
    t.tick(500);
    t.q('[data-clk-hop="15"]').click();
    t.q('[data-clk-hop="15"]').click();
    t.q('[data-mn-submit]').click();

    // 2026-11-29: the QR code is drawn at once on the student's done card, outside the teacher's fold.
    const dec = Q.unsealResult(t.q('[data-qr-code]').textContent.trim(), kp.secretKey);
    expect(dec.ok).toBe(true);
    expect(dec.result.score.itemsCorrect).toBe(1);
    expect(dec.result.score.itemsAttempted).toBe(2);
    expect(dec.result.score.scoreUnit).toBe('items_correct');
  });
});

// =============================================================================
// 2. Area Model / Multiplication Array Builder (manip_area_model)
// =============================================================================
describe('Wave 64 — Area Model & Multiplication Arrays (manip_area_model)', () => {
  it('supports basic array grid shading & rows/cols controls, split Tens/Ones partial products (14 x 6), targeted retry feedback, and Practice hints/worked examples', async () => {
    expect(M.ACTIVITIES).toContain('manip_area_model');
    const mixedStarter = M.findStarter('am_arrays_partial_g4');
    const partialStarter = M.findStarter('am_partial_products_g4');
    expect(mixedStarter.items.length).toBeGreaterThanOrEqual(4);
    expect(partialStarter.items.length).toBeGreaterThanOrEqual(4);
    expect(mixedStarter.items.some((it) => it.task === 'array')).toBe(true);
    expect(mixedStarter.items.some((it) => it.task === 'partial')).toBe(true);

    const made = M.buildManipulativePacket({
      loader: TH,
      activity: 'manip_area_model',
      items: [mixedStarter.items[0], mixedStarter.items[2]], // 4x6 array, 14x6 partial products
    });
    await expectClosedVerified(made.html);

    const t = openPacket(made.html);
    t.d.getElementById('learner-name').value = 'Zoe';
    t.button('Start').click();

    // Item 1: 4 x 6 basic array — click cell 4-6 shades 24 cells and keeps '= 24' hidden pre-solve in default "after" mode
    t.q('[data-am-cell="4-6"]').click();
    expect(t.qa('.am-cell[aria-pressed="true"]')).toHaveLength(24);
    expect(t.q('[data-am-eq]').textContent).toBe('4 \u00d7 6');
    expect(t.q('[data-am-rows-val]').textContent).toBe('Rows: 4');
    expect(t.q('[data-am-cols-val]').textContent).toBe('Cols: 6');

    // Test row/col inc/dec buttons
    t.q('[data-am-row-inc]').click();
    expect(t.qa('.am-cell[aria-pressed="true"]')).toHaveLength(30);
    t.q('[data-am-row-dec]').click();
    expect(t.qa('.am-cell[aria-pressed="true"]')).toHaveLength(24);

    // Practice hint & worked example
    t.q('[data-mn-hint-btn]').click();
    expect(t.q('[data-mn-hint]').hidden).toBe(false);
    t.q('[data-am-example-btn]').click();
    expect(t.q('[data-am-example]').hidden).toBe(false);

    t.q('[data-mn-submit]').click();
    expect(t.q('[data-feedback]').textContent).toContain('Right');
    expect(t.q('[data-am-eq]').textContent).toBe('4 \u00d7 6 = 24');
    t.button('Next').click();

    // Item 2: 14 x 6 split Tens and Ones — non-formula headers pre-solve, then reveals 10 × 6 and 4 × 6 on Check/Retry
    expect(t.q('[data-am-box="tens"]').textContent).toContain('Tens box');
    expect(t.q('[data-am-box="ones"]').textContent).toContain('Ones box');

    // Wrong Ones partial product triggers targeted retry guidance & reveals box formulas
    t.q('[data-am-tens]').value = '60';
    t.q('[data-am-ones]').value = '20';
    t.q('[data-am-total]').value = '80';
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-feedback]').textContent).toContain('Ones box');
    expect(t.q('[data-am-box="tens"]').textContent).toContain('10 \u00d7 6');
    expect(t.q('[data-am-box="ones"]').textContent).toContain('4 \u00d7 6');
    expect(t.q('[data-am-box="tens"]').getAttribute('data-state')).toBe('ok');
    expect(t.q('[data-am-box="ones"]').getAttribute('data-state')).toBe('retry');

    // Fix Ones to 24 and Total to 84 -> Right!
    t.q('[data-am-ones]').value = '24';
    t.q('[data-am-total]').value = '84';
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-feedback]').textContent).toContain('Right');
    t.button('See my results').click();

    const saved = JSON.parse(t.w.localStorage.getItem('alloflow-take-home:' + made.lesson.lessonId + ':' + made.lesson.revision));
    expect(saved.items.every((r) => r.correct)).toBe(true);
    expect(saved.items[0].responses).toEqual(['4x6=24']);
    expect(saved.items[1].responses).toEqual(['60+20=80', '60+24=84']);
  });

  it('strips targets in Check mode, enforces strict partial-products & array grading, and round-trips formatItemsText/parseItemsText', async () => {
    const kp = Q.generateKeyPair('Area Check');
    const mixedStarter = M.findStarter('am_arrays_partial_g4');

    // Text editor round-trip
    const txt = M.formatItemsText('manip_area_model', mixedStarter.items);
    const reparsed = M.parseItemsText('manip_area_model', txt);
    expect(reparsed).toHaveLength(4);
    expect(reparsed[0].task).toBe('array');
    expect(reparsed[0].targetRows).toBe(4);
    expect(reparsed[0].targetCols).toBe(6);
    expect(reparsed[2].task).toBe('partial');
    expect(reparsed[2].factorA).toBe(14);
    expect(reparsed[2].factorB).toBe(6);
    expect(reparsed[2].hint).toBe(mixedStarter.items[2].hint);
    expect(reparsed[2].workedExample).toBe(mixedStarter.items[2].workedExample);

    // Direct score() strict checks
    expect(M.ADAPTERS.manip_area_model.score({}, 'array:4x6', '4x6=24').correct).toBe(true);
    expect(M.ADAPTERS.manip_area_model.score({}, 'array:4x6', '6x4=24').correct).toBe(true);
    expect(M.ADAPTERS.manip_area_model.score({}, 'array:4x6!', '6x4=24').correct).toBe(false);
    expect(M.ADAPTERS.manip_area_model.score({}, 'array:4x6', '3x8=24').correct).toBe(false);
    expect(M.ADAPTERS.manip_area_model.score({}, 'partial:60+24=84', '60+24=84').correct).toBe(true);
    expect(M.ADAPTERS.manip_area_model.score({}, 'partial:60+24=84', '50+34=84').correct).toBe(false);
    expect(M.ADAPTERS.manip_area_model.score({}, 'partial:60+24=84', '60+24=80').correct).toBe(false);

    const checkMade = M.buildManipulativePacket({
      loader: TH,
      activity: 'manip_area_model',
      mode: 'probe',
      items: [mixedStarter.items[0], mixedStarter.items[2]],
      qrPublicKey: kp.publicKey,
      qrCrypto: Q,
    });
    await expectClosedVerified(checkMade.html);
    const lessonJson = /var lesson=(.*);\nvar labels=/.exec(checkMade.html)[1];
    expect(lessonJson).not.toContain('"targetRows"');
    expect(lessonJson).not.toContain('"targetCols"');
    expect(lessonJson).not.toContain('"hint"');
    expect(lessonJson).not.toContain('"workedExample"');

    const t = openPacket(checkMade.html);
    t.d.getElementById('learner-name').value = 'Liam';
    t.button('Next').click();
    t.q('[data-check-begin]').click();

    // Item 1: Check mode hides '= 24' product in equation bar
    t.tick(500);
    t.q('[data-am-cell="4-6"]').click();
    expect(t.q('[data-am-eq]').textContent).toBe('4 \u00d7 6');
    expect(t.q('[data-am-eq]').textContent).not.toContain('24');
    t.q('[data-mn-submit]').click();

    // Item 2: Partial products 14 x 6 -> right (60 + 24 = 84)
    t.tick(500);
    t.q('[data-am-tens]').value = '60';
    t.q('[data-am-ones]').value = '24';
    t.q('[data-am-total]').value = '84';
    t.q('[data-mn-submit]').click();

    // 2026-11-29: the QR code is drawn at once on the student's done card, outside the teacher's fold.
    const dec = Q.unsealResult(t.q('[data-qr-code]').textContent.trim(), kp.secretKey);
    expect(dec.ok).toBe(true);
    expect(dec.result.score.itemsCorrect).toBe(2);
    expect(dec.result.score.itemsAttempted).toBe(2);
  });
});

// =============================================================================
// 3. Maker Integration: Monochrome HTML, .docx, Classroom Bundle .zip, Reopen,
//    Zero Inline Style, Zero Raw URLs, and Loading MB Accuracy
// =============================================================================
describe('Wave 64 — Maker UI, Print/DOCX/Bundle, Reopen & Static Invariants', () => {
  it('exports monochrome HTML, editable .docx, Classroom Bundle .zip, and supports reopen round-trip for both manip_clock and manip_area_model', async () => {
    const { w, d, $, downloads } = mountManipMaker();

    for (const cfg of [
      { starterId: 'clk_elapsed_time_g3', act: 'manip_clock', expectHtml: '<svg viewBox="0 0 120 120"', expectKey: '12:15 PM', expectDocx: 'Start Time' },
      { starterId: 'am_arrays_partial_g4', act: 'manip_area_model', expectHtml: 'ws-am-split', expectKey: '14 \u00d7 6 = (10 \u00d7 6 = 60) + (4 \u00d7 6 = 24) = 84', expectDocx: 'Combined Total' },
    ]) {
      // Filter button works and starter card loads cleanly
      const filterBtn = d.querySelector(`#tool-filters button[data-tool="${cfg.act}"]`);
      expect(filterBtn, cfg.act + ' filter').toBeTruthy();
      filterBtn.click();
      const card = d.querySelector(`[data-starter-id="${cfg.starterId}"]`);
      expect(card, cfg.starterId + ' starter card').toBeTruthy();
      card.click();

      $('next-1').click();
      expect($('items-parse-note').textContent).toContain('4 problems ready');
      $('next-2').click();
      expect($('summary').hidden).toBe(false);

      // Save interactive packet & verify reopen round-trip
      const beforeSave = downloads.length;
      $('save').click();
      expect(downloads.length).toBe(beforeSave + 1);
      const packetHtml = await downloads.at(-1).blob.text();
      await expectClosedVerified(packetHtml);
      const reopened = M.readManipulativePacket(packetHtml, V);
      expect(reopened.ok).toBe(true);
      expect(reopened.activity).toBe(cfg.act);
      expect(reopened.items).toHaveLength(4);

      // Monochrome printable HTML worksheet
      const beforeWs = downloads.length;
      $('download-worksheet').click();
      expect(downloads.length).toBe(beforeWs + 1);
      const wsHtml = await downloads.at(-1).blob.text();
      assertStrictMonochromeHtml(wsHtml, cfg.act);
      expect(wsHtml).toContain(cfg.expectHtml);
      expect(wsHtml).toContain(cfg.expectKey);

      // Editable .docx payload & XML verification
      const payload = w.AlloManipulativesPrint.buildDocxPayload(reopened);
      const docxRes = DOCX.buildGeneralHandoutDocx(payload, w.AlloManipulativesPrint.buildDocxOptions(reopened));
      const { docXml } = readDocxXml(docxRes.bytes);
      expect(docXml).toContain(cfg.expectDocx);
      expect(docXml).toContain('Problem 1');

      // Classroom Bundle .zip (4 entries)
      const beforeBundle = downloads.length;
      await w.AlloManipulativesPrint.downloadClassroomBundle();
      expect(downloads.length).toBe(beforeBundle + 1);
      const bundleMap = parseZipToMap(new Uint8Array(await downloads.at(-1).blob.arrayBuffer()));
      expect(Object.keys(bundleMap).sort()).toEqual([
        '00-README.txt',
        '01-Interactive-Packet.html',
        '02-Worksheet-Student.html',
        '03-Worksheet-With-Key.html',
        '04-Worksheet-Editable.docx',
        '05-Teacher-Script.html',
      ]);
      const studentWs = new TextDecoder('utf-8').decode(bundleMap['02-Worksheet-Student.html']);
      assertStrictMonochromeHtml(studentWs, cfg.act + ' bundle student');
      expect(studentWs).not.toContain('Teacher Answer Key');

      // Return to Step 1 for next activity
      $('back-3').click();
      $('back-2').click();
    }
  });

  it('includes teacher drafts, zero inline styles, zero raw URLs, US English, and accurate loading MB text on packets-manipulatives.html', () => {
    const html = read('packets-manipulatives.html');
    const js = read('packets-manipulatives.js');
    const builderJs = read('packet_manipulative_builder.js');

    expect(html).not.toMatch(/\sstyle\s*=/i);
    expect(html).not.toMatch(/<style\b/i);
    expect(html).not.toMatch(/https?:\/\//i);
    expect(html).not.toMatch(/\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
    for (const src of [js, builderJs]) {
      expect(src).not.toMatch(/https?:\/\//i);
      expect(src).not.toMatch(/\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
      expect(src).not.toMatch(/\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/);
    }
    for (const src of [html, js, builderJs]) {
      expect(src).not.toMatch(BRITISH);
    }

    // Script count (11 scripts incl. packets_teacher_drafts.js) and loading MB text within 0.15 MB of actual file total
    const doc = new JSDOM(html).window.document;
    const scripts = [...doc.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
    // 2026-12-21: 10 initial scripts (packets_studio_helpers.js added; packets_read_aloud_manipulatives.js loads on demand when building with Read aloud on).
    expect(scripts).toHaveLength(11);
    expect(scripts).toContain('packets_teacher_drafts.js');
    const links = [...doc.querySelectorAll('link[href]')].map((l) => l.getAttribute('href'));
    const allFiles = ['packets-manipulatives.html', ...scripts, ...links];
    const totalBytes = allFiles.reduce((sum, rel) => sum + fs.statSync(path.join(ROOT, rel)).size, 0);
    const actualMiB = totalBytes / 1048576;
    const actualMB = totalBytes / 1e6;

    const m = /about\s+(\d+(?:\.\d+)?)\s*MB/i.exec(doc.getElementById('loading').textContent);
    expect(m, 'loading MB text present').toBeTruthy();
    const stated = Number(m[1]);
    expect(Math.abs(stated - actualMiB)).toBeLessThanOrEqual(0.15);
    expect(Math.abs(stated - actualMB)).toBeLessThanOrEqual(0.15);
  });
});
