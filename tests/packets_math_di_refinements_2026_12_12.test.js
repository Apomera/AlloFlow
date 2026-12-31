import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const X = String.fromCharCode(0xd7);
const MINUS = String.fromCharCode(0x2212);
const DIVIDE = String.fromCharCode(0xf7);

const openWindows = [];
afterEach(async () => {
  // Let pending <details> toggle events finish while the page still has a document.
  if (openWindows.length) await new Promise(resolve => setTimeout(resolve, 0));
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function loadTakeHome() {
  const parts = {};
  parts.window = parts;
  new Function('window', read('word_sounds_take_home_loader.js')).call(parts, parts);
  return parts.AlloWordSoundsTakeHome;
}

const TH = loadTakeHome();
const MP = require('../packet_math_practice_builder.js');
const MN = require('../packet_manipulative_builder.js');
const STEM = require('../packet_stem_lab_builder.js');
const LIFE = require('../packet_life_skills_builder.js');
const HO = require('../packets_handoff.js');
const REOPEN = require('../packets_reopen.js');
const VERIFY = require('../packets_verify_core.js');
const READER = require('../packets_results_reader.js');
const FOLLOWUP = require('../packets_followup.js');
const SR_ADAPTER = require('../word_sounds_take_home/check_adapters/symbol_runner.js');

function makeAdapterCtx(doc, isCheck = false) {
  const root = doc.createElement('div');
  doc.body.appendChild(root);
  const supports = [];
  const answers = [];
  const announcements = [];
  const feedbacks = [];
  return {
    root,
    check: isCheck,
    L: {},
    el(tag, attrs, children) {
      const node = doc.createElement(tag);
      for (const [k, v] of Object.entries(attrs || {})) {
        if (k === 'text') node.textContent = v;
        else if (k === 'on') for (const [ev, fn] of Object.entries(v)) node.addEventListener(ev, fn);
        else if (v !== false && v != null) node.setAttribute(k, v === true ? '' : String(v));
      }
      for (const c of children || []) {
        if (c) node.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
      }
      return node;
    },
    isDone: () => false,
    fmt: (tpl, vars) => String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] != null ? String(vars[k]) : '')),
    support: (name) => supports.push(name),
    announce: (msg) => announcements.push(msg),
    feedback: (msg) => feedbacks.push(msg),
    answer: (val, ok, opts) => {
      answers.push({ val, ok, opts });
      return ok ? 'correct' : 'retry';
    },
    _supports: supports,
    _answers: answers,
    _announcements: announcements,
    _feedbacks: feedbacks,
  };
}

function mountPage(htmlFile, opts = {}) {
  const html = read(htmlFile);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://alloflow.example/${htmlFile}${opts.hash || ''}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  openWindows.push(w);
  const blobs = [];
  const downloads = [];
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.fetch = async () => ({ ok: false, status: 404, text: async () => '', json: async () => ({}) });
  w.Blob = class {
    constructor(parts, o) {
      this._parts = parts || [];
      this.type = o && o.type;
      const chunks = this._parts.map((p) => (p instanceof Uint8Array ? p : new TextEncoder().encode(String(p))));
      const total = chunks.reduce((s, c) => s + c.length, 0);
      const out = new Uint8Array(total);
      let off = 0;
      for (const c of chunks) { out.set(c, off); off += c.length; }
      this.bytes = out;
      this.body = new TextDecoder().decode(out);
      this.size = out.length;
    }
    async arrayBuffer() { return this.bytes.buffer.slice(this.bytes.byteOffset, this.bytes.byteOffset + this.bytes.byteLength); }
    async text() { return this.body; }
  };
  w.URL.createObjectURL = (blob) => { blobs.push(blob); return `blob:test/${blobs.length}`; };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    const idx = Number(String(this.getAttribute('href') || '').split('/').pop()) - 1;
    downloads.push({ name: this.getAttribute('download'), blob: blobs[idx] || null });
  };
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.scrollTo = () => {};
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  if (opts.storage) {
    for (const [k, v] of Object.entries(opts.storage)) {
      w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    }
  }
  for (const src of scripts) {
    if (!src || /^https?:/.test(src)) continue;
    vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
  }
  if (opts.extraScripts) {
    for (const src of opts.extraScripts) {
      vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
    }
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document, blobs, downloads };
}

function listZipNames(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) return [];
  const count = view.getUint16(eocd + 10, true);
  let off = view.getUint32(eocd + 16, true);
  const names = [];
  for (let i = 0; i < count; i++) {
    if (view.getUint32(off, true) !== 0x02014b50) break;
    const nameLen = view.getUint16(off + 28, true);
    const extraLen = view.getUint16(off + 30, true);
    const commentLen = view.getUint16(off + 32, true);
    names.push(new TextDecoder().decode(bytes.subarray(off + 46, off + 46 + nameLen)));
    off += 46 + nameLen + extraLen + commentLen;
  }
  return names;
}

describe('1. Math Fact Practice: zero parallel-example leakage & strategy-rich teachCard()', () => {
  it('never leaks the current card fact or turnaround in strategyNote() across all 34 built-in families', () => {
    const CCC = TH.CHECK_ADAPTERS.math_ccc;
    const REH = TH.CHECK_ADAPTERS.math_rehearsal;
    // Adapter render parity remains exact modulo prefix
    expect(CCC.render.toString().replace(/math_ccc_/g, 'X_')).toBe(REH.render.toString().replace(/math_rehearsal_/g, 'X_'));
    expect(CCC.render.toString()).not.toMatch(/speechSynthesis|\bwindow\b|\bdocument\b/);

    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openWindows.push(dom.window);
    const doc = dom.window.document;

    let checkedFacts = 0;
    for (const fam of MP.FAMILIES) {
      for (const f of fam.facts) {
        const fw = MP.factWord(f, TH);
        const item = { id: 'f-' + checkedFacts, word: fw.word, answer: fw.answer, target: fw.answer, study: true };
        const ctx = makeAdapterCtx(doc, false);
        ctx.L = Object.assign({}, CCC.labels);
        ctx.fmt = (tpl, p) => String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => (p && p[k] != null ? p[k] : ''));
        ctx.keypad = () => ({ input: doc.createElement('input'), node: doc.createElement('div'), set() {}, focus() {}, lock() {} });
        CCC.render(item, ctx);
        const exBox = ctx.root.querySelector('[data-mf-example]');
        expect(exBox, `${fam.id}:${fw.word}`).toBeTruthy();
        const txt = exBox.textContent;
        const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const leakRe = new RegExp('(?<!\\d)' + escRe(fw.word) + '\\s*(?:=|->)');
        expect(txt, `Leak on ${fam.id} ${fw.word}`).not.toMatch(leakRe);
        if ((f.op === 'add' || f.op === 'mul') && f.a !== f.b) {
          const turn = MP.factWord({ a: f.b, b: f.a, op: f.op }, TH);
          const turnRe = new RegExp('(?<!\\d)' + escRe(turn.word) + '\\s*(?:=|->)');
          expect(txt, `Turnaround leak on ${fam.id} ${fw.word}`).not.toMatch(turnRe);
        }
        checkedFacts++;
      }
    }
    expect(checkedFacts).toBeGreaterThan(250);
  });

  it('workedExamplesForMathFacts() avoids leaking any active fact even on full single-family worksheets', () => {
    const { w } = mountPage('packets-math-practice.html');
    for (const famId of ['add-make-10', 'sub-from-10', 'mul-9', 'mul-5', 'mul-squares', 'div-4']) {
      const fam = MP.FAMILIES.find((x) => x.id === famId);
      const examples = w.AlloMathWorksheet.workedExamplesForMathFacts(fam.facts);
      expect(examples.length, famId).toBeGreaterThan(0);
      const combined = examples.map((e) => e.text).join(' || ');
      for (const f of fam.facts) {
        const fw = MP.factWord(f, TH);
        expect(combined, `${famId} leaked ${fw.word} = ${fw.answer}`).not.toContain(`${fw.word} = ${fw.answer}`);
        expect(combined, `${famId} leaked ${fw.word} ->`).not.toContain(`${fw.word} ->`);
      }
    }
  });

  it('renders derived strategy line, 5-group dot spacing, 0/large conceptual model notes, repeatMissed afterTeaching, and 2-teach adult cap', async () => {
    const built = MP.buildMathPracticePacket({
      lesson: MP.lessonFromMathPractice({ loader: TH, mode: 'ccc', facts: '7 x 8, 6 x 0, 12 x 12, 15 - 7' }),
      loader: TH,
      repeatMissed: true,
    });
    const dom = new JSDOM(built.html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/math-di.html' });
    openWindows.push(dom.window);
    const d = dom.window.document;
    const saved = [];
    dom.window.Blob = class { constructor(parts) { this.body = parts.join(''); } };
    dom.window.URL.createObjectURL = (b) => { saved.push(b); return 'blob:r'; };
    dom.window.URL.revokeObjectURL = () => {};
    dom.window.HTMLAnchorElement.prototype.click = () => {};

    d.getElementById('learner-name').value = 'RiverOwl2';
    [...d.querySelectorAll('#app button')].find((b) => b.textContent === 'Start').click();

    const missCard = () => {
      const cover = d.querySelector('[data-cover]');
      if (cover && !cover.hidden) cover.click();
      for (let t = 0; t < 3; t++) {
        d.querySelector('[data-key="9"]').click();
        d.querySelector('[data-key="9"]').click();
        d.querySelector('[data-key="9"]').click();
        d.querySelector('[data-key="next"]').click();
        if (t < 2) {
          // copy phase: type wrong 3 times or right once; read answer from slot
          const ans = d.querySelector('[data-slot]').textContent;
          for (const ch of ans) d.querySelector(`[data-key="${ch}"]`).click();
          d.querySelector('[data-key="next"]').click();
        }
      }
    };

    // Card 1: 7 x 8 -> 5-grouped dot array + Split at 5 strategy
    missCard();
    expect(d.querySelector('[data-math-teach-strategy]').textContent).toContain('Split at 5');
    expect(d.querySelectorAll('[data-dot]').length).toBe(56);
    expect(d.querySelectorAll('[data-dot-row]')[4].getAttribute('style')).toContain('margin-bottom:6px');
    expect(d.querySelectorAll('[data-dot-row]')[0].querySelectorAll('[data-dot]')[4].getAttribute('style')).toContain('margin-right:8px');
    expect(d.querySelector('[data-math-teach-model-note]')).toBeNull();
    d.querySelector('[data-next]').click();

    // Card 2: 6 x 0 -> zero conceptual model note, 0 dots
    missCard();
    expect(d.querySelectorAll('[data-dot]').length).toBe(0);
    expect(d.querySelector('[data-math-teach-model-note]').textContent).toContain('Zero model');
    d.querySelector('[data-next]').click();

    // Card 3: 12 x 12 -> tens-and-ones model note, 0 dots
    missCard();
    expect(d.querySelectorAll('[data-dot]').length).toBe(0);
    expect(d.querySelector('[data-math-teach-model-note]').textContent).toContain('Break apart by tens and ones');
    d.querySelector('[data-next]').click();

    // Card 4: 15 - 7 -> Bridge back to 10 strategy
    missCard();
    expect(d.querySelector('[data-math-teach-strategy]').textContent).toContain('Bridge back to 10');
    d.querySelector('[data-next]').click();

    // Now repeatMissed appends the 4 missed items (-again) and marks afterTeaching: 1!
    for (let k = 0; k < 4; k++) {
      const cover = d.querySelector('[data-cover]');
      if (cover && !cover.hidden) cover.click();
      const factTxt = d.querySelector('[data-fact]').textContent;
      const ans = factTxt.includes('7 ' + X + ' 8') ? '56'
        : factTxt.includes('6 ' + X + ' 0') ? '0'
        : factTxt.includes('12 ' + X + ' 12') ? '144' : '8';
      for (const ch of ans) d.querySelector(`[data-key="${ch}"]`).click();
      d.querySelector('[data-key="next"]').click();
      d.querySelector('[data-next]').click();
    }

    d.querySelector('[data-save-json]').click();
    const res = JSON.parse(saved[saved.length - 1].body);
    const againItems = res.items.filter((it) => String(it.itemId).endsWith('-again'));
    expect(againItems).toHaveLength(4);
    againItems.forEach((it) => {
      expect(it.supports && it.supports.afterTeaching).toBe(1);
      expect(it.correct && it.firstTry).toBe(true);
    });

    // Rehearsal 2-teach cap: missing the same new fact on 3 separate cards logs adultMathFact on the 3rd!
    const rehBuilt = MP.buildMathPracticePacket({
      lesson: MP.lessonFromMathPractice({ loader: TH, mode: 'rehearsal', factSet: 'mul-7' }),
      loader: TH,
    });
    const rdom = new JSDOM(rehBuilt.html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/reh.html' });
    openWindows.push(rdom.window);
    const rd = rdom.window.document;
    rd.getElementById('learner-name').value = 'PineFox9';
    [...rd.querySelectorAll('#app button')].find((b) => b.textContent === 'Start').click();

    const firstWord = rd.querySelector('[data-fact]').textContent.split('=')[0].trim();
    let seenFirst = 0;
    let sawAdultCard = false;
    for (let idx = 0; idx < 25; idx++) {
      const curFactEl = rd.querySelector('[data-fact]');
      if (!curFactEl) break;
      const wTxt = curFactEl.textContent.split('=')[0].trim();
      const cov = rd.querySelector('[data-cover]');
      if (cov && !cov.hidden) cov.click();
      if (wTxt === firstWord) {
        seenFirst++;
        for (let t = 0; t < 3; t++) {
          rd.querySelector('[data-key="9"]').click();
          rd.querySelector('[data-key="9"]').click();
          rd.querySelector('[data-key="9"]').click();
          rd.querySelector('[data-key="next"]').click();
          if (t < 2) {
            const ans = rd.querySelector('[data-slot]').textContent;
            for (const ch of ans) rd.querySelector(`[data-key="${ch}"]`).click();
            rd.querySelector('[data-key="next"]').click();
          }
        }
        if (seenFirst === 3) {
          sawAdultCard = !!rd.querySelector('[data-math-teach-adult]');
          break;
        }
      } else {
        // Answer quickly with 0 to move on if wrong or right
        rd.querySelector('[data-key="1"]').click();
        rd.querySelector('[data-key="next"]').click();
        const nextBtn = rd.querySelector('[data-next]');
        if (!nextBtn || nextBtn.hidden) {
          // finish copy/retry quickly
          for (let tries = 0; tries < 6 && rd.querySelector('[data-next]').hidden; tries++) {
            const ans = rd.querySelector('[data-slot]').textContent;
            const digits = /^\d+$/.test(ans) ? ans : '1';
            for (const ch of digits) rd.querySelector(`[data-key="${ch}"]`).click();
            rd.querySelector('[data-key="next"]').click();
          }
        }
      }
      const nb = rd.querySelector('[data-next]');
      if (nb && !nb.hidden) nb.click();
    }
    expect(seenFirst).toBe(3);
    expect(sawAdultCard).toBe(true);
  }, 60000);
});

describe('2. Math Fact Practice maker: repeatMissed UI, reopen teachMissed, upgraded Teacher Routine, & #script=1', () => {
  it('wires #f-repeat-missed, round-trips teachMissed + repeatMissed via packets_reopen.js, upgrades Teacher Routine, and opens #script=1 on Step 3', async () => {
    const page = mountPage('packets-math-practice.html');
    const { w, d } = page;
    // Unchecked by default
    expect(d.getElementById('f-repeat-missed').checked).toBe(false);

    // Choose mul-7 Rehearsal, turn repeatMissed ON and teachMissed OFF, build, and verify reopen round-trip
    d.querySelector('input[name="kind"][value="mul"]').checked = true;
    d.querySelector('input[name="kind"][value="mul"]').dispatchEvent(new w.Event('change', { bubbles: true }));
    d.querySelector('input[name="set"][value="mul-7"]').checked = true;
    d.querySelector('input[name="set"][value="mul-7"]').dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('next-1').click();
    d.querySelector('input[name="method"][value="rehearsal"]').checked = true;
    d.querySelector('input[name="method"][value="rehearsal"]').dispatchEvent(new w.Event('change', { bubbles: true }));

    d.getElementById('f-teach-missed').checked = false;
    d.getElementById('f-teach-missed').dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('f-repeat-missed').checked = true;
    d.getElementById('f-repeat-missed').dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.getElementById('math-help-now').textContent).toContain('Repeat missed at end');

    d.getElementById('next-2').click();
    await new Promise((r) => setTimeout(r, 60));
    const builtBlob = page.blobs.find((b) => b.body.includes('id="packet-manifest"'));
    expect(builtBlob).toBeTruthy();
    const reopened = REOPEN.readMath(builtBlob.body, { verify: VERIFY, builder: MP, codeName: MP.codeName });
    expect(reopened.ok).toBe(true);
    expect(reopened.teachMissed).toBe(false);
    expect(reopened.repeatMissed).toBe(true);

    // Download upgraded Teacher Routine and verify DI structure
    d.getElementById('download-routine').click();
    const routineHtml = page.downloads.find((dl) => dl.name.endsWith('-teacher-routine.html')).blob.body;
    expect(routineHtml).toContain("script-src 'none'");
    expect(routineHtml).toContain('I Do');
    expect(routineHtml).toContain('We Do');
    expect(routineHtml).toContain('You Do');
    expect(routineHtml).toContain('Go back 2 facts');
    expect(routineHtml).toContain('data-routine-strategy');
    expect(routineHtml).toContain('data-routine-fixes');
    expect(routineHtml).toContain('data-routine-rehearsal');
    expect(routineHtml).toContain('[ + ]');
    expect(routineHtml).not.toMatch(/\b(?:research|evidence|proven|percent)\b/i);

    // Deep-link with #rehearse=...&script=1 lands directly on Step 3 with #paper-choices open
    const deep = mountPage('packets-math-practice.html', { hash: '#rehearse=7%20x%208,6%20x%207&script=1' });
    await new Promise((r) => setTimeout(r, 80));
    expect(deep.d.getElementById('step-3').hidden).toBe(false);
    expect(deep.d.getElementById('paper-choices').open).toBe(true);
  });
});

describe('3. Visual Math Manipulatives: zero answer leakage, all 6 misconception diagnostics, & CRA Teacher DI Script', () => {
  it('ensures all 64 starter workedExamples and adaptiveExamples are strictly parallel (zero leakage) and round-trip cleanly', () => {
    expect(MN.STARTER_SETS).toHaveLength(16);
    let count = 0;
    for (const st of MN.STARTER_SETS) {
      for (const it of st.items) {
        count++;
        expect(it.workedExample).toMatch(/^Parallel example/i);
        // Never leak the item's own word or exact target equation
        const we = it.workedExample.toLowerCase();
        if (st.activity === 'manip_base_ten') {
          expect(we, `${st.id}:${it.id}`).not.toContain(`= ${it.targetValue}.`);
          expect(we, `${st.id}:${it.id}`).not.toContain(`build ${it.targetValue}`);
        } else if (st.activity === 'manip_balance_scale') {
          expect(we, `${st.id}:${it.id}`).not.toContain(it.word.toLowerCase());
          expect(we, `${st.id}:${it.id}`).not.toContain(`x = ${it.targetX}.`);
        } else if (st.activity === 'manip_clock') {
          expect(we, `${st.id}:${it.id}`).not.toContain(String(it.target).toLowerCase());
        } else if (st.activity === 'manip_area_model') {
          expect(we, `${st.id}:${it.id}`).not.toContain(it.word.toLowerCase());
          if (it.task === 'partial') {
            expect(we, `${st.id}:${it.id}`).not.toContain(`= ${it.factorA * it.factorB}.`);
          }
        } else if (st.activity === 'manip_number_line') {
          expect(we, `${st.id}:${it.id}`).not.toContain(it.word.toLowerCase());
        }
      }
      const txt = MN.formatItemsText(st.activity, st.items);
      const parsed = MN.parseItemsText(st.activity, txt);
      expect(parsed.map((p) => p.workedExample)).toEqual(st.items.map((it) => it.workedExample));
    }
    expect(count).toBe(64);
  });

  it('triggers Practice-only misconception diagnostics & visual retry overlays across all 6 manipulatives (omitted in Check mode)', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openWindows.push(dom.window);
    const doc = dom.window.document;

    // 1. Base-Ten: digit swap (34 entering 43) + zero placeholder (205 entering 25) + regroup trade pulse
    const b10Set = MN.STARTER_SETS.find((s) => s.id === 'b10_place_value_g2');
    const b10Ctx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_base_ten.render(b10Set.items[0], b10Ctx); // target 34
    for (let i = 0; i < 4; i++) b10Ctx.root.querySelector('[data-b10-inc="t"]').click();
    for (let i = 0; i < 3; i++) b10Ctx.root.querySelector('[data-b10-inc="o"]').click();
    b10Ctx.root.querySelector('[data-mn-submit]').click();
    expect(b10Ctx._supports).toContain('diag_digit_swap');
    expect(b10Ctx._answers[0].opts.retryText).toContain('Check the tens digit first');

    const b10ZeroCtx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_base_ten.render(b10Set.items[3], b10ZeroCtx); // target 205
    for (let i = 0; i < 2; i++) b10ZeroCtx.root.querySelector('[data-b10-inc="t"]').click();
    for (let i = 0; i < 5; i++) b10ZeroCtx.root.querySelector('[data-b10-inc="o"]').click();
    b10ZeroCtx.root.querySelector('[data-mn-submit]').click();
    expect(b10ZeroCtx._supports).toContain('diag_zero_placeholder');

    const regSet = MN.STARTER_SETS.find((s) => s.id === 'b10_regroup_add_g3');
    const regCtx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_base_ten.render(regSet.items[0], regCtx); // starts 2T 14O = 34 exact
    regCtx.root.querySelector('[data-mn-submit]').click();
    expect(regCtx._supports).toContain('diag_regroup_trade');
    expect(regCtx.root.querySelector('[data-b10-trade="o2t"]').classList.contains('b10-trade-pulse')).toBe(true);

    // 2. Fraction Bars: whole-number bias, added denominators, additive equiv, alignment guide
    const fbCmpItem = MN.STARTER_SETS.find((s) => s.id === 'frac_compare_add_g5').items[0]; // 2/3 vs 3/6 (>)
    const fbCmpCtx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_fraction_bars.render(fbCmpItem, fbCmpCtx);
    fbCmpCtx.root.querySelector('[data-fb-cmp="<"]').click(); // thinks 3/6 > 2/3 because 6 > 3
    fbCmpCtx.root.querySelector('[data-mn-submit]').click();
    expect(fbCmpCtx._supports).toContain('diag_whole_num_bias');

    const fbAddItem = MN.STARTER_SETS.find((s) => s.id === 'frac_compare_add_g5').items[2]; // 1/2 + 1/4
    const fbAddCtx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_fraction_bars.render(fbAddItem, fbAddCtx);
    fbAddCtx.root.querySelector('[data-fb-denom="6"]').click(); // 2 + 4 = 6
    fbAddCtx.root.querySelector('[data-fb-part="0"]').click();
    fbAddCtx.root.querySelector('[data-fb-part="1"]').click(); // 1 + 1 = 2 -> 2/6
    fbAddCtx.root.querySelector('[data-mn-submit]').click();
    expect(fbAddCtx._supports).toContain('diag_added_denoms');

    const fbEqItem = MN.STARTER_SETS.find((s) => s.id === 'frac_equiv_g4').items[0]; // equiv 1/2
    const fbEqCtx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_fraction_bars.render(fbEqItem, fbEqCtx);
    fbEqCtx.root.querySelector('[data-fb-denom="3"]').click();
    fbEqCtx.root.querySelector('[data-fb-part="0"]').click();
    fbEqCtx.root.querySelector('[data-fb-part="1"]').click(); // 2/3 (+1 top & bottom)
    fbEqCtx.root.querySelector('[data-mn-submit]').click();
    expect(fbEqCtx._supports).toContain('diag_additive_equiv');
    expect(fbEqCtx.root.querySelector('[data-fb-align-guide]')).toBeTruthy();

    // 3. Number Line: wrong direction + off-by-1 tick count
    const nlInt = MN.STARTER_SETS.find((s) => s.id === 'nl_integers_fracs_g6').items[0]; // 3 + (-5) = -2
    const nlDirCtx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_number_line.render(Object.assign({}, nlInt, { max: 10 }), nlDirCtx);
    nlDirCtx.root.querySelector('[data-nl-hop="+5"]').click(); // lands on 8 (opposite direction of -5)
    nlDirCtx.root.querySelector('[data-mn-submit]').click();
    expect(nlDirCtx._supports).toContain('diag_wrong_direction');

    const nlTickCtx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_number_line.render(MN.STARTER_SETS.find((s) => s.id === 'nl_add_sub_g2').items[0], nlTickCtx); // 6 + 7 = 13
    nlTickCtx.root.querySelector('[data-nl-stop="12"]').click(); // off by 1
    nlTickCtx.root.querySelector('[data-mn-submit]').click();
    expect(nlTickCtx._supports).toContain('diag_tick_count');

    // 4. Balance Scale: disabled divide note + forgot-to-divide + inverse-sign
    const balItem = MN.STARTER_SETS.find((s) => s.id === 'bal_two_step_g7').items[2]; // 2x + 4 = 14 (x = 5)
    const balCtx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_balance_scale.render(balItem, balCtx);
    expect(balCtx.root.querySelector('[data-bal-div-note]').hidden).toBe(false);
    balCtx.root.querySelector('[data-bal-x]').value = '10'; // forgot to divide by 2
    balCtx.root.querySelector('[data-mn-submit]').click();
    expect(balCtx._supports).toContain('diag_forgot_divide');
    balCtx.root.querySelector('[data-bal-x]').value = '9'; // (14 + 4) / 2 = 9 inverse sign error
    balCtx.root.querySelector('[data-mn-submit]').click();
    expect(balCtx._supports).toContain('diag_inverse_sign');
    // Check mode omits disabled-divide coaching note
    const balCheckCtx = makeAdapterCtx(doc, true);
    MN.ADAPTERS.manip_balance_scale.render(balItem, balCheckCtx);
    expect(balCheckCtx.root.querySelector('[data-bal-div-note]')).toBeNull();

    // 5. Clock: hour-hand drift (3:45 entering 4:45) + 5-min ring overlay revealed on retry (omitted in Check)
    const clkItem = MN.STARTER_SETS.find((s) => s.id === 'clk_tell_time_g2').items[0]; // 3:45
    const clkCtx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_clock.render(clkItem, clkCtx);
    expect(clkCtx.root.querySelector('[data-clk-min-ring]').hasAttribute('hidden')).toBe(true);
    for (let i = 0; i < 4; i++) clkCtx.root.querySelector('[data-clk-hop="60"]').click();
    for (let i = 0; i < 3; i++) clkCtx.root.querySelector('[data-clk-hop="15"]').click(); // 4:45
    clkCtx.root.querySelector('[data-mn-submit]').click();
    expect(clkCtx._supports).toContain('diag_clock_drift');
    expect(clkCtx.root.querySelector('[data-clk-min-ring]').hasAttribute('hidden')).toBe(false);
    const clkCheckCtx = makeAdapterCtx(doc, true);
    MN.ADAPTERS.manip_clock.render(clkItem, clkCheckCtx);
    expect(clkCheckCtx.root.querySelector('[data-clk-min-ring]')).toBeNull();

    // 6. Area Model: tens-zero omission (14 x 6 entering 6 in tens) + add-instead-of-multiply + 5-group benchmark
    const amPartial = MN.STARTER_SETS.find((s) => s.id === 'am_arrays_partial_g4').items[2]; // 14 x 6
    const amCtx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_area_model.render(amPartial, amCtx);
    amCtx.root.querySelector('[data-am-tens]').value = '6'; // 1 x 6 instead of 10 x 6
    amCtx.root.querySelector('[data-am-ones]').value = '24';
    amCtx.root.querySelector('[data-am-total]').value = '30';
    amCtx.root.querySelector('[data-mn-submit]').click();
    expect(amCtx._supports).toContain('diag_tens_zero');

    amCtx.root.querySelector('[data-am-tens]').value = '16'; // 10 + 6 instead of 10 x 6
    amCtx.root.querySelector('[data-am-ones]').value = '10';
    amCtx.root.querySelector('[data-am-total]').value = '26';
    amCtx.root.querySelector('[data-mn-submit]').click();
    expect(amCtx._supports).toContain('diag_add_not_mul');

    const amArr = MN.STARTER_SETS.find((s) => s.id === 'am_arrays_partial_g4').items[0];
    const amArrCtx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_area_model.render(amArr, amArrCtx);
    expect(amArrCtx.root.querySelectorAll('[data-am-bench="5"]').length).toBeGreaterThan(0);
    const amArrCheckCtx = makeAdapterCtx(doc, true);
    MN.ADAPTERS.manip_area_model.render(amArr, amArrCheckCtx);
    expect(amArrCheckCtx.root.querySelectorAll('[data-am-bench="5"]').length).toBe(0);
  });

  it('builds printable CRA Teacher DI Scripts across all 6 manipulatives, omits in Check mode, and supports #activity=&starter=&script=1 deep-links', async () => {
    for (const act of MN.ACTIVITIES) {
      const st = MN.defaultStarterFor(act);
      const html = HO.buildManipulativeDiScriptHtml({
        activity: act,
        title: st.title,
        mode: 'practice',
        items: st.items,
        stretchItems: st.stretchItems,
      });
      expect(html, act).toContain("script-src 'none'");
      expect(html, act).toContain('I Do');
      expect(html, act).toContain('We Do');
      expect(html, act).toContain('You Do');
      expect(html, act).toContain('data-di-misconceptions="1"');
      expect(html, act).toContain('[ + ]');
      expect(html, act).toContain('do not pre-teach');
      expect(HO.buildManipulativeDiScriptHtml({ activity: act, title: st.title, mode: 'probe', items: st.items })).toBe('');
    }

    // Quick Naming Math DI script & mode-specific paper worked examples
    const qnDi = HO.buildQuickNamingMathDiScriptHtml({ modeId: 'digits_teen_decade', title: 'Teen vs Decade', mode: 'practice', symbols: ['13', '30', '14', '40'] });
    expect(qnDi).toContain('thir-TEEN');
    expect(HO.buildQuickNamingMathDiScriptHtml({ modeId: 'digits_teen_decade', mode: 'check' })).toBe('');

    const srPage = mountPage('packets-symbol-runner.html');
    srPage.d.getElementById('sr-mode').value = 'digits_teen_decade';
    const ranHtml = srPage.w.AlloPacketsSymbolRunner.buildPrintableRanHtml();
    expect(ranHtml).toContain('Teen vs. Decade Contrast');
    expect(ranHtml).not.toContain('m -&gt; s -&gt; a -&gt; t');

    // Deep-link to Balance Scale Step 3 + Teacher DI script open & Check mode hides script + omits from bundle
    const mp = mountPage('packets-manipulatives.html', { hash: '#activity=manip_balance_scale&starter=bal_two_step_g7&script=1', extraScripts: ['packets_docx.js'] });
    expect(mp.d.getElementById('step-3').hidden).toBe(false);
    expect(mp.d.getElementById('paper-manip-fold').open).toBe(true);
    expect(mp.d.getElementById('download-di-script').hidden).toBe(false);

    // Switch to Check mode -> hides #download-di-script and omits 05-Teacher-Script.html from bundle
    mp.d.getElementById('back-3').click();
    mp.d.getElementById('back-2').click();
    const probeR = mp.d.querySelector('input[name="mode"][value="probe"]');
    probeR.checked = true;
    probeR.dispatchEvent(new mp.w.Event('change', { bubbles: true }));
    mp.d.getElementById('next-1').click();
    mp.d.getElementById('next-2').click();
    expect(mp.d.getElementById('download-di-script').hidden).toBe(true);
    await mp.w.AlloManipulativesPrint.downloadClassroomBundle();
    const chkNames = listZipNames(mp.downloads[mp.downloads.length - 1].blob.bytes);
    expect(chkNames).not.toContain('05-Teacher-Script.html');
  });
});

describe('4. Closed-loop Results: mathTeachingReport, classifyMathCheckErrors, Response card, & deep-links', () => {
  it('computes per-fact teaching verdicts, misconception counts, and Math Check error patterns', () => {
    const practiceSessions = [
      {
        mode: 'practice',
        items: [
          { activity: 'math_ccc', word: '7 ' + X + ' 8', attempted: true, done: true, correct: false, firstTry: false, supports: 'taughtFact:1;copied:2' },
          { activity: 'math_ccc', word: '7 ' + X + ' 8', attempted: true, done: true, correct: true, firstTry: true, practice: 'practice', supports: 'afterTeaching:1' },
          { activity: 'math_rehearsal', word: '6 ' + X + ' 7', attempted: true, done: true, correct: false, firstTry: false, supports: 'taughtFact:1' },
          { activity: 'math_rehearsal', word: '6 ' + X + ' 7', attempted: true, done: true, correct: false, firstTry: false, supports: 'afterTeaching:1;adultMathFact:1' },
          { activity: 'math_ccc', word: '9 ' + X + ' 6', attempted: true, done: true, correct: false, firstTry: false, supports: 'taughtFact:1' },
          { activity: 'manip_balance_scale', word: '2x + 4 = 14', attempted: true, done: true, correct: false, firstTry: false, supports: 'diag_forgot_divide:2' },
        ],
      },
    ];
    const report = READER.mathTeachingReport(practiceSessions);
    expect(report.hasData).toBe(true);
    const byFact = Object.fromEntries(report.taughtFacts.map((r) => [r.fact, r]));
    expect(byFact['7 ' + X + ' 8'].verdict).toBe('Held');
    expect(byFact['6 ' + X + ' 7'].verdict).toBe('Not yet');
    expect(byFact['6 ' + X + ' 7'].adultFlag).toBe(true);
    expect(byFact['9 ' + X + ' 6'].verdict).toBe('Taught, not checked');
    expect(report.factsToTeachAgain).toEqual(['6 ' + X + ' 7']);
    expect(report.misconceptions[0]).toMatchObject({ code: 'diag_forgot_divide', count: 2, activity: 'manip_balance_scale' });
    expect(report.topManipActivity).toBe('manip_balance_scale');
    expect(report.note).toContain('Ask missed facts once more at the end');

    const checkSessions = [
      {
        mode: 'probe',
        items: [
          { activity: 'math_computation', word: '7 ' + X + ' 8', target: '56', attempted: true, correct: false, responses: ['15'] },
          { activity: 'math_computation', word: '6 + 7', target: '13', attempted: true, correct: false, responses: ['12'] },
          { activity: 'math_computation', word: '28 + 15', target: '43', attempted: true, correct: false, responses: ['33'] },
          { activity: 'missing_number', word: '__ + 4 = 9', target: '5', attempted: true, correct: false, responses: ['13'] },
          { activity: 'quantity_discrimination', word: '13 | 31', target: '31', attempted: true, correct: false, responses: ['13'] },
        ],
      },
    ];
    const errCls = READER.classifyMathCheckErrors(checkSessions);
    expect(errCls.counts).toMatchObject({
      operation_mixup: 1,
      off_by_one: 1,
      relational_equals: 1,
      regrouping_tens: 1,
      qd_digit_reversal: 1,
      smaller_from_larger_sub: 0,
      zero_or_identity_rule: 0,
    });
    expect(errCls.summaryLine).toContain('mixed up the operation');
    expect(errCls.summaryLine).toContain('off by 1');
  });

  it('renders Response to math teaching card, error patterns, and #script=1 deep-links on packets-results.html', () => {
    const page = mountPage('packets-results.html');
    const { w, d } = page;
    const sampleJson = JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'sess-math-di-1',
      packet: { id: 'math-di-test', version: 'r1', mode: 'practice' },
      lessonTitle: 'Sevens Practice',
      learnerName: 'CedarJay5',
      startedAt: '2026-12-12T10:00:00Z',
      finishedAt: '2026-12-12T10:05:00Z',
      items: [
        { n: 1, itemId: 'm1', activity: 'math_rehearsal', word: '7 ' + X + ' 8', target: '56', responses: ['15', '15', '15'], attempts: 3, firstTry: false, correct: false, done: true, ms: 4000, supports: { taughtFact: 1 } },
        { n: 2, itemId: 'm2', activity: 'math_rehearsal', word: '7 ' + X + ' 8', target: '56', responses: ['15', '15', '15'], attempts: 3, firstTry: false, correct: false, done: true, ms: 4000, supports: { afterTeaching: 1, adultMathFact: 1 } },
        { n: 3, itemId: 'm3', activity: 'manip_balance_scale', word: '2x + 4 = 14', target: 'x=5', responses: ['x=10'], attempts: 2, firstTry: false, correct: false, done: true, ms: 5000, supports: { diag_forgot_divide: 1 } },
      ],
    });
    const fileInput = d.getElementById('files');
    const f = new w.File([sampleJson], 'math-di.json', { type: 'application/json' });
    f.text = async () => sampleJson;
    f.arrayBuffer = async () => new TextEncoder().encode(sampleJson).buffer;
    Object.defineProperty(fileInput, 'files', { configurable: true, value: [f] });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));

    return new Promise((resolve) => setTimeout(resolve, 120)).then(() => {
      const nameBtn = [...d.querySelectorAll('button')].find((b) => b.textContent.trim() === 'CedarJay5')
        || d.getElementById('tab-learner')
        || [...d.querySelectorAll('button')].find((b) => /One student/i.test(b.textContent));
      if (nameBtn) nameBtn.click();
      const card = d.querySelector('[data-math-teaching-card="1"]');
      expect(card).toBeTruthy();
      expect(card.textContent).toContain('Response to math teaching');
      expect(card.textContent).toContain('Not yet');
      expect(card.textContent).toMatch(/Stopped before dividing by (?:the )?coefficient/);
      const routineLink = [...card.querySelectorAll('a')].find((a) => a.getAttribute('href').includes('packets-math-practice.html#rehearse=') && a.getAttribute('href').includes('script=1'));
      const manipLink = [...card.querySelectorAll('a')].find((a) => a.getAttribute('href').includes('packets-manipulatives.html#activity=manip_balance_scale') && a.getAttribute('href').includes('script=1'));
      expect(routineLink).toBeTruthy();
      expect(manipLink).toBeTruthy();
    });
  });
});

describe('5. Wave 3 Refinements: strategy-coded dots, Quick Naming scaffolds, +4 Manipulatives starters/modes, STEM/Life DI, & Results CSV', () => {
  it('renders strategy-coded dot cues in Math Fact teachCard while preserving exact dot & row counts', () => {
    const built = MP.buildMathPracticePacket({
      lesson: MP.lessonFromMathPractice({ loader: TH, mode: 'ccc', facts: '7 x 8, 7 + 8, 15 - 7' }),
      loader: TH,
    });
    const dom = new JSDOM(built.html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/w3-dots.html' });
    openWindows.push(dom.window);
    const d = dom.window.document;
    d.getElementById('learner-name').value = 'MapleFox4';
    [...d.querySelectorAll('#app button')].find((b) => b.textContent === 'Start').click();

    const missThree = () => {
      const cover = d.querySelector('[data-cover]');
      if (cover && !cover.hidden) cover.click();
      for (let t = 0; t < 3; t++) {
        d.querySelector('[data-key="9"]').click();
        d.querySelector('[data-key="9"]').click();
        d.querySelector('[data-key="9"]').click();
        d.querySelector('[data-key="next"]').click();
        if (t < 2) {
          const ans = d.querySelector('[data-slot]').textContent;
          for (const ch of ans) d.querySelector(`[data-key="${ch}"]`).click();
          d.querySelector('[data-key="next"]').click();
        }
      }
    };

    // 7 x 8 -> split-at-5 dashed divider + accented extra rows, exact 56 dots & 7 rows
    missThree();
    expect(d.querySelectorAll('[data-dot]').length).toBe(56);
    expect(d.querySelectorAll('[data-dot-row]').length).toBe(7);
    expect(d.querySelector('[data-split-after="5"]')).toBeTruthy();
    expect(d.querySelectorAll('[data-dot-row]')[5].querySelector('[data-dot]').getAttribute('style')).toContain('var(--accent)');
    d.querySelector('[data-next]').click();

    // 2026-12-25: 7 + 8 bridges from Math.max(7, 8) = 8 -> 2 bridged-to-10 dots (10 - 8 = 2), exact 15 dots & 2 rows.
    missThree();
    expect(d.querySelectorAll('[data-dot]').length).toBe(15);
    expect(d.querySelectorAll('[data-dot-row]').length).toBe(2);
    expect(d.querySelectorAll('[data-ten-bridge="1"]').length).toBe(2);
    d.querySelector('[data-next]').click();

    // 15 - 7 -> ten-frame border on row 1, exact 15 dots & 2 rows
    missThree();
    expect(d.querySelectorAll('[data-dot]').length).toBe(15);
    expect(d.querySelectorAll('[data-dot-row]').length).toBe(2);
    expect(d.querySelector('[data-bridge-ten="1"]')).toBeTruthy();
  });

  it('shows Practice-only Quick Naming visual micro-scaffolds (make-10 ten-frame, subitize 5-group) and handles #mode=&script=1', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openWindows.push(dom.window);
    const doc = dom.window.document;

    // Practice math_make_10: miss reveals 10-frame (6 filled, 4 empty) without leaking '4'
    const makeSrCtx = (isCheck) => {
      const base = makeAdapterCtx(doc, isCheck);
      let att = 0;
      base.L = Object.assign({}, SR_ADAPTER.labels);
      base.fmt = (tpl, vars) => String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] != null ? String(vars[k]) : ''));
      base.attempts = () => att;
      base.onKey = () => {};
      base.onCleanup = () => {};
      base.noFocus = true;
      base.answer = (val, ok, opts) => {
        att++;
        base._answers.push({ val, ok, opts });
        return ok ? 'correct' : 'retry';
      };
      return base;
    };
    const mkCtx = makeSrCtx(false);
    const mkItem = SR_ADAPTER.prepare({ id: 'm10-1', word: '6 + ? = 10', answer: '4', choices: ['2', '3', '4', '5'], mode: 'math_make_10', control: 'direct' }).item;
    SR_ADAPTER.render(mkItem, mkCtx);
    expect(mkCtx.root.querySelector('[data-sr-math-scaffold]').hidden).toBe(true);
    [...mkCtx.root.querySelectorAll('[data-sr-choice]')].find((b) => b.textContent.trim() === '2').click();
    const mkBox = mkCtx.root.querySelector('[data-sr-math-scaffold]');
    expect(mkBox.hidden).toBe(false);
    expect(mkBox.querySelectorAll('[data-tf-cell="filled"]').length).toBe(6);
    expect(mkBox.querySelectorAll('[data-tf-cell="empty"]').length).toBe(4);
    expect(mkBox.textContent).not.toContain('4');
    expect(mkCtx._supports).toContain('mathScaffold');

    // Practice subitize_dots (dots >= 5): miss outlines first 5 dots
    const subCtx = makeSrCtx(false);
    const subItem = SR_ADAPTER.prepare({ id: 'sub-1', word: '7', answer: '7', dots: 7, choices: ['5', '6', '7', '8'], mode: 'subitize_dots', control: 'direct' }).item;
    SR_ADAPTER.render(subItem, subCtx);
    [...subCtx.root.querySelectorAll('[data-sr-choice]')].find((b) => b.textContent.trim() === '5').click();
    expect(subCtx.root.querySelectorAll('[data-sr-dot-group="5"]').length).toBe(5);
    expect(subCtx.root.querySelector('[data-sr-math-scaffold]').hidden).toBe(false);

    // Check mode never renders [data-sr-math-scaffold]
    const chkCtx = makeSrCtx(true);
    SR_ADAPTER.render(mkItem, chkCtx);
    expect(chkCtx.root.querySelector('[data-sr-math-scaffold]')).toBeNull();

    // Deep-link #mode=math_make_10&script=1 opens Step 3 with #sr-more open
    const srPage = mountPage('packets-symbol-runner.html', { hash: '#mode=math_make_10&script=1' });
    await new Promise((r) => setTimeout(r, 60));
    expect(srPage.d.getElementById('sr-mode').value).toBe('math_make_10');
    expect(srPage.d.getElementById('step-3').hidden).toBe(false);
    expect(srPage.d.getElementById('sr-more').open).toBe(true);
  });

  it('supports the 4 new Manipulatives starters & CRA modes (regroup sub, negative constants + verify, clock read, 2x2 partial products) + paper sheets', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openWindows.push(dom.window);
    const doc = dom.window.document;

    // 1. Base-Ten subtraction regrouping + break-button pulse + expanded-form bridge
    const b10Sub = MN.STARTER_SETS.find((s) => s.id === 'b10_regroup_sub_g3').items[0]; // 42 - 17 = 25
    const b10Ctx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_base_ten.render(b10Sub, b10Ctx);
    b10Ctx.root.querySelector('[data-mn-submit]').click(); // still 4T 2O -> needs borrow!
    expect(b10Ctx._supports).toContain('diag_regroup_trade');
    expect(b10Ctx.root.querySelector('[data-b10-trade="t2o"]').classList.contains('b10-trade-pulse')).toBe(true);
    b10Ctx.root.querySelector('[data-b10-trade="t2o"]').click(); // now 3T 12O -> pulse cleared
    expect(b10Ctx.root.querySelector('[data-b10-trade="t2o"]').classList.contains('b10-trade-pulse')).toBe(false);
    b10Ctx.root.querySelector('[data-b10-dec="t"]').click(); // 2T
    for (let i = 0; i < 7; i++) b10Ctx.root.querySelector('[data-b10-dec="o"]').click(); // 5O -> 25
    b10Ctx.root.querySelector('[data-mn-submit]').click();
    const okAns = b10Ctx._answers[b10Ctx._answers.length - 1];
    expect(okAns.ok).toBe(true);
    expect(okAns.opts.correctText).toContain('20 + 5 = 25');

    // 2. Balance Scale negative constants + Practice-only substitution verification banner
    const balNeg = MN.STARTER_SETS.find((s) => s.id === 'bal_neg_const_g7').items[1]; // 2x - 4 = 10 (x = 7)
    const balCtx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_balance_scale.render(balNeg, balCtx);
    balCtx.root.querySelector('[data-bal-x]').value = '7';
    balCtx.root.querySelector('[data-mn-submit]').click();
    const verBanner = balCtx.root.querySelector('[data-bal-verify]');
    expect(verBanner && !verBanner.hidden).toBe(true);
    expect(verBanner.textContent).toContain('Check by substitution');
    expect(verBanner.textContent).toContain('2(7)');
    const balChk = makeAdapterCtx(doc, true);
    MN.ADAPTERS.manip_balance_scale.render(balNeg, balChk);
    expect(balChk.root.querySelector('[data-bal-verify]')).toBeNull();

    // 3. Clock analog reading mode (task: 'read') + numeral-minute misconception + Check prepare/score
    const clkRead = MN.STARTER_SETS.find((s) => s.id === 'clk_read_time_g2').items[0]; // 3:15
    const clkCtx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_clock.render(clkRead, clkCtx);
    clkCtx.root.querySelector('[data-clk-input]').value = '3:03'; // numeral-minute misconception
    clkCtx.root.querySelector('[data-mn-submit]').click();
    expect(clkCtx._supports).toContain('diag_clock_numeral_min');
    expect(clkCtx.root.querySelector('[data-clk-min-ring]').hasAttribute('hidden')).toBe(false);
    clkCtx.root.querySelector('[data-clk-input]').value = '3:15';
    clkCtx.root.querySelector('[data-mn-submit]').click();
    expect(clkCtx._answers[clkCtx._answers.length - 1].ok).toBe(true);
    const clkPrep = MN.ADAPTERS.manip_clock.prepare(clkRead).item;
    expect(MN.ADAPTERS.manip_clock.score(clkPrep, clkPrep.answer, '3:15').correct).toBe(true);
    expect(MN.ADAPTERS.manip_clock.score(clkPrep, clkPrep.answer, '3:03').correct).toBe(false);

    // 4. Area Model 2x2 partial products (task: 'partial2x2') + diag_tens_zero + Check prepare/score
    const am2 = MN.STARTER_SETS.find((s) => s.id === 'am_partial_2x2_g5').items[1]; // 14 x 23 = 322
    const amCtx = makeAdapterCtx(doc, false);
    MN.ADAPTERS.manip_area_model.render(am2, amCtx);
    amCtx.root.querySelector('[data-am-tt]').value = '2'; // dropped zeros on 10x20
    amCtx.root.querySelector('[data-am-to]').value = '30';
    amCtx.root.querySelector('[data-am-ot]').value = '80';
    amCtx.root.querySelector('[data-am-oo]').value = '12';
    amCtx.root.querySelector('[data-am-total]').value = '124';
    amCtx.root.querySelector('[data-mn-submit]').click();
    expect(amCtx._supports).toContain('diag_tens_zero');
    amCtx.root.querySelector('[data-am-tt]').value = '200';
    amCtx.root.querySelector('[data-am-total]').value = '322';
    amCtx.root.querySelector('[data-mn-submit]').click();
    expect(amCtx._answers[amCtx._answers.length - 1].ok).toBe(true);
    const amPrep = MN.ADAPTERS.manip_area_model.prepare(am2).item;
    expect(MN.ADAPTERS.manip_area_model.score(amPrep, amPrep.answer, '200+30+80+12=322').correct).toBe(true);
    expect(MN.ADAPTERS.manip_area_model.score(amPrep, amPrep.answer, '200+30+80+12=300').correct).toBe(false);

    // Paper worksheet rendering for read & partial2x2
    const mp = mountPage('packets-manipulatives.html');
    const clkWs = mp.w.AlloManipulativesPrint.buildPrintableHtml({ activity: 'manip_clock', title: 'Read Clock', mode: 'practice', items: MN.STARTER_SETS.find((s) => s.id === 'clk_read_time_g2').items }, true);
    expect(clkWs).toContain('<line');
    expect(clkWs).toContain('3:15');
    const amWs = mp.w.AlloManipulativesPrint.buildPrintableHtml({ activity: 'manip_area_model', title: '2x2 Area', mode: 'practice', items: MN.STARTER_SETS.find((s) => s.id === 'am_partial_2x2_g5').items }, true);
    expect(amWs).toContain('10 &times; 20');
    expect(amWs).toContain('322');
  });

  it('builds STEM & Life Skills Teacher DI Scripts, triggers Practice-only retry scaffolds, and handles #activity=&script=1 deep-links', async () => {
    // 1. STEM DI scripts across all 4 labs + Check omission
    for (const act of STEM.ACTIVITY_IDS) {
      const st = STEM.starters(act)[0];
      const html = HO.buildStemMathDiScriptHtml({ activity: act, title: st.title, mode: 'practice', items: st.items });
      expect(html, act).toContain("script-src 'none'");
      expect(html, act).toContain('I Do');
      expect(html, act).toContain('data-stem-di-misconceptions="1"');
      expect(HO.buildStemMathDiScriptHtml({ activity: act, title: st.title, mode: 'probe', items: st.items })).toBe('');
    }
    // Life Skills DI scripts across all 6 domains + mixed + Check omission
    for (const act of [...LIFE.ACTIVITIES, 'mixed']) {
      const items = act === 'mixed' ? LIFE.mixedDefaultBlocks().flatMap((b) => b.items) : LIFE.defaultStarterFor(act).items;
      const html = HO.buildLifeSkillsMathDiScriptHtml({ activity: act, title: act, mode: 'practice', items });
      expect(html, act).toContain("script-src 'none'");
      expect(html, act).toContain('I Do');
      expect(html, act).toContain('data-life-di-misconceptions="1"');
      expect(HO.buildLifeSkillsMathDiScriptHtml({ activity: act, title: act, mode: 'probe', items })).toBe('');
    }

    // 2. STEM Geometry Grid Practice-only outer-edge highlight & area/perimeter swap detection
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openWindows.push(dom.window);
    const doc = dom.window.document;
    const geoItem = STEM.starterById('geom_area_perimeter').items.find((it) => it.geoMode === 'tiles' && it.targetPerimeter && it.targetArea);
    expect(geoItem).toBeTruthy();
    const geoCtx = makeAdapterCtx(doc, false);
    STEM.ADAPTERS.stem_geometry_grid.render(geoItem, geoCtx);
    // Shade 14 connected tiles (area === targetPerimeter) to trigger classic area/perimeter swap
    const tiles = [...geoCtx.root.querySelectorAll('[data-geo-tile]')];
    for (let i = 0; i < Math.min(tiles.length, geoItem.targetPerimeter); i++) tiles[i].click();
    geoCtx.root.querySelector('[data-geo-submit]').click();
    expect(geoCtx.root.querySelector('[data-geo-edges="1"]')).toBeTruthy();
    expect(geoCtx._supports).toContain('diag_area_perimeter_swap');

    // 3. Life Skills Making Change Practice-only non-leaking Count-Up Milestone Strip
    const moneyItem = LIFE.defaultStarterFor('life_money').items.find((it) => it.task === 'make_change');
    expect(moneyItem).toBeTruthy();
    const lmCtx = makeAdapterCtx(doc, false);
    LIFE.ADAPTERS.life_money.render(moneyItem, lmCtx);
    expect(lmCtx.root.querySelector('[data-lm-countup]').hidden).toBe(true);
    lmCtx.root.querySelector('[data-ls-submit]').click(); // $0.00 -> miss!
    const cuBox = lmCtx.root.querySelector('[data-lm-countup]');
    expect(cuBox.hidden).toBe(false);
    expect(cuBox.textContent).toContain('Count-up guide: start at $6.35');
    expect(cuBox.textContent).toContain('$7.00 (next dollar)');
    expect(cuBox.textContent).not.toContain('$3.65');
    expect(lmCtx._supports).toContain('diag_change_countup');
    const lmChk = makeAdapterCtx(doc, true);
    LIFE.ADAPTERS.life_money.render(moneyItem, lmChk);
    expect(lmChk.root.querySelector('[data-lm-countup]')).toBeNull();

    // 4. Deep-links & bundle Check omission on packets-stem-lab.html & packets-life-skills.html
    const stPage = mountPage('packets-stem-lab.html', { hash: '#activity=stem_geometry_grid&script=1', extraScripts: ['packets_docx.js'] });
    expect(stPage.d.getElementById('step-3').hidden).toBe(false);
    expect(stPage.d.getElementById('download-di-script').hidden).toBe(false);
    stPage.d.getElementById('back-3').click();
    stPage.d.getElementById('back-2').click();
    const stProbe = stPage.d.querySelector('input[name="mode"][value="probe"]');
    stProbe.checked = true;
    stProbe.dispatchEvent(new stPage.w.Event('change', { bubbles: true }));
    stPage.d.getElementById('next-1').click();
    stPage.d.getElementById('next-2').click();
    expect(stPage.d.getElementById('download-di-script').hidden).toBe(true);
    await stPage.w.AlloStemLabPrint.downloadClassroomBundle();
    expect(listZipNames(stPage.downloads[stPage.downloads.length - 1].blob.bytes)).not.toContain('07-Teacher-DI-Script.html');

    const lsPage = mountPage('packets-life-skills.html', { hash: '#activity=life_money&script=1', extraScripts: ['packets_docx.js'] });
    expect(lsPage.d.getElementById('step-3').hidden).toBe(false);
    expect(lsPage.d.getElementById('download-di-script').hidden).toBe(false);
    lsPage.d.getElementById('back-3').click();
    lsPage.d.getElementById('back-2').click();
    const lsProbe = lsPage.d.querySelector('input[name="mode"][value="probe"]');
    lsProbe.checked = true;
    lsProbe.dispatchEvent(new lsPage.w.Event('change', { bubbles: true }));
    lsPage.d.getElementById('next-1').click();
    lsPage.d.getElementById('next-2').click();
    expect(lsPage.d.getElementById('download-di-script').hidden).toBe(true);
    await lsPage.w.AlloLifeSkillsPrint.downloadClassroomBundle();
    expect(listZipNames(lsPage.downloads[lsPage.downloads.length - 1].blob.bytes)).not.toContain('05-Teacher-DI-Script.html');
  });

  it('exports mathTeachingCsv, captures STEM/Life Skills misconceptions cleanly, renders CSV button & deep-links, and humanizes all follow-up math DI keys', async () => {
    const sessions = [
      {
        mode: 'practice',
        items: [
          { activity: 'math_ccc', word: '7 ' + X + ' 8', attempted: true, done: true, correct: false, firstTry: false, supports: 'taughtFact:1' },
          { activity: 'math_ccc', word: '7 ' + X + ' 8', attempted: true, done: true, correct: true, firstTry: true, supports: 'afterTeaching:1' },
          { activity: 'stem_geometry_grid', word: 'Area 12, Perimeter 14', attempted: true, done: true, correct: false, firstTry: false, supports: 'diag_area_perimeter_swap:2' },
          { activity: 'life_money', word: 'Make change from $10', attempted: true, done: true, correct: false, firstTry: false, supports: 'diag_change_countup:1' },
        ],
      },
      {
        mode: 'probe',
        items: [
          { activity: 'math_computation', word: '7 ' + X + ' 8', target: '56', attempted: true, correct: false, responses: ['15'] },
        ],
      },
    ];
    const rep = READER.mathTeachingReport(sessions);
    expect(rep.topStemActivity).toBe('stem_geometry_grid');
    expect(rep.topLifeActivity).toBe('life_money');
    const stemMisc = rep.misconceptions.find((m) => m.code === 'diag_area_perimeter_swap');
    expect(stemMisc.activityName).toBe('Geometry Grid Lab');
    const lifeMisc = rep.misconceptions.find((m) => m.code === 'diag_change_countup');
    expect(lifeMisc.activityName).toBe('Making Change & Budgeting');

    const csv = READER.mathTeachingCsv(sessions, 'CedarJay5');
    expect(csv.startsWith('\ufeff"student","section","item_or_pattern","activity","count","after_first_try","after_total","outcome_or_notes"\r\n')).toBe(true);
    expect(csv).toContain('fact_teaching');
    expect(csv).toContain('misconception_cue');
    expect(csv).toContain('Geometry Grid Lab');
    expect(csv).toContain('Making Change & Budgeting');
    expect(csv).toContain('check_error_pattern');

    // Follow-up UDL support analysis maps all Wave 2/3 math DI support keys to human labels
    const udl = FOLLOWUP.analyzeUdlSupports([
      {
        mode: 'practice',
        items: [
          { activity: 'math_rehearsal', attempted: true, done: true, correct: false, supports: 'taughtFact:1;adultMathFact:1' },
          { activity: 'symbol_runner', attempted: true, done: true, correct: true, supports: 'mathScaffold:1' },
          { activity: 'stem_geometry_grid', attempted: true, done: true, correct: false, supports: 'diag_area_perimeter_swap:1' },
          { activity: 'life_money', attempted: true, done: true, correct: true, supports: 'diag_change_countup:1' },
        ],
      },
    ]);
    const labels = udl.itemSupports.map((s) => s.label);
    expect(labels).toContain('Teach card shown (fact, worked)');
    expect(labels).toContain('Flagged for adult teaching (missed again)');
    expect(labels).toContain('Visual math retry scaffold');
    expect(labels).toContain('Misconception cue: area vs. perimeter');
    expect(labels).toContain('Count-up making-change guide');

    // Results page renders [data-math-teaching-csv] button & STEM/Life Skills #activity=&script=1 deep-links
    const page = mountPage('packets-results.html');
    const { w, d } = page;
    const sampleJson = JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'sess-w3-csv-1',
      packet: { id: 'w3-csv-test', version: 'r1', mode: 'practice' },
      lessonTitle: 'Mixed Math DI Practice',
      learnerName: 'WillowHawk3',
      startedAt: '2026-12-13T10:00:00Z',
      finishedAt: '2026-12-13T10:05:00Z',
      items: [
        { n: 1, itemId: 'g1', activity: 'stem_geometry_grid', word: 'Area 12', target: '12', responses: ['14'], attempts: 2, firstTry: false, correct: false, done: true, ms: 4000, supports: { diag_area_perimeter_swap: 1 } },
        { n: 2, itemId: 'l1', activity: 'life_money', word: 'Change from $10', target: '3.65', responses: ['2.65'], attempts: 2, firstTry: false, correct: false, done: true, ms: 4000, supports: { diag_change_countup: 1 } },
      ],
    });
    const fileInput = d.getElementById('files');
    const f = new w.File([sampleJson], 'w3-csv.json', { type: 'application/json' });
    f.text = async () => sampleJson;
    f.arrayBuffer = async () => new TextEncoder().encode(sampleJson).buffer;
    Object.defineProperty(fileInput, 'files', { configurable: true, value: [f] });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 120));

    const nameBtn = [...d.querySelectorAll('button')].find((b) => b.textContent.trim() === 'WillowHawk3')
      || d.getElementById('tab-learner')
      || [...d.querySelectorAll('button')].find((b) => /One student/i.test(b.textContent));
    if (nameBtn) nameBtn.click();
    const card = d.querySelector('[data-math-teaching-card="1"]');
    expect(card).toBeTruthy();
    const csvBtn = card.querySelector('[data-math-teaching-csv]');
    expect(csvBtn).toBeTruthy();
    const beforeDl = page.downloads.length;
    csvBtn.click();
    expect(page.downloads.length).toBe(beforeDl + 1);
    expect(page.downloads[page.downloads.length - 1].name).toContain('math-response-to-teaching__');
    const stemLink = [...card.querySelectorAll('a')].find((a) => a.getAttribute('href').includes('packets-stem-lab.html#activity=stem_geometry_grid&script=1'));
    const lifeLink = [...card.querySelectorAll('a')].find((a) => a.getAttribute('href').includes('packets-life-skills.html#activity=life_money&script=1'));
    expect(stemLink).toBeTruthy();
    expect(lifeLink).toBeTruthy();
  });
});
