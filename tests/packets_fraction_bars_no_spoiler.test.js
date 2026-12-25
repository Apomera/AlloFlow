// Focused tests for Math Packets Fraction Bars anti-spoiler & progressive CRA scaffolding:
// - fractionLabelMode ('after' default | 'always' scaffolded | 'never' assessment/check)
// - Non-answer startDenom across frac_equiv_g4 & frac_compare_add_g5 (+ parseItemsText)
// - Compare mode interactive blank-to-shade student test bars -> verified visual proof on check/retry/reveal
// - packets-manipulatives.html & packets-manipulatives.js teacher control, persistence, summary, probe forcing, and reopen round-trip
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
const SB = require(path.join(ROOT, 'packets_station_bilingual.js'));
const Q = require(path.join(ROOT, 'packets_qr_crypto.js'));
const ZIP = require(path.join(ROOT, 'packets_zip.js'));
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
    url: 'https://alloflow.local/fraction-bars-cra.html',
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
    return `blob:https://packets.test/fb-cra-${++seq}`;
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

describe('Fraction Bars Progressive CRA — Starter startDenom anti-spoiler', () => {
  it('does not pre-select the solution or common denominator in frac_equiv_g4 and frac_compare_add_g5 starter sets', () => {
    const eqSet = M.findStarter('frac_equiv_g4');
    const byEqId = Object.fromEntries([...eqSet.items, ...eqSet.stretchItems].map((it) => [it.id, it]));
    expect(byEqId['fe-1'].startDenom).toBe(2);
    expect(byEqId['fe-1'].forbidDenom).toBe(2);
    expect(byEqId['fe-2'].startDenom).toBe(3);
    expect(byEqId['fe-2'].forbidDenom).toBe(3);
    expect(byEqId['fe-3'].startDenom).toBe(4);
    expect(byEqId['fe-3'].forbidDenom).toBe(4);
    expect(byEqId['fe-4'].startDenom).toBe(3);
    expect(byEqId['fe-4'].forbidDenom).toBe(3);
    expect(byEqId['fe-st1'].startDenom).toBe(6);
    expect(byEqId['fe-st1'].startDenom).not.toBe(byEqId['fe-st1'].targetDen);

    const cmpAddSet = M.findStarter('frac_compare_add_g5');
    const byCaId = Object.fromEntries([...cmpAddSet.items, ...cmpAddSet.stretchItems].map((it) => [it.id, it]));
    expect(byCaId['fc-3'].startDenom).toBe(2);
    expect(byCaId['fc-3'].startDenom).not.toBe(byCaId['fc-3'].targetDen);
    expect(byCaId['fc-4'].startDenom).toBe(3);
    expect(byCaId['fc-4'].startDenom).not.toBe(byCaId['fc-4'].targetDen);
    expect(byCaId['fc-st1'].startDenom).toBe(4);
    expect(byCaId['fc-st1'].startDenom).not.toBe(byCaId['fc-st1'].targetDen);

    // parseItemsText avoids both forbidDenom and equivalent multiples for equiv, and starts on first addend denom for add
    const parsedEq = M.parseItemsText('manip_fraction_bars', 'equiv | 1/2 | Build equivalent to 1/2 | 1/2');
    expect(parsedEq[0].forbidDenom).toBe(2);
    expect(parsedEq[0].startDenom).toBe(3);
    const parsedAdd = M.parseItemsText('manip_fraction_bars', 'add | 3/4 | Combine 1/2 and 1/4 | 1/2+1/4');
    expect(parsedAdd[0].startDenom).toBe(2);
  });
});

describe('Fraction Bars Progressive CRA — after (default), always (scaffolded), and never/check modes', () => {
  it('hides 1/d labels and Shaded n/d readout pre-solve in default "after" mode, then reveals on check (right or retry) and on reveal()', async () => {
    const made = M.buildManipulativePacket({
      loader: TH,
      activity: 'manip_fraction_bars',
      starterId: 'frac_equiv_g4',
    });
    expect(made.lesson.fractionLabelMode).toBe('after');
    await expectClosedVerified(made.html);

    const t = openPacket(made.html);
    t.d.getElementById('learner-name').value = 'Maya';
    t.button('Start').click();

    // Item 1 (fe-1: equiv to 1/2, startDenom 2, forbidDenom 2) — pre-solve checks
    const wrap = t.q('[data-manip="fraction_bars"]');
    expect(wrap.getAttribute('data-fb-label-mode')).toBe('after');
    expect(wrap.getAttribute('data-fb-labels')).toBe('hidden');

    // Interactive bar cells & reference bar cells are unlabeled equal partitions with neutral aria-label
    const workParts = t.qa('[data-fb-part]');
    expect(workParts).toHaveLength(2);
    expect(workParts.every((p) => p.textContent === '')).toBe(true);
    expect(workParts[0].getAttribute('aria-label')).toBe('Part 1 of 2, unshaded');
    const refParts = t.qa('[data-fb-ref] .fb-part-static');
    expect(refParts).toHaveLength(2);
    expect(refParts.every((p) => p.textContent === '')).toBe(true);

    // Denominator buttons show partition counts (not 1/d) while preserving data-fb-denom
    expect(t.q('[data-fb-denom="2"]').textContent).toBe('2 parts');
    expect(t.q('[data-fb-denom="4"]').textContent).toBe('4 parts');
    expect(t.q('[data-fb-denom="6"]').textContent).toBe('6 parts');

    // Pre-solve readout is a non-spoiler prompt (never Shaded: n/d)
    expect(t.q('[data-fb-readout]').textContent).not.toMatch(/Shaded:|1\/2|0\/2|\d+\/\d+/);
    expect(t.q('[data-fb-readout]').textContent).toContain('Choose a bar size');

    // Tapping a part before checking keeps labels hidden and readout non-spoiler
    t.q('[data-fb-part="0"]').click();
    expect(t.q('[data-fb-part="0"]').textContent).toBe('');
    expect(t.q('[data-fb-part="0"]').getAttribute('aria-label')).toBe('Part 1 of 2, shaded');
    expect(t.q('[data-fb-readout]').textContent).not.toMatch(/Shaded:|1\/2|\d+\/\d+/);

    // Wrong retry on forbidDenom (1/2 on 2-part bar) reveals 1/d labels, symbolic readout, and alignment guide!
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-feedback]').textContent).toContain('different bar size');
    expect(wrap.getAttribute('data-fb-labels')).toBe('shown');
    expect(t.q('[data-fb-denom="6"]').textContent).toBe('1/6');
    expect(t.q('[data-fb-part="0"]').textContent).toBe('1/2');
    expect(t.qa('[data-fb-ref] .fb-part-static').every((p) => p.textContent === '1/2')).toBe(true);
    expect(t.q('[data-fb-readout]').textContent).toContain('Shaded: 1/2 (1 of 2 equal parts)');
    expect(t.q('[data-fb-align-guide]')).toBeTruthy();

    // Switch to sixths and submit valid equivalent 3/6 -> stays revealed and keeps winning 3/6 bar
    t.q('[data-fb-denom="6"]').click();
    t.q('[data-fb-part="0"]').click();
    t.q('[data-fb-part="1"]').click();
    t.q('[data-fb-part="2"]').click();
    expect(t.q('[data-fb-readout]').textContent).toContain('Shaded: 3/6 (3 of 6 equal parts)');
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-feedback]').textContent).toContain('Right');
    expect(t.q('[data-fb-readout]').textContent).toContain('Shaded: 3/6 (3 of 6 equal parts)');
    expect(t.qa('[data-fb-part]')).toHaveLength(6);
    expect(t.qa('[data-fb-part]').every((p) => p.textContent === '1/6')).toBe(true);

    // Item 2 (fe-2: equiv to 1/3, startDenom 3) — first-try right answer also reveals labels & readout
    t.button('Next').click();
    expect(t.q('[data-manip="fraction_bars"]').getAttribute('data-fb-labels')).toBe('hidden');
    expect(t.q('[data-fb-denom="6"]').textContent).toBe('6 parts');
    t.q('[data-fb-denom="6"]').click();
    t.q('[data-fb-part="0"]').click();
    t.q('[data-fb-part="1"]').click();
    expect(t.q('[data-fb-part="0"]').textContent).toBe('');
    expect(t.q('[data-fb-readout]').textContent).not.toMatch(/2\/6|Shaded:/);
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-feedback]').textContent).toContain('Right');
    expect(t.q('[data-fb-part="0"]').textContent).toBe('1/6');
    expect(t.q('[data-fb-denom="6"]').textContent).toBe('1/6');
    expect(t.q('[data-fb-readout]').textContent).toContain('Shaded: 2/6 (2 of 6 equal parts)');

    // Direct handle.reveal() test in 'after' mode (also checks ctx.lesson.fractionLabelMode resolution)
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    opened.push(dom);
    const dCtx = makeDirectCtx(dom.window.document, {
      extra: { lesson: { fractionLabelMode: 'after' } },
    });
    const handle = M.ADAPTERS.manip_fraction_bars.render(
      { id: 'rev-1', task: 'build', targetNum: 3, targetDen: 4, denominators: [2, 4, 8], startDenom: 2 },
      dCtx,
    );
    expect(dCtx.root.querySelector('[data-fb-denom="4"]').textContent).toBe('4 parts');
    expect(dCtx.root.querySelector('[data-fb-part="0"]').textContent).toBe('');
    handle.reveal();
    expect(dCtx.root.querySelector('[data-fb-denom="4"]').textContent).toBe('1/4');
    expect(dCtx.root.querySelector('[data-fb-part="0"]').textContent).toBe('1/4');
    expect(dCtx.root.querySelector('[data-fb-readout]').textContent).toContain('Shaded: 3/4 (3 of 4 equal parts)');

    // UI-parsed equiv item (target: '1/2' with forbidDenom: 2) falls back to non-forbidden equivalent denominator on reveal(false)
    const parsedEqForReveal = M.parseItemsText('manip_fraction_bars', 'equiv | 1/2 | Build equiv to 1/2 | 1/2')[0];
    expect(parsedEqForReveal.target).toBe('1/2');
    expect(parsedEqForReveal.forbidDenom).toBe(2);
    const revCtx = makeDirectCtx(dom.window.document);
    const revHandle = M.ADAPTERS.manip_fraction_bars.render(parsedEqForReveal, revCtx);
    revHandle.reveal(false);
    expect(revCtx.root.querySelectorAll('[data-fb-part]')).toHaveLength(4);
    expect(revCtx.root.querySelectorAll('[data-fb-part][aria-pressed="true"]')).toHaveLength(2);
    expect(revCtx.root.querySelector('[data-fb-readout]').textContent).toContain('Shaded: 2/4 (2 of 4 equal parts)');
  });

  it('supports interactive blank-to-shade student test bars in Compare "after" mode, then reveals verified visual proof on check/retry', async () => {
    const made = M.buildManipulativePacket({
      loader: TH,
      activity: 'manip_fraction_bars',
      starterId: 'frac_compare_add_g5',
    });
    await expectClosedVerified(made.html);

    const t = openPacket(made.html);
    t.d.getElementById('learner-name').value = 'Noah';
    t.button('Start').click();

    // Item 1 (fc-1: 2/3 ? 3/6) — interactive blank test bars (3 parts and 6 parts) with Bar 1 (left) / Bar 2 (right) cues
    expect(t.q('[data-fb-compare-bars]').getAttribute('data-fb-compare-bars')).toBe('interactive');
    expect(t.qa('[data-fb-ref]')).toHaveLength(0);
    expect(t.qa('.fb-on')).toHaveLength(0);
    expect(t.qa('[data-fb-test-bar]')).toHaveLength(2);
    expect(t.q('[data-fb-test-bar="0"]').getAttribute('data-fb-bar-side')).toBe('left');
    expect(t.q('[data-fb-test-bar="1"]').getAttribute('data-fb-bar-side')).toBe('right');
    expect(t.q('[data-fb-side="left"]').textContent).toBe('Bar 1 (left)');
    expect(t.q('[data-fb-side="right"]').textContent).toBe('Bar 2 (right)');
    expect(t.qa('[data-fb-test-strip="0"] [data-fb-test-part]')).toHaveLength(3);
    expect(t.qa('[data-fb-test-strip="1"] [data-fb-test-part]')).toHaveLength(6);
    expect(t.qa('[data-fb-test-part]').every((p) => p.textContent === '' && p.getAttribute('aria-pressed') === 'false')).toBe(true);

    // Inline comparison equation display [ 2/3 ] [ ? ] [ 3/6 ] with strict <, =, > buttons + plain-English sub-labels
    expect(t.q('[data-fb-cmp-equation]')).toBeTruthy();
    expect(t.q('[data-fb-eq-left]').textContent).toBe('2/3');
    expect(t.q('[data-fb-eq-right]').textContent).toBe('3/6');
    expect(t.q('[data-fb-eq-slot]').textContent).toBe('?');
    expect(t.q('[data-fb-eq-slot]').getAttribute('data-filled')).toBe('false');
    const cmpBtns = t.qa('[data-fb-cmp]');
    expect(cmpBtns.map((b) => b.getAttribute('data-fb-cmp'))).toEqual(['<', '=', '>']);
    expect(cmpBtns.map((b) => b.querySelector('.fb-cmp-word').textContent)).toEqual(['less than', 'equal to', 'greater than']);

    // Student can optionally tap test bar parts to model visually with focus retention + ArrowRight/ArrowLeft navigation, and clear them
    const tp0 = t.q('[data-fb-test-part="0-0"]');
    tp0.focus();
    tp0.click();
    expect(t.d.activeElement && t.d.activeElement.getAttribute('data-fb-test-part')).toBe('0-0');
    t.d.activeElement.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(t.d.activeElement && t.d.activeElement.getAttribute('data-fb-test-part')).toBe('0-1');
    t.d.activeElement.click();
    expect(t.d.activeElement && t.d.activeElement.getAttribute('data-fb-test-part')).toBe('0-1');
    t.d.activeElement.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(t.d.activeElement && t.d.activeElement.getAttribute('data-fb-test-part')).toBe('0-0');
    expect(t.qa('[data-fb-test-strip="0"] [aria-pressed="true"]')).toHaveLength(2);
    t.q('[data-fb-clear]').click();
    expect(t.qa('[data-fb-test-strip="0"] [aria-pressed="true"]')).toHaveLength(0);

    // Submitting without choosing <, =, > shows validation prompt and does NOT prematurely reveal proof bars
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-feedback]').textContent).toContain('Choose <, =, or > first.');
    expect(t.q('[data-fb-compare-bars]').getAttribute('data-fb-compare-bars')).toBe('interactive');
    expect(t.qa('[data-fb-ref]')).toHaveLength(0);

    // Selecting < updates equation slot live and produces full left-to-right math sentence readout
    t.q('[data-fb-cmp="<"]').click();
    expect(t.q('[data-fb-eq-slot]').textContent).toBe('<');
    expect(t.q('[data-fb-eq-slot]').getAttribute('data-filled')).toBe('true');
    expect(t.q('[data-fb-readout]').textContent).toBe('2/3 is less than 3/6 (2/3 < 3/6)');

    // Wrong retry (<) reveals verified pre-shaded + labeled comparison bars with Bar 1 (left) / Bar 2 (right) proof!
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-feedback]').textContent).toContain('smaller pieces');
    expect(t.q('[data-fb-compare-bars]').getAttribute('data-fb-compare-bars')).toBe('proof');
    expect(t.qa('[data-fb-test-bar]')).toHaveLength(0);
    expect(t.qa('[data-fb-ref]')).toHaveLength(2);
    expect(t.qa('[data-fb-ref]')[0].getAttribute('data-fb-bar-side')).toBe('left');
    expect(t.qa('[data-fb-ref]')[1].getAttribute('data-fb-bar-side')).toBe('right');
    expect(t.qa('[data-fb-ref]')[0].querySelectorAll('.fb-on')).toHaveLength(2);
    expect(t.qa('[data-fb-ref]')[1].querySelectorAll('.fb-on')).toHaveLength(3);
    expect(t.qa('[data-fb-ref]')[0].querySelector('.fb-part-static').textContent).toBe('1/3');
    expect(t.qa('[data-fb-ref]')[1].querySelector('.fb-part-static').textContent).toBe('1/6');

    // Correct retry (>) updates equation slot & math sentence readout and finishes Item 1
    t.q('[data-fb-cmp=">"]').click();
    expect(t.q('[data-fb-eq-slot]').textContent).toBe('>');
    expect(t.q('[data-fb-readout]').textContent).toBe('2/3 is greater than 3/6 (2/3 > 3/6)');
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-feedback]').textContent).toContain('Right');

    // Item 2 (fc-2: 2/4 ? 4/8) — modeling on test bars is optional; direct submit (=) works and shows proof
    t.button('Next').click();
    expect(t.q('[data-fb-compare-bars]').getAttribute('data-fb-compare-bars')).toBe('interactive');
    t.q('[data-fb-cmp="="]').click();
    expect(t.q('[data-fb-readout]').textContent).toBe('2/4 is equal to 4/8 (2/4 = 4/8)');
    t.q('[data-mn-submit]').click();
    expect(t.q('[data-feedback]').textContent).toContain('Right');
    expect(t.q('[data-fb-compare-bars]').getAttribute('data-fb-compare-bars')).toBe('proof');
    expect(t.qa('[data-fb-ref]')[0].querySelectorAll('.fb-on')).toHaveLength(2);
    expect(t.qa('[data-fb-ref]')[1].querySelectorAll('.fb-on')).toHaveLength(4);
    expect(t.qa('[data-fb-ref]')[0].querySelector('.fb-part-static').textContent).toBe('1/4');
    expect(t.qa('[data-fb-ref]')[1].querySelector('.fb-part-static').textContent).toBe('1/8');
  });

  it('shows 1/d labels, live Shaded readout, and pre-shaded comparison bars immediately in "always" (Scaffolded) mode', async () => {
    const made = M.buildManipulativePacket({
      loader: TH,
      activity: 'manip_fraction_bars',
      starterId: 'frac_compare_add_g5',
      fractionLabelMode: 'always',
    });
    expect(made.lesson.fractionLabelMode).toBe('always');
    await expectClosedVerified(made.html);
    const reopened = M.readManipulativePacket(made.html, V);
    expect(reopened.ok).toBe(true);
    expect(reopened.fractionLabelMode).toBe('always');

    const t = openPacket(made.html);
    t.d.getElementById('learner-name').value = 'Zoe';
    t.button('Start').click();

    // Item 1 (compare): pre-shaded + labeled comparison bars visible upfront
    expect(t.q('[data-manip="fraction_bars"]').getAttribute('data-fb-label-mode')).toBe('always');
    expect(t.q('[data-fb-compare-bars]').getAttribute('data-fb-compare-bars')).toBe('proof');
    expect(t.qa('[data-fb-ref]')).toHaveLength(2);
    expect(t.qa('[data-fb-ref]')[0].querySelectorAll('.fb-on')).toHaveLength(2);
    expect(t.qa('[data-fb-ref]')[0].querySelector('.fb-part-static').textContent).toBe('1/3');
    expect(t.qa('[data-fb-test-bar]')).toHaveLength(0);

    // Advance to Item 3 (add 1/2 + 1/4, startDenom 2)
    t.q('[data-fb-cmp=">"]').click();
    t.q('[data-mn-submit]').click();
    t.button('Next').click();
    t.q('[data-fb-cmp="="]').click();
    t.q('[data-mn-submit]').click();
    t.button('Next').click();

    expect(t.q('[data-fb-denom="2"]').textContent).toBe('1/2');
    expect(t.q('[data-fb-denom="4"]').textContent).toBe('1/4');
    expect(t.q('[data-fb-part="0"]').textContent).toBe('1/2');
    expect(t.q('[data-fb-readout]').textContent).toContain('Shaded: 0/2 (0 of 2 equal parts)');
    t.q('[data-fb-denom="4"]').click();
    t.q('[data-fb-part="0"]').click();
    expect(t.q('[data-fb-part="0"]').textContent).toBe('1/4');
    expect(t.q('[data-fb-readout]').textContent).toContain('Shaded: 1/4 (1 of 4 equal parts)');
  });

  it('keeps labels, live symbolic readout, and pre-shaded comparison bars hidden throughout in "never" and Check/probe (ctx.check) modes', async () => {
    // 1. Practice packet with fractionLabelMode: 'never' (Assessment)
    const assessMade = M.buildManipulativePacket({
      loader: TH,
      activity: 'manip_fraction_bars',
      starterId: 'frac_compare_add_g5',
      fractionLabelMode: 'never',
    });
    expect(assessMade.lesson.fractionLabelMode).toBe('never');
    await expectClosedVerified(assessMade.html);

    const ta = openPacket(assessMade.html);
    ta.d.getElementById('learner-name').value = 'Eli';
    ta.button('Start').click();

    // Compare item: hides pre-shaded reference bars before AND after submit, and retry copy avoids mentioning hidden bars
    expect(ta.q('[data-fb-compare-bars]').hidden).toBe(true);
    expect(ta.qa('[data-fb-ref]')).toHaveLength(0);
    expect(ta.qa('.fb-on')).toHaveLength(0);
    ta.q('[data-fb-cmp="<"]').click();
    ta.q('[data-mn-submit]').click();
    expect(ta.q('[data-feedback]').textContent).toContain('size of both fractions');
    expect(ta.q('[data-feedback]').textContent).not.toMatch(/shaded lengths|both bars/i);
    expect(ta.qa('[data-fb-ref]')).toHaveLength(0);
    ta.q('[data-fb-cmp=">"]').click();
    ta.q('[data-mn-submit]').click();
    expect(ta.qa('[data-fb-ref]')).toHaveLength(0);

    // Advance to Item 3 (add 1/2 + 1/4): stays unlabeled before AND after submit
    ta.button('Next').click();
    ta.q('[data-fb-cmp="="]').click();
    ta.q('[data-mn-submit]').click();
    ta.button('Next').click();
    expect(ta.q('[data-fb-denom="4"]').textContent).toBe('4 parts');
    expect(ta.q('[data-fb-part="0"]').textContent).toBe('');
    expect(ta.q('[data-fb-readout]').textContent).not.toMatch(/Shaded:|\d+\/\d+/);
    ta.q('[data-fb-denom="4"]').click();
    ta.q('[data-fb-part="0"]').click();
    ta.q('[data-fb-part="1"]').click();
    ta.q('[data-fb-part="2"]').click();
    ta.q('[data-mn-submit]').click();
    expect(ta.q('[data-fb-denom="4"]').textContent).toBe('4 parts');
    expect(ta.qa('[data-fb-part]').every((p) => p.textContent === '')).toBe(true);
    expect(ta.q('[data-fb-readout]').textContent).not.toMatch(/Shaded:|\d+\/\d+/);

    // 2. Check / probe mode forces 'never' even if caller passes fractionLabelMode: 'always'
    const checkMade = M.buildManipulativePacket({
      loader: TH,
      activity: 'manip_fraction_bars',
      starterId: 'frac_compare_add_g5',
      mode: 'probe',
      fractionLabelMode: 'always',
    });
    expect(checkMade.lesson.fractionLabelMode).toBe('never');
    await expectClosedVerified(checkMade.html);

    const tc = openPacket(checkMade.html);
    tc.d.getElementById('learner-name').value = 'Samira';
    tc.button('Next').click();
    tc.q('[data-check-begin]').click();
    // Item 1 (compare): no pre-shaded reference bars, inline equation present, Check hides English word sub-labels on < = >
    expect(tc.q('[data-manip="fraction_bars"]').getAttribute('data-fb-label-mode')).toBe('never');
    expect(tc.qa('[data-fb-ref]')).toHaveLength(0);
    expect(tc.qa('.fb-on')).toHaveLength(0);
    expect(tc.q('[data-fb-cmp-equation]')).toBeTruthy();
    expect(tc.q('[data-fb-eq-left]').textContent).toBe('2/3');
    expect(tc.q('[data-fb-eq-right]').textContent).toBe('3/6');
    expect(tc.qa('.fb-cmp-word')).toHaveLength(0);
    tc.tick(400);
    tc.q('[data-fb-cmp=">"]').click();
    expect(tc.q('[data-fb-eq-slot]').textContent).toBe('>');
    expect(tc.q('[data-fb-readout]').textContent).toBe('2/3 > 3/6');
    tc.q('[data-mn-submit]').click();
    // Item 2 (compare)
    tc.tick(400);
    tc.q('[data-fb-cmp="="]').click();
    tc.q('[data-mn-submit]').click();
    // Item 3 (add): unlabeled parts & partition-count buttons
    expect(tc.q('[data-fb-denom="4"]').textContent).toBe('4 parts');
    expect(tc.qa('[data-fb-part]').every((p) => p.textContent === '')).toBe(true);
    expect(tc.q('[data-fb-readout]').textContent).not.toMatch(/Shaded:|\d+\/\d+/);

    // Direct render check: ctx.check overrides item.fractionLabelMode: 'always'
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    opened.push(dom);
    const cCtx = makeDirectCtx(dom.window.document, { check: true, extra: { fractionLabelMode: 'always' } });
    M.ADAPTERS.manip_fraction_bars.render(
      { id: 'ck-ovr', task: 'build', fractionLabelMode: 'always', targetNum: 1, targetDen: 2, denominators: [2, 4], startDenom: 2 },
      cCtx,
    );
    expect(cCtx.root.querySelector('[data-manip="fraction_bars"]').getAttribute('data-fb-label-mode')).toBe('never');
    expect(cCtx.root.querySelector('[data-fb-part="0"]').textContent).toBe('');
    expect(cCtx.root.querySelector('[data-fb-denom="4"]').textContent).toBe('4 parts');
  });
});

describe('Maker UI (packets-manipulatives.html / .js) — Fraction bar labels control, persistence, summary, probe forcing & reopen', () => {
  it('shows #f-frac-labels only for Fraction Bars, persists selection, reflects in supports summary, forces never in probe, and round-trips built HTML', async () => {
    const { w, d, $, blobs } = mountMaker();

    // Default activity is manip_base_ten -> control stays hidden and summary does not mention fraction labels
    expect($('frac-labels-field').hidden).toBe(true);
    $('next-1').click();
    expect($('frac-labels-field').hidden).toBe(true);
    expect($('supports-now').textContent).not.toContain('Fraction labels');

    // Switch back to Step 1 and pick Fraction Bars starter
    $('back-2').click();
    d.querySelector('[data-starter-id="frac_equiv_g4"]').click();
    expect($('frac-labels-field').hidden).toBe(false);
    $('next-1').click();

    const sel = $('f-frac-labels');
    expect(sel).toBeTruthy();
    expect(sel.disabled).toBe(false);
    expect(sel.value).toBe('after');
    expect([...sel.options].map((o) => [o.value, o.textContent.trim()])).toEqual([
      ['after', 'Reveal after solving (Default)'],
      ['always', 'Show while solving (Scaffolded)'],
      ['never', 'Keep hidden (Assessment)'],
    ]);
    expect($('supports-now').textContent).toContain('Fraction labels: Reveal after solving');

    // Change to Scaffolded ('always') -> updates summary, localStorage, Step 3 summary, and exported HTML
    sel.value = 'always';
    sel.dispatchEvent(new w.Event('change'));
    expect($('supports-now').textContent).toContain('Fraction labels: Show while solving');
    const stored = JSON.parse(w.localStorage.getItem('alloflow-packets-manipulatives/1'));
    expect(stored.fractionLabelMode).toBe('always');

    // Build Step 3 packet & inspect exported HTML + Step 3 summary + paper math mat
    $('next-2').click();
    expect($('summary-rows').textContent).toContain('Fraction bar labels');
    expect($('summary-rows').textContent).toContain('Show while solving (Scaffolded)');
    // Paper math mat for fe-1 (forbidDenom 2, startDenom 2) still prints a valid 4-part bar (not forbidden 2-part)
    expect($('paper-manip-sheet').textContent).toContain('Shade your fraction (4 equal parts):');

    const beforeSave = blobs.length;
    $('save').click();
    expect(blobs.length).toBe(beforeSave + 1);
    const alwaysHtml = await blobs.at(-1).text();
    await expectClosedVerified(alwaysHtml);
    const reopenedAlways = M.readManipulativePacket(alwaysHtml, V);
    expect(reopenedAlways.ok).toBe(true);
    expect(reopenedAlways.fractionLabelMode).toBe('always');

    // Verify persistence across fresh page reload using saved localStorage
    const reloadSeed = { 'alloflow-packets-manipulatives/1': w.localStorage.getItem('alloflow-packets-manipulatives/1') };
    const m2 = mountMaker(reloadSeed);
    m2.$('next-1').click();
    expect(m2.$('frac-labels-field').hidden).toBe(false);
    expect(m2.$('f-frac-labels').value).toBe('always');

    // Switch to Check (probe) mode -> select forced to 'never', disabled, hint & summary note Check behavior, built HTML forces 'never'
    m2.$('back-2').click();
    const probeRadio = m2.d.querySelector('input[name="mode"][value="probe"]');
    probeRadio.checked = true;
    probeRadio.dispatchEvent(new m2.w.Event('change'));
    m2.$('next-1').click();
    expect(m2.$('frac-labels-field').hidden).toBe(false);
    expect(m2.$('f-frac-labels').value).toBe('never');
    expect(m2.$('f-frac-labels').disabled).toBe(true);
    expect(m2.$('frac-labels-hint').textContent).toContain('Check mode');
    expect(m2.$('supports-now').textContent).toContain('Fraction labels: Hidden in Check');

    m2.$('next-2').click();
    const beforeCheckSave = m2.blobs.length;
    m2.$('save').click();
    expect(m2.blobs.length).toBe(beforeCheckSave + 1);
    const checkHtml = await m2.blobs.at(-1).text();
    await expectClosedVerified(checkHtml);
    expect(M.readManipulativePacket(checkHtml, V).fractionLabelMode).toBe('never');

    // Switching back to Practice restores saved 'always' choice, and switching away to Number Line hides the control
    m2.$('back-3').click();
    m2.$('back-2').click();
    const pracRadio = m2.d.querySelector('input[name="mode"][value="practice"]');
    pracRadio.checked = true;
    pracRadio.dispatchEvent(new m2.w.Event('change'));
    expect(m2.$('f-frac-labels').disabled).toBe(false);
    expect(m2.$('f-frac-labels').value).toBe('always');
    const nlRadio = m2.d.querySelector('input[name="activity"][value="manip_number_line"]');
    nlRadio.checked = true;
    nlRadio.dispatchEvent(new m2.w.Event('change'));
    expect(m2.$('frac-labels-field').hidden).toBe(true);
  });
});
