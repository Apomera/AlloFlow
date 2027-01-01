// Comprehensive tests for the remaining 5 Math Packet manipulatives' anti-spoiler progressive CRA upgrades:
// 1. Unified Maker Control (#f-manip-labels / manipLabelMode: 'after' default | 'always' | 'never' / probe)
// 2. Interactive Clock (hidden digital default, overrides, Show digital support logging, Check/Retry/Reveal)
// 3. Area Model & Arrays (hidden array product, compact partial & partial2x2 headers/eq, outer dims, reveal)
// 4. Interactive Number Line (benchmark-only marks >= 6 stops, data-nl-tick-hidden="true", neutral aria-label, reveal)
// 5. Balance-Scale Equations (Custom Step control +/-/÷, non-spoiler errors, neutral divBtn, isolated clue omitted)
// 6. Base-Ten Blocks (start-value delta tracker distinct from trades, hidden count badges in 'never'/check)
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
require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const TH = globalThis.AlloWordSoundsTakeHome;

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
    url: 'https://alloflow.local/manip-anti-spoiler-all5.html',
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
    dom,
    w: dom.window,
    d,
    q,
    qa,
    seen,
    button,
    tick: (ms) => { clock += ms; },
  };
}

function makeDirectCtx(doc, opts = {}) {
  const root = doc.createElement('div');
  doc.body.appendChild(root);
  const announcements = [];
  const supports = [];
  const answers = [];
  const feedbacks = [];
  const el = (tag, attrs, children) => {
    const node = doc.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'text') node.textContent = v;
        else if (k === 'class') node.className = v;
        else if (k === 'hidden') node.hidden = !!v;
        else if (k === 'on' && v) {
          for (const [ev, fn] of Object.entries(v)) node.addEventListener(ev, fn);
        } else if (v != null) node.setAttribute(k, String(v));
      }
    }
    (children || []).forEach((ch) => { if (ch) node.appendChild(ch); });
    return node;
  };
  return Object.assign({
    root,
    check: !!opts.check,
    L: {},
    el,
    fmt: (s) => s,
    announce: (msg) => announcements.push(String(msg || '')),
    feedback: (msg) => feedbacks.push(String(msg || '')),
    support: (name) => supports.push(name),
    isDone: () => false,
    answer: (val, ok, meta) => {
      answers.push({ val, ok, meta });
      return ok ? 'correct' : 'retry';
    },
    _announcements: announcements,
    _supports: supports,
    _answers: answers,
    _feedbacks: feedbacks,
  }, opts.extra || {});
}

async function expectClosedVerified(html) {
  const report = await V.verifyPacket(html);
  expect(report.ok).toBe(true);
  expect(report.result).toBe('closed');
  expect(report.counts.look).toBe(0);
  expect(report.counts.notExpected).toBe(0);
  return report;
}

function mountMaker(seedStorage) {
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
  Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
  if (seedStorage && typeof seedStorage === 'object') {
    for (const [k, v] of Object.entries(seedStorage)) w.localStorage.setItem(k, v);
  }

  const blobs = [];
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    blobs.push(blob);
    return `blob:https://packets.test/mn-all5-${++seq}`;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = () => {};

  for (const src of headScripts) {
    w.eval(read(src));
  }
  if (d.readyState === 'loading') {
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  }

  return { dom, w, d, $: (id) => d.getElementById(id), blobs };
}

// =============================================================================
// 1. Interactive Clock (manip_clock)
// =============================================================================
describe('Anti-spoiler Clock (manip_clock) — after, always, never, check & overrides', () => {
  it('hides digital & 5-min ring pre-solve in default "after" mode, logs showDigital on toggle, reveals 5-min ring on retry and both on correct/reveal', async () => {
    const made = M.buildManipulativePacket({
      loader: TH,
      activity: 'manip_clock',
      items: [
        { id: 'c-set', task: 'set', word: 'Show 3:45', prompt: 'Show 3:45 on the analog clock.', startMin: 720, targetMin: 945, useAmPm: false, target: '3:45' },
        { id: 'c-el', task: 'elapsed', word: '11:30 AM + 45m', prompt: 'Start at 11:30 AM. Add 45 minutes.', startMin: 690, targetMin: 735, useAmPm: true, target: '12:15 PM' },
      ],
    });
    expect(made.lesson.manipLabelMode).toBe('after');
    await expectClosedVerified(made.html);

    const t = openPacket(made.html);
    t.d.getElementById('learner-name').value = 'Maya';
    t.button('Start').click();

    // Item 1 (set 3:45): digital hidden, 5-min ring hidden, Show digital toggle present
    const wrap = t.q('[data-manip="clock"]');
    expect(wrap.getAttribute('data-mn-label-mode')).toBe('after');
    expect(t.q('[data-clk-digital]').hidden).toBe(true);
    expect(t.q('[data-clk-digital]').textContent).toBe('');
    expect(t.q('[data-clk-min-ring]').hasAttribute('hidden')).toBe(true);
    const digBtn = t.q('[data-clk-toggle-digital]');
    expect(digBtn).toBeTruthy();
    expect(digBtn.textContent).toBe('Show digital');
    expect(digBtn.getAttribute('aria-pressed')).toBe('false');

    // Keyboard arrow stepping works while digital stays hidden
    const stage = t.q('[data-clk-stage]');
    stage.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'PageUp', bubbles: true })); // +60m -> 1:00
    stage.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true })); // +5m -> 1:05
    expect(t.q('[data-clk-digital]').hidden).toBe(true);
    expect(t.q('[data-clk-readout]').textContent).not.toContain('1:05');

    // Wrong check -> reveals 5-minute dial ring on retry while keeping digital hidden!
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-clk-min-ring]').hasAttribute('hidden')).toBe(false);
    expect(t.q('[data-clk-digital]').hidden).toBe(true);
    expect(t.q('[data-feedback]').textContent).not.toContain('1:05');

    // Optional Show digital toggle reveals digital & logs showDigital support; hiding does not re-log
    digBtn.click();
    expect(t.q('[data-clk-digital]').hidden).toBe(false);
    expect(t.q('[data-clk-digital]').textContent).toBe('1:05 PM');
    expect(digBtn.textContent).toBe('Hide digital');
    digBtn.click();
    expect(t.q('[data-clk-digital]').hidden).toBe(true);

    // Move to exact target 3:45 (+60m x2, +15m x2, +5m x2) -> correct Check reveals BOTH digital & 5-min ring!
    t.q('[data-clk-hop="60"]').click();
    t.q('[data-clk-hop="60"]').click();
    t.q('[data-clk-hop="15"]').click();
    t.q('[data-clk-hop="15"]').click();
    t.q('[data-clk-hop="5"]').click();
    t.q('[data-clk-hop="5"]').click();
    expect(t.q('[data-clk-digital]').hidden).toBe(true);
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-feedback]').textContent).toContain('Right');
    expect(t.q('[data-clk-digital]').hidden).toBe(false);
    expect(t.q('[data-clk-digital]').textContent).toBe('3:45 PM');
    expect(t.q('[data-clk-min-ring]').hasAttribute('hidden')).toBe(false);

    // Item 2 (elapsed 11:30 AM + 45m -> 12:15 PM): starts hidden, reveals on correct submit
    t.button('Next').click();
    expect(t.q('[data-clk-digital]').hidden).toBe(true);
    expect(t.q('[data-clk-min-ring]').hasAttribute('hidden')).toBe(true);
    for (let i = 0; i < 3; i++) t.q('[data-clk-hop="15"]').click();
    expect(t.q('[data-clk-digital]').hidden).toBe(true);
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-clk-digital]').hidden).toBe(false);
    expect(t.q('[data-clk-digital]').textContent).toBe('12:15 PM');
    expect(t.q('[data-clk-min-ring]').hasAttribute('hidden')).toBe(false);
    t.button('See my results').click();

    const saved = JSON.parse(t.w.localStorage.getItem('alloflow-take-home:' + made.lesson.lessonId + ':' + made.lesson.revision));
    expect(saved.items[0].supports.showDigital).toBe(1);
    expect(saved.items[1].supports.showDigital).toBeUndefined();
  });

  it('supports "always" upfront display, "never"/check hidden throughout, and explicit hideDigital true/false overrides', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    opened.push(dom);
    const doc = dom.window.document;

    // 'always' mode shows digital & 5-min ring upfront on set task
    const alwaysCtx = makeDirectCtx(doc, { extra: { lesson: { manipLabelMode: 'always' } } });
    M.ADAPTERS.manip_clock.render({ id: 'a1', task: 'set', startMin: 720, targetMin: 945, useAmPm: false }, alwaysCtx);
    expect(alwaysCtx.root.querySelector('[data-clk-digital]').hidden).toBe(false);
    expect(alwaysCtx.root.querySelector('[data-clk-min-ring]').hasAttribute('hidden')).toBe(false);

    // Explicit hideDigital: true override in 'always' mode is respected
    const ovrTrueCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'always' } });
    M.ADAPTERS.manip_clock.render({ id: 'a2', task: 'set', startMin: 720, targetMin: 945, hideDigital: true }, ovrTrueCtx);
    expect(ovrTrueCtx.root.querySelector('[data-clk-digital]').hidden).toBe(true);

    // Explicit hideDigital: false override in 'after' mode is respected
    const ovrFalseCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'after' } });
    M.ADAPTERS.manip_clock.render({ id: 'a3', task: 'set', startMin: 720, targetMin: 945, hideDigital: false }, ovrFalseCtx);
    expect(ovrFalseCtx.root.querySelector('[data-clk-digital]').hidden).toBe(false);

    // read task ALWAYS starts with digital hidden even in 'always' mode with hideDigital: false
    const readCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'always' } });
    const readHandle = M.ADAPTERS.manip_clock.render({ id: 'a4', task: 'read', startMin: 915, targetMin: 915, hideDigital: false }, readCtx);
    expect(readCtx.root.querySelector('[data-clk-digital]').hidden).toBe(true);
    readHandle.reveal();
    expect(readCtx.root.querySelector('[data-clk-digital]').hidden).toBe(false);

    // 'never' mode hides digital, toggle button, and 5-min ring before AND after reveal(), and diag_clock_numeral_min never mentions hidden 5-min labels
    const neverCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'never' } });
    const neverHandle = M.ADAPTERS.manip_clock.render({ id: 'a5', task: 'read', startMin: 915, targetMin: 915 }, neverCtx);
    expect(neverCtx.root.querySelector('[data-clk-digital]').hidden).toBe(true);
    expect(neverCtx.root.querySelector('[data-clk-toggle-digital]')).toBeNull();
    expect(neverCtx.root.querySelector('[data-clk-min-ring]')).toBeNull();
    neverCtx.root.querySelector('[data-clk-input]').value = '3:03';
    neverCtx.root.querySelector('[data-mn-submit]').click();
    expect(neverCtx._supports).toContain('diag_clock_numeral_min');
    expect(neverCtx._answers[0].meta.retryText).toContain('Count by 5s around the dial');
    expect(neverCtx._answers[0].meta.retryText).not.toContain('5-minute labels around the dial');
    neverHandle.reveal();
    expect(neverCtx.root.querySelector('[data-clk-digital]').hidden).toBe(true);

    // ctx.check ALWAYS hides digital even if item.hideDigital === false and manipLabelMode === 'always'
    const checkCtx = makeDirectCtx(doc, { check: true, extra: { manipLabelMode: 'always' } });
    M.ADAPTERS.manip_clock.render({ id: 'a6', task: 'set', startMin: 720, targetMin: 945, hideDigital: false }, checkCtx);
    expect(checkCtx.root.querySelector('[data-clk-digital]').hidden).toBe(true);
    expect(checkCtx.root.querySelector('[data-clk-toggle-digital]')).toBeNull();
    expect(checkCtx.root.querySelector('[data-clk-min-ring]')).toBeNull();
  });
});

// =============================================================================
// 2. Area Model & Multiplication Arrays (manip_area_model)
// =============================================================================
describe('Anti-spoiler Area Model & Arrays (manip_area_model) — array, partial, partial2x2 across all modes', () => {
  it('hides live product on basic array and pre-expanded formulas on partial/partial2x2 in "after" mode, then reveals on Check/Retry/Reveal', async () => {
    const made = M.buildManipulativePacket({
      loader: TH,
      activity: 'manip_area_model',
      items: [
        { id: 'am-arr', task: 'array', word: '4 x 6', targetRows: 4, targetCols: 6, maxRows: 8, maxCols: 8, target: '4x6=24' },
        { id: 'am-p1', task: 'partial', word: '14 x 6', factorA: 14, factorB: 6, target: '60+24=84' },
        { id: 'am-p2', task: 'partial2x2', word: '14 x 23', factorA: 14, factorB: 23, target: '200+30+80+12=322' },
      ],
    });
    expect(made.lesson.manipLabelMode).toBe('after');
    await expectClosedVerified(made.html);

    const t = openPacket(made.html);
    t.d.getElementById('learner-name').value = 'Noah';
    t.button('Start').click();

    // 1. Basic Array: hides '= 24' pre-solve, keyboard roving tabindex works, reveals on Check
    const cell11 = t.q('[data-am-cell="1-1"]');
    cell11.focus();
    cell11.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(t.d.activeElement.getAttribute('data-am-cell')).toBe('1-2');
    t.d.activeElement.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(t.d.activeElement.getAttribute('data-am-cell')).toBe('2-2');
    t.q('[data-am-cell="4-6"]').click();
    expect(t.q('[data-am-eq]').textContent).toBe('4 \u00d7 6');
    expect(t.q('[data-am-readout]').textContent).toBe('Array: 4 rows \u00d7 6 columns');
    expect(t.q('[data-am-readout]').textContent).not.toContain('24');
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-am-eq]').textContent).toBe('4 \u00d7 6 = 24');
    expect(t.q('[data-am-readout]').textContent).toBe('Array: 4 rows \u00d7 6 columns = 24 square units');

    // 2. Partial Products 2x1 (14 x 6): compact eq & non-formula headers while outer dims 10, 4, 6 stay visible
    t.button('Next').click();
    expect(t.q('[data-am-eq]').textContent).toBe('14 \u00d7 6');
    expect(t.q('[data-am-box="tens"] .am-box-title').textContent).toBe('Tens box');
    expect(t.q('[data-am-box="ones"] .am-box-title').textContent).toBe('Ones box');
    expect(t.q('[data-am-tens]').getAttribute('aria-label')).toBe('Tens box partial product');
    expect(t.q('[data-am-ones]').getAttribute('aria-label')).toBe('Ones box partial product');
    expect(t.q('[data-am-col-dim="tens"]').textContent).toBe('10');
    expect(t.q('[data-am-col-dim="ones"]').textContent).toBe('4');
    expect(t.q('[data-am-side-dim]').textContent).toBe('6');
    expect(t.q('[data-am-top-dims]').getAttribute('role')).toBe('group');
    expect(t.q('[data-am-side-dim]').getAttribute('role')).toBe('note');

    // Wrong retry reveals expanded eq + box formulas
    t.q('[data-am-tens]').value = '60';
    t.q('[data-am-ones]').value = '20';
    t.q('[data-am-total]').value = '80';
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-am-eq]').textContent).toBe('14 \u00d7 6 = (10 \u00d7 6) + (4 \u00d7 6)');
    expect(t.q('[data-am-box="tens"] .am-box-title').textContent).toBe('Tens: 10 \u00d7 6');
    expect(t.q('[data-am-box="ones"] .am-box-title').textContent).toBe('Ones: 4 \u00d7 6');
    t.q('[data-am-ones]').value = '24';
    t.q('[data-am-total]').value = '84';
    t.q('[data-mn-submit]').click();

    // 3. Partial Products 2x2 (14 x 23): compact eq & Box 1..4 headers while outer dims 20, 3, 10, 4 stay visible
    t.button('Next').click();
    expect(t.q('[data-am-eq]').textContent).toBe('14 \u00d7 23');
    expect(t.qa('.am-box-title').map((n) => n.textContent)).toEqual(['Box 1', 'Box 2', 'Box 3', 'Box 4']);
    expect(t.q('[data-am-tt]').getAttribute('aria-label')).not.toMatch(/10\s*times\s*20/i);
    expect(t.q('[data-am-col-dim="tens"]').textContent).toBe('20');
    expect(t.q('[data-am-col-dim="ones"]').textContent).toBe('3');
    expect(t.q('[data-am-row-dim="tens"]').textContent).toBe('10');
    expect(t.q('[data-am-row-dim="ones"]').textContent).toBe('4');
    expect(t.q('[data-am-col-dim="tens"]').getAttribute('role')).toBe('note');
    expect(t.q('[data-am-row-dim="tens"]').getAttribute('role')).toBe('note');

    // Starter prompts (am-3, am-4) and parseItemsText default partial prompts do not pre-spoil (10 × 6) / (4 × 6)
    const amStarter = M.findStarter('am_arrays_partial_g4');
    expect(amStarter.items[2].prompt).not.toMatch(/\b10\s*[×x]\s*6|\b4\s*[×x]\s*6/i);
    expect(amStarter.items[3].prompt).not.toMatch(/\b20\s*[×x]\s*4|\b3\s*[×x]\s*4/i);
    const parsedPartial = M.parseItemsText('manip_area_model', 'partial | 14x6');
    expect(parsedPartial[0].prompt).not.toMatch(/\b10\s*[×x]\s*6|\b4\s*[×x]\s*6/i);

    // Correct submit reveals expanded equation & all 4 a × b formulas
    t.q('[data-am-tt]').value = '200';
    t.q('[data-am-to]').value = '30';
    t.q('[data-am-ot]').value = '80';
    t.q('[data-am-oo]').value = '12';
    t.q('[data-am-total]').value = '322';
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-am-eq]').textContent).toBe('14 \u00d7 23 = (10 + 4) \u00d7 (20 + 3)');
    expect(t.qa('.am-box-title').map((n) => n.textContent)).toEqual(['10 \u00d7 20', '10 \u00d7 3', '4 \u00d7 20', '4 \u00d7 3']);
  });

  it('shows formulas/products upfront in "always" mode and keeps them hidden throughout in "never" and Check modes', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    opened.push(dom);
    const doc = dom.window.document;

    // 'always' mode upfront
    const aArrCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'always' } });
    M.ADAPTERS.manip_area_model.render({ id: 'aa1', task: 'array', targetRows: 4, targetCols: 6 }, aArrCtx);
    aArrCtx.root.querySelector('[data-am-cell="4-6"]').click();
    expect(aArrCtx.root.querySelector('[data-am-eq]').textContent).toBe('4 \u00d7 6 = 24');
    expect(aArrCtx.root.querySelector('[data-am-readout]').textContent).toContain('= 24 square units');

    const aP2Ctx = makeDirectCtx(doc, { extra: { manipLabelMode: 'always' } });
    M.ADAPTERS.manip_area_model.render({ id: 'aa2', task: 'partial2x2', factorA: 14, factorB: 23 }, aP2Ctx);
    expect(aP2Ctx.root.querySelector('[data-am-eq]').textContent).toBe('14 \u00d7 23 = (10 + 4) \u00d7 (20 + 3)');
    expect([...aP2Ctx.root.querySelectorAll('.am-box-title')].map((n) => n.textContent)).toEqual(['10 \u00d7 20', '10 \u00d7 3', '4 \u00d7 20', '4 \u00d7 3']);

    // 'never' mode stays hidden even after submit & reveal()
    const nArrCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'never' } });
    const nArrHandle = M.ADAPTERS.manip_area_model.render({ id: 'na1', task: 'array', targetRows: 4, targetCols: 6 }, nArrCtx);
    nArrCtx.root.querySelector('[data-am-cell="4-6"]').click();
    nArrCtx.root.querySelector('[data-mn-submit]').click();
    nArrHandle.reveal();
    expect(nArrCtx.root.querySelector('[data-am-eq]').textContent).toBe('4 \u00d7 6');
    expect(nArrCtx.root.querySelector('[data-am-readout]').textContent).not.toContain('24');

    const nPartCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'never' } });
    const nPartHandle = M.ADAPTERS.manip_area_model.render({ id: 'np1', task: 'partial', factorA: 14, factorB: 6 }, nPartCtx);
    nPartHandle.reveal();
    expect(nPartCtx.root.querySelector('[data-am-eq]').textContent).toBe('14 \u00d7 6');
    expect(nPartCtx.root.querySelector('[data-am-box="tens"] .am-box-title').textContent).toBe('Tens box');

    // ctx.check overrides 'always'
    const ckCtx = makeDirectCtx(doc, { check: true, extra: { manipLabelMode: 'always' } });
    M.ADAPTERS.manip_area_model.render({ id: 'ckp2', task: 'partial2x2', factorA: 14, factorB: 23, manipLabelMode: 'always' }, ckCtx);
    expect(ckCtx.root.querySelector('[data-am-eq]').textContent).toBe('14 \u00d7 23');
    expect([...ckCtx.root.querySelectorAll('.am-box-title')].map((n) => n.textContent)).toEqual(['Box 1', 'Box 2', 'Box 3', 'Box 4']);
  });
});

// =============================================================================
// 3. Interactive Number Line (manip_number_line)
// =============================================================================
describe('Anti-spoiler Number Line (manip_number_line) — benchmark-only marks & reveal', () => {
  it('round-trips fractional marks and keeps a missing response distinct from zero', () => {
    const activity = 'manip_number_line';
    const original = '−1/3 | 2/3 | -1..1/3 | Hop one whole.';
    const items = M.parseItemsText(activity, original);
    expect(items).toHaveLength(1);
    expect(items[0].hops).toEqual([-1 / 3, 1 / 3]);
    const text = M.formatItemsText(activity, items);
    expect(text).toBe('-1/3 | 2/3 | -1..1/3 | Hop one whole.');
    const reopened = M.parseItemsText(activity, text)[0];
    expect(reopened.start).toBeCloseTo(-1 / 3);
    expect(reopened.targetValue).toBeCloseTo(2 / 3);
    for (const invalid of [' | 1 | 0..3', '2 | | 0..4', '-1 | 0 | 0..2',
      '2 | 5 | 0..4', '0 | 1/3 | 0..1/4', '0 | 1 | 0..2/0', '0 | 1 | 2..1']) {
      expect(M.parseItemsText(activity, invalid), invalid).toEqual([]);
    }
    expect(M.numberLineSpec(['1/2', '1/3', '0..2/4']).error).toContain('0..2/6');
    expect(M.ADAPTERS[activity].score({}, '0', '').correct).toBe(false);
    expect(M.ADAPTERS[activity].score({}, 0, 0).correct).toBe(true);
    expect(M.ADAPTERS[activity].prepare({ targetValue: '' }).missing).toContain('targetValue');
  });

  it('lets learners look across a long line without moving the point or changing their hop history', () => {
    const activity = 'manip_number_line';
    const items = M.parseItemsText(activity, '14 | 32 | 0..50 | Start at 14 and add 18.');
    const t = openPacket(M.buildManipulativePacket({ loader: TH, activity, items }).html);
    t.d.getElementById('learner-name').value = 'Zoe';
    t.button('Start').click();
    expect(t.qa('[data-nl-stop]')).toHaveLength(51);
    const selected = () => t.q('[data-nl-stop][aria-pressed="true"]');
    expect(selected().getAttribute('data-nl-stop')).toBe('14');
    expect(selected().tabIndex).toBe(0);
    const scroller = t.q('.nl-scroll');
    Object.defineProperties(scroller, { clientWidth: { value: 280 }, scrollWidth: { value: 2550 } });
    scroller.dispatchEvent(new t.w.Event('scroll'));
    expect(t.q('.nl-window').hidden).toBe(false);
    const previous = t.q('[data-nl-readout]').textContent;
    t.q('[data-nl-pan="right"]').click();
    expect(scroller.scrollLeft).toBeGreaterThan(0);
    t.q('[data-nl-pan="left"]').click();
    expect(scroller.scrollLeft).toBe(0);
    expect(t.q('[data-nl-readout]').textContent).toBe(previous);
    expect(t.qa('[data-nl-arc]')).toHaveLength(0);
    expect(t.q('[data-nl-stop="32"]').textContent).toBe('');
    selected().dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(selected().getAttribute('data-nl-stop')).toBe('15');
    expect(t.d.activeElement).toBe(selected());
    t.q('[data-nl-stop="48"]').click();
    expect(t.q('[data-nl-hop="+5"]').disabled).toBe(true);
    expect(t.q('[data-nl-hop="+1"]').disabled).toBe(false);
    t.q('[data-nl-hop="+1"]').click();
    expect(selected().getAttribute('data-nl-stop')).toBe('49');
  });

  it('identifies the exact bad line in the maker and blocks export until corrected', () => {
    const { w, d, $ } = mountMaker();
    const radio = d.querySelector('input[name="activity"][value="manip_number_line"]');
    radio.checked = true;
    radio.dispatchEvent(new w.Event('change'));
    $('next-1').click();
    function tryLine(row) {
      $('f-items').value = '1 | 3 | 0..4 | Add 2.\n' + row;
      $('f-items').dispatchEvent(new w.Event('input'));
      $('next-2').click();
    }
    tryLine('0 | 1/3 | 0..1/4 | Hop.');
    expect($('step-2-problem').textContent).toMatch(/Line 2.*target falls between marks/i);
    expect(d.activeElement).toBe($('step-2-problem'));
    expect($('step-3').hidden).toBe(true);
    tryLine('0 | 1/3 | 0..1/3 | Hop.');
    expect($('step-3').hidden).toBe(false);
  });

  it('labels only landmarks on >=6-stop lines in "after" mode (whole, integer, fourths), preserves data-nl-stop & neutral aria-label, and reveals all on Check/Retry/Reveal', async () => {
    const made = M.buildManipulativePacket({
      loader: TH,
      activity: 'manip_number_line',
      items: [
        { id: 'nl-w', word: '6 + 7', prompt: 'Start at 6 and hop +7.', min: 0, max: 20, step: 1, denom: 1, start: 6, targetValue: 13, hops: [-5, -1, 1, 5] },
        { id: 'nl-i', word: '3 + (-5)', prompt: 'Start at 3 and hop -5.', min: -6, max: 6, step: 1, denom: 1, start: 3, targetValue: -2, hops: [-5, -1, 1, 5] },
        { id: 'nl-f', word: '1/4 + 1/2', prompt: 'Start at 1/4 and hop +1/2.', min: 0, max: 2, step: 0.25, denom: 4, start: 0.25, targetValue: 0.75, hops: [-0.25, 0.25, 0.5] },
      ],
    });
    expect(made.lesson.manipLabelMode).toBe('after');
    await expectClosedVerified(made.html);

    const t = openPacket(made.html);
    t.d.getElementById('learner-name').value = 'Zoe';
    t.button('Start').click();

    // Item 1 (0..20, start 6): landmarks = 0, 5, 6, 10, 15, 20; target 13 is unlabeled!
    const visible1 = t.qa('[data-nl-stop]').filter((b) => !b.hasAttribute('data-nl-tick-hidden')).map((b) => b.textContent);
    expect(visible1).toEqual(['0', '5', '6', '10', '15', '20']);
    const stop13 = t.q('[data-nl-stop="13"]');
    expect(stop13.getAttribute('data-nl-tick-hidden')).toBe('true');
    expect(stop13.textContent).toBe('');
    expect(stop13.getAttribute('aria-label')).not.toContain('13');

    // Keyboard ArrowRight across unlabeled marks works cleanly
    const stop6 = t.q('[data-nl-stop="6"]');
    stop6.focus();
    stop6.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(t.d.activeElement.getAttribute('data-nl-stop')).toBe('7');
    expect(t.q('[data-nl-stop="7"]').getAttribute('aria-pressed')).toBe('true');

    // Wrong Check (retry at 7) reveals ALL 21 stop labels cleanly!
    t.q('[data-mn-submit]').click();
    expect(t.qa('[data-nl-tick-hidden="true"]')).toHaveLength(0);
    expect(t.q('[data-nl-stop="13"]').textContent).toBe('13');
    expect(t.q('[data-nl-stop="13"]').getAttribute('aria-label')).toBe('Place point at 13');
    t.q('[data-nl-stop="13"]').click();
    t.q('[data-mn-submit]').click();

    // Item 2 (-6..6, start 3): landmarks = -6, -5, 0, 3, 5, 6
    t.button('Next').click();
    const visible2 = t.qa('[data-nl-stop]').filter((b) => !b.hasAttribute('data-nl-tick-hidden')).map((b) => b.textContent);
    expect(visible2).toEqual(['-6', '-5', '0', '3', '5', '6']);
    expect(t.q('[data-nl-stop="-2"]').getAttribute('data-nl-tick-hidden')).toBe('true');
    t.q('[data-nl-hop="-5"]').click();
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-nl-stop="-2"]').textContent).toBe('-2');

    // Item 3 (0..2 fourths, start 1/4): landmarks = 0, 1/4, 1, 2
    t.button('Next').click();
    const visible3 = t.qa('[data-nl-stop]').filter((b) => !b.hasAttribute('data-nl-tick-hidden')).map((b) => b.textContent);
    expect(visible3).toEqual(['0', '1/4', '1', '2']);
    expect(t.q('[data-nl-stop="3/4"]').getAttribute('data-nl-tick-hidden')).toBe('true');
    t.q('[data-nl-hop="+1/2"]').click();
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-nl-stop="3/4"]').textContent).toBe('3/4');
  });

  it('keeps short lines (<6 stops) and "always" mode fully labeled, and keeps "never"/check benchmark-only throughout', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    opened.push(dom);
    const doc = dom.window.document;

    // Short line (0..4 -> 5 stops < 6): all 5 labeled even in 'after' mode
    const shortCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'after' } });
    M.ADAPTERS.manip_number_line.render({ id: 'ns1', min: 0, max: 4, step: 1, denom: 1, start: 1, targetValue: 3 }, shortCtx);
    expect(shortCtx.root.querySelectorAll('[data-nl-tick-hidden="true"]')).toHaveLength(0);

    // 'always' mode shows all 21 labels upfront
    const alwaysCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'always' } });
    M.ADAPTERS.manip_number_line.render({ id: 'na1', word: '6 + 7', min: 0, max: 20, step: 1, denom: 1, start: 6, targetValue: 13 }, alwaysCtx);
    expect(alwaysCtx.root.querySelectorAll('[data-nl-tick-hidden="true"]')).toHaveLength(0);
    expect(alwaysCtx.root.querySelector('[data-nl-stop="13"]').textContent).toBe('13');

    // 'never' mode keeps intermediate stops unlabeled even after submit & reveal()
    const neverCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'never' } });
    const neverHandle = M.ADAPTERS.manip_number_line.render({ id: 'nn1', word: '6 + 7', min: 0, max: 20, step: 1, denom: 1, start: 6, targetValue: 13 }, neverCtx);
    expect(neverCtx.root.querySelector('[data-nl-stop="13"]').getAttribute('data-nl-tick-hidden')).toBe('true');
    neverCtx.root.querySelector('[data-mn-submit]').click();
    neverHandle.reveal();
    expect(neverCtx.root.querySelector('[data-nl-stop="13"]').getAttribute('data-nl-tick-hidden')).toBe('true');
    expect(neverCtx.root.querySelector('[data-nl-stop="13"]').textContent).toBe('');

    // Check mode keeps intermediate stops unlabeled with neutral aria-label
    const checkCtx = makeDirectCtx(doc, { check: true, extra: { manipLabelMode: 'always' } });
    M.ADAPTERS.manip_number_line.render({ id: 'nc1', min: 0, max: 20, step: 1, denom: 1, start: 6, targetValue: 13 }, checkCtx);
    expect(checkCtx.root.querySelector('[data-nl-stop="13"]').getAttribute('data-nl-tick-hidden')).toBe('true');
    expect(checkCtx.root.querySelector('[data-nl-stop="13"]').getAttribute('aria-label')).not.toContain('13');
  });
});

// =============================================================================
// 4. Balance-Scale Equations (manip_balance_scale)
// =============================================================================
describe('Anti-spoiler Balance Scale (manip_balance_scale) — Custom Step control & non-spoiler cues', () => {
  it('supports authentic 2-step algebra via Custom Step (- 7 then ÷ 3 on 3x + 7 = 22) with Enter key, non-spoiler division errors, and undo/reset', async () => {
    const made = M.buildManipulativePacket({
      loader: TH,
      activity: 'manip_balance_scale',
      items: [
        { id: 'bs-1', word: '3x + 7 = 22', prompt: 'Solve 3x + 7 = 22 on the balance scale.', a: 3, b: 7, c: 22, targetX: 5, target: 'x=5' },
        { id: 'bs-2', word: 'x + 4 = 11', prompt: 'Solve x + 4 = 11.', a: 1, b: 4, c: 11, targetX: 7, target: 'x=7' },
      ],
    });
    expect(made.lesson.manipLabelMode).toBe('after');
    await expectClosedVerified(made.html);

    const t = openPacket(made.html);
    t.d.getElementById('learner-name').value = 'Eli';
    t.button('Start').click();

    // Item 1 (3x + 7 = 22): divBtn does NOT pre-print '÷ 3' in default 'after' mode
    expect(t.q('[data-bal-op="div"]').textContent).toBe('Split into equal groups');
    expect(t.q('[data-bal-custom-row]')).toBeTruthy();
    const opSel = t.q('[data-bal-custom-op]');
    const valIn = t.q('[data-bal-custom-val]');
    const applyBtn = t.q('[data-bal-custom-apply]');
    expect([...opSel.options].map((o) => o.value)).toEqual(['sub', 'add', 'div']);

    // Dividing while loose units remain gives clear non-spoiler feedback
    opSel.value = 'div';
    valIn.value = '3';
    applyBtn.click();
    expect(t.q('[data-bal-eq]').textContent).toBe('3x + 7 = 22');
    expect(t.q('[data-bal-custom-note]').hidden).toBe(false);
    expect(t.q('[data-bal-custom-note]').textContent).toContain('Loose unit weights remain');

    // Out-of-range value rejected cleanly
    opSel.value = 'sub';
    valIn.value = '25';
    applyBtn.click();
    expect(t.q('[data-bal-custom-note]').textContent).toContain('1 to 20');

    // IME composition Enter guard: Enter while isComposing=true MUST NOT apply custom step
    opSel.value = 'sub';
    valIn.value = '7';
    valIn.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true }));
    expect(t.q('[data-bal-eq]').textContent).toBe('3x + 7 = 22');

    // Apply - 7 via Enter key -> 3x = 15!
    valIn.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(t.q('[data-bal-eq]').textContent).toBe('3x = 15');
    expect(t.q('[data-bal-custom-note]').hidden).toBe(true);

    // Uneven divisor (÷ 2 on 3x = 15) gives clear non-spoiler feedback (never spoils '3')
    opSel.value = 'div';
    valIn.value = '2';
    applyBtn.click();
    expect(t.q('[data-bal-eq]').textContent).toBe('3x = 15');
    expect(t.q('[data-bal-custom-note]').textContent).toContain('does not split both pans');
    expect(t.q('[data-bal-custom-note]').textContent).not.toContain('3');

    // Apply ÷ 3 via button -> x = 5!
    valIn.value = '3';
    applyBtn.click();
    expect(t.q('[data-bal-eq]').textContent).toBe('x = 5');
    expect(t.q('[data-bal-readout]').textContent).toContain('x is isolated');
    expect(t.qa('[data-bal-log] li')).toHaveLength(3);

    // Undo & re-apply verify history tracking
    t.q('[data-bal-undo]').click();
    expect(t.q('[data-bal-eq]').textContent).toBe('3x = 15');
    opSel.value = 'div';
    valIn.value = '3';
    applyBtn.click();
    expect(t.q('[data-bal-eq]').textContent).toBe('x = 5');

    t.q('[data-bal-x]').value = '5';
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-feedback]').textContent).toContain('Balanced');

    // Item 2 (initA === 1): custom op selector omits 'div'
    t.button('Next').click();
    expect([...t.q('[data-bal-custom-op]').options].map((o) => o.value)).toEqual(['sub', 'add']);
    t.q('[data-bal-custom-op]').value = 'sub';
    t.q('[data-bal-custom-val]').value = '4';
    t.q('[data-bal-custom-apply]').click();
    expect(t.q('[data-bal-eq]').textContent).toBe('x = 7');
  });

  it('shows ÷ curA in "always" mode and omits "x is isolated" clue in "never" and Check modes', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    opened.push(dom);
    const doc = dom.window.document;

    // 'always' mode shows divisor on divBtn & supports partial even division (4x = 12 -> ÷ 2 -> 2x = 6 -> ÷ 2 -> x = 3)
    const alwaysCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'always' } });
    M.ADAPTERS.manip_balance_scale.render({ id: 'ba1', a: 4, b: 0, c: 12 }, alwaysCtx);
    expect(alwaysCtx.root.querySelector('[data-bal-op="div"]').textContent).toBe('Split into 4 equal groups (\u00f7 4)');
    alwaysCtx.root.querySelector('[data-bal-custom-op]').value = 'div';
    alwaysCtx.root.querySelector('[data-bal-custom-val]').value = '2';
    alwaysCtx.root.querySelector('[data-bal-custom-apply]').click();
    expect(alwaysCtx.root.querySelector('[data-bal-eq]').textContent).toBe('2x = 6');
    expect(alwaysCtx.root.querySelector('[data-bal-op="div"]').textContent).toBe('Split into 2 equal groups (\u00f7 2)');
    alwaysCtx.root.querySelector('[data-bal-custom-val]').value = '2';
    alwaysCtx.root.querySelector('[data-bal-custom-apply]').click();
    expect(alwaysCtx.root.querySelector('[data-bal-eq]').textContent).toBe('x = 3');

    // Theme-safe CSS rules present for .bal-custom-row label, select, and input
    expect(M.EXTRA_CSS).toContain('.bal-custom-row label{margin:0;');
    expect(M.EXTRA_CSS).toContain('.bal-custom-row select,.bal-custom-row input{min-height:44px;font:inherit;');

    // Stale customNote clears cleanly on valid x submission AND on handle.reveal()
    const staleSubCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'after' } });
    M.ADAPTERS.manip_balance_scale.render({ id: 'bs-st1', a: 2, b: 4, c: 14 }, staleSubCtx);
    staleSubCtx.root.querySelector('[data-bal-custom-val]').value = '25';
    staleSubCtx.root.querySelector('[data-bal-custom-apply]').click();
    expect(staleSubCtx.root.querySelector('[data-bal-custom-note]').hidden).toBe(false);
    staleSubCtx.root.querySelector('[data-bal-x]').value = '5';
    staleSubCtx.root.querySelector('[data-mn-submit]').click();
    expect(staleSubCtx.root.querySelector('[data-bal-custom-note]').hidden).toBe(true);
    expect(staleSubCtx.root.querySelector('[data-bal-custom-note]').textContent).toBe('');

    const staleRevCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'after' } });
    const staleRevHandle = M.ADAPTERS.manip_balance_scale.render({ id: 'bs-st2', a: 3, b: 0, c: 15 }, staleRevCtx);
    staleRevCtx.root.querySelector('[data-bal-custom-op]').value = 'div';
    staleRevCtx.root.querySelector('[data-bal-custom-val]').value = '2';
    staleRevCtx.root.querySelector('[data-bal-custom-apply]').click();
    expect(staleRevCtx.root.querySelector('[data-bal-custom-note]').hidden).toBe(false);
    staleRevHandle.reveal();
    expect(staleRevCtx.root.querySelector('[data-bal-custom-note]').hidden).toBe(true);
    expect(staleRevCtx.root.querySelector('[data-bal-custom-note]').textContent).toBe('');

    // 'never' mode: neutral divBtn + omits 'x is isolated' readout clue
    const neverCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'never' } });
    M.ADAPTERS.manip_balance_scale.render({ id: 'bn1', a: 2, b: 4, c: 14 }, neverCtx);
    expect(neverCtx.root.querySelector('[data-bal-op="div"]').textContent).toBe('Split into equal groups');
    neverCtx.root.querySelector('[data-bal-custom-op]').value = 'sub';
    neverCtx.root.querySelector('[data-bal-custom-val]').value = '4';
    neverCtx.root.querySelector('[data-bal-custom-apply]').click();
    neverCtx.root.querySelector('[data-bal-op="div"]').click();
    expect(neverCtx.root.querySelector('[data-bal-eq]').textContent).toBe('x = 5');
    expect(neverCtx.root.querySelector('[data-bal-readout]').textContent).toBe('Scale balanced: x = 5');
    expect(neverCtx.root.querySelector('[data-bal-readout]').textContent).not.toContain('isolated');

    // ctx.check: neutral divBtn + omits 'x is isolated' readout clue
    const checkCtx = makeDirectCtx(doc, { check: true, extra: { manipLabelMode: 'always' } });
    M.ADAPTERS.manip_balance_scale.render({ id: 'bc1', a: 2, b: 0, c: 8 }, checkCtx);
    expect(checkCtx.root.querySelector('[data-bal-op="div"]').textContent).toBe('Split into equal groups');
    checkCtx.root.querySelector('[data-bal-op="div"]').click();
    expect(checkCtx.root.querySelector('[data-bal-readout]').textContent).toBe('Scale balanced: x = 4');
    expect(checkCtx.root.querySelector('[data-bal-readout]').textContent).not.toContain('isolated');
  });
});

// =============================================================================
// 5. Base-Ten Blocks (manip_base_ten)
// =============================================================================
describe('Anti-spoiler Base-Ten Blocks (manip_base_ten) — start-value delta tracker & hidden counts in never/check', () => {
  it('tracks manual +1/-1 changes separately from regrouping trades on start-value items without spoiling remaining total, and resets on Reset blocks', async () => {
    const made = M.buildManipulativePacket({
      loader: TH,
      activity: 'manip_base_ten',
      items: [
        { id: 'b10-sub', word: '42 - 17', prompt: 'Start at 42 and subtract 17.', start: { hundreds: 0, tens: 4, ones: 2 }, targetValue: 25, match: 'exact' },
        { id: 'b10-add', word: '47 + 26', prompt: 'Start at 47 and add 26.', start: { hundreds: 0, tens: 4, ones: 7 }, targetValue: 73, match: 'exact' },
        { id: 'b10-zero', word: '34', prompt: 'Build 34.', targetValue: 34, match: 'value' },
      ],
    });
    expect(made.lesson.manipLabelMode).toBe('after');
    await expectClosedVerified(made.html);

    const t = openPacket(made.html);
    t.d.getElementById('learner-name').value = 'Leo';
    t.button('Start').click();

    // Item 1 (42 - 17): start-value item renders [data-b10-delta]
    const deltaEl = t.q('[data-b10-delta]');
    expect(deltaEl).toBeTruthy();
    expect(deltaEl.textContent).toBe('Changes from start: none yet');

    // Break 1 ten -> 10 ones is a regrouping trade: MUST NOT alter delta!
    t.q('[data-b10-trade="t2o"]').click();
    expect(t.q('[data-b10-count="t"]').textContent).toBe('3');
    expect(t.q('[data-b10-count="o"]').textContent).toBe('12');
    expect(deltaEl.textContent).toBe('Changes from start: none yet');

    // Remove 1 ten and 7 ones -> delta reads 'Removed so far: 1 ten, 7 ones' without showing remaining total 25
    t.q('[data-b10-dec="t"]').click();
    for (let i = 0; i < 7; i++) t.q('[data-b10-dec="o"]').click();
    expect(deltaEl.textContent).toBe('Removed so far: 1 ten, 7 ones');
    expect(deltaEl.textContent).not.toContain('25');

    // Reset blocks clears delta back to none yet
    t.q('[data-b10-reset]').click();
    expect(deltaEl.textContent).toBe('Changes from start: none yet');

    // Re-solve 42 - 17 and submit
    t.q('[data-b10-trade="t2o"]').click();
    t.q('[data-b10-dec="t"]').click();
    for (let i = 0; i < 7; i++) t.q('[data-b10-dec="o"]').click();
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-feedback]').textContent).toContain('Right');

    // Item 2 (47 + 26): adding 2 tens + 6 ones and trading 10 ones -> 1 ten keeps 'Added so far: 2 tens, 6 ones'
    t.button('Next').click();
    for (let i = 0; i < 2; i++) t.q('[data-b10-inc="t"]').click();
    for (let i = 0; i < 6; i++) t.q('[data-b10-inc="o"]').click();
    t.q('[data-b10-trade="o2t"]').click();
    expect(t.q('[data-b10-delta]').textContent).toBe('Added so far: 2 tens, 6 ones');
    expect(t.q('[data-b10-delta]').textContent).not.toContain('73');
    t.q('[data-mn-submit]').click();

    // Item 3 (zero start): no [data-b10-delta] rendered
    t.button('Next').click();
    expect(t.q('[data-b10-delta]')).toBeNull();
  });

  it('hides numeric column count badges and shows non-numeric mat status in "never" and Check modes, while showing live totals in "always" mode', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    opened.push(dom);
    const doc = dom.window.document;

    // 'always' mode shows count badges & live total immediately
    const alwaysCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'always' } });
    M.ADAPTERS.manip_base_ten.render({ id: 'ba1', start: { hundreds: 0, tens: 3, ones: 4 }, targetValue: 34 }, alwaysCtx);
    expect(alwaysCtx.root.querySelector('[data-b10-count="t"]').hidden).toBe(false);
    expect(alwaysCtx.root.querySelector('[data-b10-count="t"]').textContent).toBe('3');
    expect(alwaysCtx.root.querySelector('[data-b10-readout]').textContent).toContain('Total shown: 34');

    // 'never' mode hides count badges, keeps visual block trays aria-hidden with exact blocks, and shows non-numeric status
    const neverCtx = makeDirectCtx(doc, { extra: { manipLabelMode: 'never' } });
    M.ADAPTERS.manip_base_ten.render({ id: 'bn1', start: { hundreds: 0, tens: 3, ones: 4 }, targetValue: 34 }, neverCtx);
    const counts = [...neverCtx.root.querySelectorAll('[data-b10-count]')];
    expect(counts).toHaveLength(3);
    expect(counts.every((el) => el.hidden === true && el.textContent === '')).toBe(true);
    expect(neverCtx.root.querySelector('[data-b10-tray="t"]').getAttribute('aria-hidden')).toBe('true');
    expect(neverCtx.root.querySelectorAll('[data-b10-tray="t"] .b10-rod')).toHaveLength(3);
    expect(neverCtx.root.querySelectorAll('[data-b10-tray="o"] .b10-cube')).toHaveLength(4);
    expect(neverCtx.root.querySelector('[data-b10-readout]').textContent).not.toMatch(/\d/);

    // Check mode hides count badges even if manipLabelMode: 'always'
    const checkCtx = makeDirectCtx(doc, { check: true, extra: { manipLabelMode: 'always' } });
    M.ADAPTERS.manip_base_ten.render({ id: 'bc1', start: { hundreds: 1, tens: 2, ones: 5 }, targetValue: 125 }, checkCtx);
    expect([...checkCtx.root.querySelectorAll('[data-b10-count]')].every((el) => el.hidden === true && el.textContent === '')).toBe(true);
    expect(checkCtx.root.querySelector('[data-b10-readout]').textContent).not.toMatch(/\d/);
  });
});

// =============================================================================
// 6. Unified Maker UI (#f-manip-labels) — persistence, dynamic hints, probe forcing, reopen
// =============================================================================
describe('Maker UI (#f-manip-labels) — all 5 activities, dynamic helper text, persistence, probe forcing & reopen', () => {
  it('shows #f-manip-labels for the 5 non-fraction manipulatives with activity-specific hints, keeps #f-frac-labels for Fraction Bars, persists, forces never in probe, and round-trips HTML', async () => {
    const { w, d, $, blobs } = mountMaker();

    // Default activity is manip_base_ten -> #manip-labels-field visible, #frac-labels-field hidden
    expect($('frac-labels-field').hidden).toBe(true);
    expect($('manip-labels-field').hidden).toBe(false);
    $('next-1').click();

    const sel = $('f-manip-labels');
    expect(sel).toBeTruthy();
    expect(sel.disabled).toBe(false);
    expect(sel.value).toBe('after');
    expect([...sel.options].map((o) => [o.value, o.textContent.trim()])).toEqual([
      ['after', 'Let students try first (default)'],
      ['always', 'Show while solving'],
      ['never', 'Keep hidden'],
    ]);
    expect($('supports-now').textContent).toContain('Extra labels · Let students try first');

    // Verify dynamic activity-specific helper text differs cleanly across all 5 activities
    const seenHints = new Map();
    const fiveActs = ['manip_base_ten', 'manip_number_line', 'manip_balance_scale', 'manip_clock', 'manip_area_model'];
    $('back-2').click();
    for (const act of fiveActs) {
      const radio = d.querySelector(`input[name="activity"][value="${act}"]`);
      radio.checked = true;
      radio.dispatchEvent(new w.Event('change'));
      expect($('manip-labels-field').hidden, act).toBe(false);
      expect($('frac-labels-field').hidden, act).toBe(true);
      const hintTxt = $('manip-labels-hint').textContent.trim();
      expect(hintTxt.length, act).toBeGreaterThan(20);
      seenHints.set(act, hintTxt);
    }
    expect(new Set(seenHints.values()).size).toBe(5);

    // Switch to Fraction Bars -> #f-frac-labels shown, #f-manip-labels hidden
    const fbRadio = d.querySelector('input[name="activity"][value="manip_fraction_bars"]');
    fbRadio.checked = true;
    fbRadio.dispatchEvent(new w.Event('change'));
    expect($('frac-labels-field').hidden).toBe(false);
    expect($('manip-labels-field').hidden).toBe(true);

    // Switch to Clock, pick 'always' -> persists in localStorage, summary, and built HTML
    const clkRadio = d.querySelector('input[name="activity"][value="manip_clock"]');
    clkRadio.checked = true;
    clkRadio.dispatchEvent(new w.Event('change'));
    $('next-1').click();
    sel.value = 'always';
    sel.dispatchEvent(new w.Event('change'));
    expect($('supports-now').textContent).toContain('Extra labels · Show while solving');
    const key = 'alloflow-packets-teacher-draft/1/manipulatives';
    const stored = JSON.parse(w.localStorage.getItem(key)).lesson;
    expect(stored.manipLabelMode).toBe('always');

    $('next-2').click();
    expect($('summary-rows').textContent).toContain('Extra labels');
    expect($('summary-rows').textContent).toContain('Show while solving');

    const beforeSave = blobs.length;
    $('save').click();
    expect(blobs.length).toBe(beforeSave + 1);
    const alwaysHtml = await blobs.at(-1).text();
    await expectClosedVerified(alwaysHtml);
    const reopenedAlways = M.readManipulativePacket(alwaysHtml, V);
    expect(reopenedAlways.ok).toBe(true);
    expect(reopenedAlways.activity).toBe('manip_clock');
    expect(reopenedAlways.manipLabelMode).toBe('always');

    // Fresh reload restores saved 'always' mode
    const seed = { [key]: w.localStorage.getItem(key) };
    const m2 = mountMaker(seed);
    m2.$('next-1').click();
    expect(m2.$('manip-labels-field').hidden).toBe(false);
    expect(m2.$('f-manip-labels').value).toBe('always');

    // Switch to Check (probe) mode -> forced 'never', disabled, Check hint shown, exported HTML forces 'never'
    m2.$('back-2').click();
    const probeRadio = m2.d.querySelector('input[name="mode"][value="probe"]');
    probeRadio.checked = true;
    probeRadio.dispatchEvent(new m2.w.Event('change'));
    m2.$('next-1').click();
    expect(m2.$('f-manip-labels').value).toBe('never');
    expect(m2.$('f-manip-labels').disabled).toBe(true);
    expect(m2.$('manip-labels-hint').textContent).toContain('Check mode');
    expect(m2.$('supports-now').textContent).toContain('Extra labels · Hidden in Check');

    m2.$('next-2').click();
    const beforeCheckSave = m2.blobs.length;
    m2.$('save').click();
    expect(m2.blobs.length).toBe(beforeCheckSave + 1);
    const checkHtml = await m2.blobs.at(-1).text();
    await expectClosedVerified(checkHtml);
    expect(M.readManipulativePacket(checkHtml, V).manipLabelMode).toBe('never');

    // Switching back to Practice restores 'always'
    m2.$('back-3').click();
    m2.$('back-2').click();
    const pracRadio = m2.d.querySelector('input[name="mode"][value="practice"]');
    pracRadio.checked = true;
    pracRadio.dispatchEvent(new m2.w.Event('change'));
    expect(m2.$('f-manip-labels').disabled).toBe(false);
    expect(m2.$('f-manip-labels').value).toBe('always');

    // UI reopen via #reopen-file loads a saved 'never' Area Model packet and updates #f-manip-labels to 'never'
    const neverAmMade = M.buildManipulativePacket({
      loader: TH,
      activity: 'manip_area_model',
      manipLabelMode: 'never',
    });
    const reopenFile = new m2.w.File([neverAmMade.html], 'area-assess.html', { type: 'text/html' });
    Object.defineProperty(m2.$('reopen-file'), 'files', { configurable: true, value: [reopenFile] });
    m2.$('reopen-file').dispatchEvent(new m2.w.Event('change'));
    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(m2.$('manip-labels-field').hidden).toBe(false);
    expect(m2.$('f-manip-labels').value).toBe('never');
    expect(m2.$('manip-labels-hint').textContent).toContain('partial-product');
  });

  it('keeps packets-manipulatives.html CSP, noscript, proof fold, script/file count, and zero-inline-style invariants intact', () => {
    const html = read('packets-manipulatives.html');
    expect(html).toContain("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).toContain('<noscript>');
    expect(html).toContain('<details class="proof">');
    expect(html).toContain('<span id="file-count">sixteen</span>');
    expect(html).not.toMatch(/\sstyle\s*=/i);
    expect(html).not.toMatch(/\son[a-z]+\s*=/i);
    const doc = new JSDOM(html).window.document;
    expect(doc.querySelectorAll('script[src]')).toHaveLength(11);
    expect(doc.querySelector('script[src="packets_teacher_drafts.js"]')).toBeTruthy();
    expect(doc.getElementById('f-manip-labels')).toBeTruthy();
    expect(doc.getElementById('f-frac-labels')).toBeTruthy();
  });
});
