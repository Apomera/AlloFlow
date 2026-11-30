// AI Literacy Lab, visuals pass round 2 (2026-11-29): dark and high-contrast repair, light-theme
// contrast fixes, the rebuilt "confident but wrong" scatter, the live "When to use AI" decision tree,
// the Prompt Anatomy top bar and 44px targets.
//
// The dark / contrast repair is one palette helper (LLM_THEME, window.LlmLiteracyTheme): render() swaps
// `h` for a themed createElement in dark / contrast only, so light renders exactly as before.
//
// Fail-first: LLM_R2_SOURCE=<path to start_r2.js> runs this file against the pre-pass copy.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { React, ReactDOMClient, resetStemLab, makeCtx } from './helpers/stem_widgets_smoke_harness.js';

const require = createRequire(import.meta.url);
const { act } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils'));
const SOURCE_PATH = process.env.LLM_R2_SOURCE || 'stem_lab/stem_tool_llm_literacy.js';
const source = readFileSync(SOURCE_PATH, 'utf8');

function load() {
  delete window.LlmLiteracyVis; delete window.LlmLiteracyPure; delete window.LlmLiteracyTheme; delete window.LlmLiteracyUdl;
  for (const id of ['allo-llm-literacy-theme-css']) document.getElementById(id)?.remove();
  resetStemLab();
  new Function(source)();
}

// ── color math (independent of the tool) ──
function parse(c) {
  const s = String(c || '').trim().toLowerCase();
  if (s === 'white') return { r: 255, g: 255, b: 255, a: 1 };
  let m = /^#([0-9a-f]{3,8})$/.exec(s);
  if (m) {
    let x = m[1]; if (x.length <= 4) x = x.split('').map((ch) => ch + ch).join('');
    return { r: parseInt(x.slice(0, 2), 16), g: parseInt(x.slice(2, 4), 16), b: parseInt(x.slice(4, 6), 16), a: x.length === 8 ? parseInt(x.slice(6, 8), 16) / 255 : 1 };
  }
  m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+))?\s*\)$/.exec(s);
  if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] == null ? 1 : +m[4] };
  return null;
}
const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
const over = (t, b) => ({ r: t.r * t.a + b.r * (1 - t.a), g: t.g * t.a + b.g * (1 - t.a), b: t.b * t.a + b.b * (1 - t.a), a: 1 });
function ratio(a, b) { const x = lum(typeof a === 'string' ? parse(a) : a), y = lum(typeof b === 'string' ? parse(b) : b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
const colorsIn = (s) => (String(s || '').match(/#[0-9a-f]{3,8}\b|rgba?\([^()]*\)/gi) || []).map(parse).filter(Boolean);

// Every hex literal the tool writes into a background / color / border style or an SVG fill.
function literals(kind) {
  const re = kind === 'bg' ? /\b(?:background|backgroundColor)\s*:\s*'([^']*)'/g : /\bcolor\s*:\s*'(#[0-9a-fA-F]{3,8})'/g;
  const out = new Set();
  for (const m of source.matchAll(re)) for (const h of (m[1].match(/#[0-9a-fA-F]{3,8}\b/g) || [])) out.add(h.toLowerCase());
  return [...out];
}

describe('palette helper (LLM_THEME)', () => {
  beforeEach(load);

  it('is exported and leaves light theme alone: no mode means the very same createElement and props', () => {
    const T = window.LlmLiteracyTheme;
    expect(T).toBeTruthy();
    const ce = React.createElement;
    expect(T.createElementFor(ce, null)).toBe(ce);
    const p = { style: { background: '#fff', color: '#0f172a', border: '1px solid #e2e8f0' } };
    expect(T.props('div', p, null)).toBe(p);
    expect(T.color('#f0fdf4', 'bg', null)).toBe('#f0fdf4');
  });

  it('dark: every pale tint the tool paints, under every text color the tool writes, reads at 4.5:1 or better', () => {
    const T = window.LlmLiteracyTheme;
    const bgs = literals('bg').filter((h) => T.color(h, 'bg', 'dark') !== h); // the tints it moves
    const fgs = literals('fg').concat(['#f1f5f9', '#cbd5e1', '#94a3b8', '#a78bfa', '#60a5fa', '#34d399', '#f87171', '#fbbf24']);
    expect(bgs.length).toBeGreaterThanOrEqual(20);
    expect(fgs.length).toBeGreaterThanOrEqual(25);
    let worst = 99, pair = '';
    for (const b of bgs.concat(['#0f172a', '#1e293b'])) for (const f of fgs) {
      const r = ratio(T.color(f, 'fg', 'dark'), T.color(b, 'bg', 'dark'));
      if (r < worst) { worst = r; pair = f + ' on ' + b; }
    }
    expect(worst, pair).toBeGreaterThanOrEqual(4.5);
  });

  it('contrast: same check on black, at 7:1 or better', () => {
    const T = window.LlmLiteracyTheme;
    const bgs = literals('bg').filter((h) => T.color(h, 'bg', 'contrast') !== h).concat(['#000000']);
    const fgs = literals('fg').concat(['#ffffff', '#fbbf24', '#ffff00']);
    for (const b of bgs) expect(T.color(b, 'bg', 'contrast'), b).toBe('#000000');
    let worst = 99, pair = '';
    for (const b of bgs) for (const f of fgs) { const r = ratio(T.color(f, 'fg', 'contrast'), T.color(b, 'bg', 'contrast')); if (r < worst) { worst = r; pair = f + ' on ' + b; } }
    expect(worst, pair).toBeGreaterThanOrEqual(7);
  });

  it('a bright fill that stays gets whichever ink reads best on it (4.5:1+), gradients and own-themed parts are left alone', () => {
    const T = window.LlmLiteracyTheme;
    for (const mode of ['dark', 'contrast']) {
      for (const fill of ['#60a5fa', '#f87171', '#a78bfa', '#fbbf24', '#34d399', '#7c3aed', '#0d9488', '#db2777', '#2563eb', '#b45309', '#14b8a6']) {
        for (const ink of ['#fff', '#ffffff', '#0f172a', '#f1f5f9']) {
          const out = T.props('button', { style: { background: fill, color: ink } }, mode).style;
          expect(ratio(out.color, out.background), mode + ' ' + ink + ' on ' + fill + ' -> ' + out.color + ' on ' + out.background).toBeGreaterThanOrEqual(4.5);
        }
      }
      const g = { style: { background: 'linear-gradient(135deg, #1e293b 0%, #312e81 50%, #581c87 100%)', color: '#fff' } };
      expect(T.props('div', g, mode)).toBe(g);
      const own = { 'data-ll-theme': 'own', style: { background: '#fff', color: '#0f172a' } };
      expect(T.props('div', own, mode)).toBe(own);
    }
  });

  it('deepen() keeps the hue and reaches the asked contrast (used for light-theme fixes)', () => {
    const T = window.LlmLiteracyTheme;
    for (const c of ['#0891b2', '#0d9488', '#db2777', '#14b8a6', '#f59e0b', '#22c55e', '#0ea5e9', '#fbbf24']) {
      const d = T.deepen(c, '#ffffff', 4.6);
      expect(ratio(d, '#ffffff'), c).toBeGreaterThanOrEqual(4.6);
    }
    expect(T.deepen('#1d4ed8', '#ffffff', 4.6)).toBe('#1d4ed8'); // already fine: unchanged
  });
});

// ── mounted ──
let root, container, said, xp;
function mount(initial, ctxExtra) {
  said = []; xp = [];
  const state = { llmLiteracy: initial || {} };
  function Host() {
    const [data, setData] = React.useState(state);
    return window.StemLab._registry.llmLiteracy.render(makeCtx({ toolData: data, setToolData: setData, announceToSR: (m) => said.push(String(m)), awardXP: (...a) => xp.push(a), ...(ctxExtra || {}) }));
  }
  container = document.createElement('div'); document.body.append(container);
  root = ReactDOMClient.createRoot(container);
  act(() => root.render(React.createElement(Host)));
}
function unmount() { if (root) act(() => root.unmount()); container?.remove(); root = null; }
const buttons = (scope) => [...(scope || container).querySelectorAll('button')];
const btn = (text, scope) => buttons(scope).find((el) => el.textContent.includes(text));
const click = (el) => { expect(el).toBeTruthy(); act(() => el.click()); };
const home = () => { const b = container.querySelector('button[aria-label="Back to AI Literacy Lab home"]') || btn('All sections'); if (b) click(b); };
const SECTIONS = ['How LLMs Work', 'Why LLMs Get Things Wrong', 'Prompt Craft', 'Prompt Anatomy', 'Hallucination Spotter', 'When to Use AI', 'Quick Reference'];
function setValue(el, value) {
  const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  act(() => { Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })); });
}

// Inline-style contrast walk: text color (own or inherited inline) against the nearest painted inline
// background (gradients: worst opaque stop; translucent fills composited). The base is the surface the
// theme gives the tool (dark: #0f172a card from the tool's own CSS; contrast: #000).
function inlineContrastFailures(base, baseInk) {
  const fails = [];
  for (const el of container.querySelectorAll('*')) {
    if (el.closest('svg') || el.closest('[data-ll-theme="own"]')) continue;
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    if (!own || !/[\p{L}\p{N}]/u.test(own)) continue;
    if (el.closest('[aria-hidden="true"]')) continue;
    if (el.closest('.sr-only') || (el.style.clip && /rect\(0/.test(el.style.clip))) continue;
    let ink = null, alpha = 1;
    for (let e = el; e && e !== container; e = e.parentElement) {
      if (!ink && e.style && e.style.color) ink = parse(e.style.color);
      if (e.style && e.style.opacity) alpha *= Number(e.style.opacity) || 1;
    }
    ink = ink || parse(baseInk);
    if (!ink) continue;
    const layers = [];
    let cands = null;
    for (let e = el; e && e !== container; e = e.parentElement) {
      const bgs = colorsIn((e.style && (e.style.background || e.style.backgroundColor)) || '');
      if (!bgs.length) continue;
      const opaque = bgs.filter((c) => c.a >= 0.99);
      if (bgs.length === 1 && bgs[0].a < 0.99) { layers.push(bgs[0]); continue; }
      if (opaque.length) { cands = opaque; break; }
      layers.push(...bgs);
    }
    cands = cands || [parse(base)];
    let worst = 99, at = null;
    for (const c0 of cands) { let c = c0; for (let i = layers.length - 1; i >= 0; i--) c = over(layers[i], c); const f = over({ ...ink, a: ink.a * alpha }, c); const r = ratio(f, c); if (r < worst) { worst = r; at = c; } }
    const px = parseFloat(el.style.fontSize) || 14; const bold = Number(el.style.fontWeight) >= 700;
    const need = (px >= 24 || (bold && px >= 18.66)) ? 3 : 4.5;
    if (worst < need) fails.push(worst.toFixed(2) + ' "' + own.slice(0, 40) + '"');
  }
  return fails;
}

describe('dark and high contrast, measured on the rendered tool', () => {
  beforeEach(() => { vi.useFakeTimers(); localStorage.setItem('alloLlmLitSeenWelcome', '1'); load(); });
  afterEach(() => { unmount(); vi.clearAllTimers(); vi.useRealTimers(); });

  for (const [theme, ctxExtra, base, ink] of [['dark', { isDark: true, theme: 'dark' }, '#0f172a', '#f1f5f9'], ['contrast', { isContrast: true, theme: 'contrast' }, '#000000', '#ffffff']]) {
    it(theme + ': home and all seven sections have no text under 4.5:1 against its inline background', () => {
      mount(null, ctxExtra);
      const report = {};
      const homeFails = inlineContrastFailures(base, ink);
      if (homeFails.length) report.home = homeFails;
      for (const s of SECTIONS) {
        home();
        click(btn(s));
        const f = inlineContrastFailures(base, ink);
        if (f.length) report[s] = f.slice(0, 8);
      }
      expect(report).toEqual({});
    });
  }

  it('the dark surface rule paints this tool\'s host card dark (the shell draws it white in dark)', () => {
    const css = document.getElementById('allo-llm-literacy-theme-css');
    expect(css).toBeTruthy();
    expect(css.textContent).toMatch(/\[data-stem-theme="dark"\] \[data-stem-tool-surface="llmLiteracy"\]\{background:#0f172a!important/);
    expect(css.textContent).not.toMatch(/theme="light"|theme-default/);
  });

  it('light keeps its hard-coded cards: Quick Reference cards stay white with the light palette', () => {
    mount();
    click(btn('Quick Reference'));
    const card = container.querySelector('.llm-lit-print-card');
    expect(card.style.background).toMatch(/rgb\(255, 255, 255\)|#fff/);
  });
});

describe('light-theme fixes measured in section 1 (round-1 findings)', () => {
  beforeEach(() => { vi.useFakeTimers(); localStorage.setItem('alloLlmLitSeenWelcome', '1'); load(); });
  afterEach(() => { unmount(); vi.clearAllTimers(); vi.useRealTimers(); });

  it('table-of-contents chips, pipeline titles and badges, thermometer and temperature labels reach 4.5:1', () => {
    mount({ seenAnchors: { 'llm-lit-s1-loop': true } });
    click(btn('How LLMs Work'));
    const nav = container.querySelector('[role="navigation"][aria-label="Sub-sections"]');
    for (const b of nav.querySelectorAll('button')) {
      const chip = parse(b.style.background) || parse('#ffffff');
      const bg = chip.a < 1 ? over(chip, over({ ...parse('#2563eb'), a: 0.04 }, parse('#f8fafc'))) : chip;
      expect(ratio(parse(b.style.color), bg), b.textContent).toBeGreaterThanOrEqual(4.5);
      expect(parseFloat(b.style.fontSize)).toBeGreaterThanOrEqual(12);
      expect(parseFloat(b.style.minHeight)).toBeGreaterThanOrEqual(44);
    }
    const steps = [...container.querySelectorAll('a[aria-label^="Step "]')];
    expect(steps).toHaveLength(6);
    for (const a of steps) {
      const badge = a.querySelector('span[aria-hidden="true"]');
      expect(ratio(parse(badge.style.color), parse(badge.style.background)), a.getAttribute('aria-label')).toBeGreaterThanOrEqual(4.5);
      const title = a.querySelector('div > span');
      expect(ratio(parse(title.style.color), '#ffffff'), title.textContent).toBeGreaterThanOrEqual(4.5);
    }
    for (const label of ['0.2\ncool', '0.7\nbalanced', '1.2\nwild']) {
      const el = [...container.querySelectorAll('div')].find((d) => d.textContent === label && d.children.length === 0);
      expect(el, label).toBeTruthy();
      expect(ratio(parse(el.style.color), '#f8fafc'), label).toBeGreaterThanOrEqual(4.5);
      expect(parseFloat(el.style.fontSize)).toBeGreaterThanOrEqual(12);
    }
    const wild = [...container.querySelectorAll('div')].find((d) => d.textContent === 'Temp 1.2 — wild' && d.children.length === 0);
    expect(ratio(parse(wild.style.color), '#f8fafc')).toBeGreaterThanOrEqual(4.5);
  });
});

describe('section 2 scatter: readable, shape as well as color, same made-up data', () => {
  beforeEach(() => { vi.useFakeTimers(); localStorage.setItem('alloLlmLitSeenWelcome', '1'); load(); });
  afterEach(() => { unmount(); vi.clearAllTimers(); vi.useRealTimers(); });

  it('keeps the eight points, gives each kind its own shape, a key naming every point, and the illustration note', () => {
    mount();
    click(btn('Why LLMs Get Things Wrong'));
    const card = container.querySelector('#llm-lit-s2-scatter');
    const fig = card.querySelector('[data-ll-fig="scatter"]');
    expect(fig).toBeTruthy();
    const kinds = [...fig.querySelectorAll('[data-ll-pt]')].map((g) => g.getAttribute('data-ll-pt'));
    expect(kinds).toEqual(['wrong', 'wrong', 'wrong', 'wrong', 'partly', 'right', 'right', 'right']);
    // shape carries meaning: wrong = cross (lines), partly = diamond (path), right = circle
    const shapeOf = (k) => { const g = fig.querySelector('[data-ll-pt="' + k + '"]'); return g.querySelector('circle') ? 'circle' : (g.querySelector('path') ? 'diamond' : (g.querySelectorAll('line').length >= 2 ? 'cross' : '?')); };
    expect([shapeOf('wrong'), shapeOf('partly'), shapeOf('right')]).toEqual(['cross', 'diamond', 'circle']);
    // the data: same coordinates as before the rebuild (titles carry them)
    const titles = [...fig.querySelectorAll('[data-ll-pt] title')].map((t) => t.textContent);
    expect(titles).toEqual(['fake citation — confidence 94%, correct 6%', 'math error — confidence 88%, correct 12%', 'fake event — confidence 92%, correct 20%', 'stale fact — confidence 90%, correct 25%', 'biased framing — confidence 72%, correct 65%', 'correct fact — confidence 95%, correct 92%', 'correct def. — confidence 87%, correct 95%', 'right answer — confidence 93%, correct 88%']);
    const key = fig.querySelector('[data-ll-key="scatter"]').textContent;
    for (const t of ['fake citation', 'math error', 'fake event', 'stale fact', 'biased framing', 'correct fact', 'correct def.', 'right answer']) expect(key).toContain(t);
    expect(card.textContent).toContain('Illustration. The dots are made-up examples for teaching. They are not measurements.');
  });

  // Narrowest real width: a 390 phone in the DARK host (shell 10px + white card 10px padding each side,
  // section 20px, card 16px + 4px border) leaves 273px for the picture (measured in the browser).
  it('every label is 12px+ when the picture is 273px wide, and the danger label clears the marks', () => {
    mount();
    click(btn('Why LLMs Get Things Wrong'));
    const svg = container.querySelector('[data-ll-fig="scatter"] svg[role="img"]');
    const vb = svg.getAttribute('viewBox').split(' ').map(Number);
    const scale = 273 / vb[2];
    for (const t of svg.querySelectorAll('text')) expect(Number(t.getAttribute('font-size')) * scale, t.textContent).toBeGreaterThanOrEqual(12);
    const label = svg.querySelector('[data-ll-label="danger"]');
    const lx = Number(label.getAttribute('x')), ly = Number(label.getAttribute('y'));
    const half = (label.textContent.length * 14 * 0.72) / 2; // generous bold-caps width estimate
    for (const g of svg.querySelectorAll('[data-ll-pt]')) {
      const xs = [...g.querySelectorAll('circle,line,path')].flatMap((m) => m.tagName === 'circle' ? [Number(m.getAttribute('cx'))] : m.tagName === 'line' ? [Number(m.getAttribute('x1')), Number(m.getAttribute('x2'))] : (m.getAttribute('d').match(/[\d.]+/g) || []).filter((_, i) => i % 2 === 0).map(Number));
      const ys = [...g.querySelectorAll('circle,line,path')].flatMap((m) => m.tagName === 'circle' ? [Number(m.getAttribute('cy'))] : m.tagName === 'line' ? [Number(m.getAttribute('y1')), Number(m.getAttribute('y2'))] : (m.getAttribute('d').match(/[\d.]+/g) || []).filter((_, i) => i % 2 === 1).map(Number));
      const overlapX = Math.min(...xs) - 8 < lx + half && Math.max(...xs) + 8 > lx - half;
      const overlapY = Math.min(...ys) - 6 < ly + 19 && Math.max(...ys) + 6 > ly - 14; // two lines: ly-14 .. ly+17+2
      expect(overlapX && overlapY, 'danger label overlaps a mark').toBe(false);
    }
  });
});

describe('section 6: the decision tree lights the student\'s own path and agrees with the text', () => {
  beforeEach(() => { vi.useFakeTimers(); localStorage.setItem('alloLlmLitSeenWelcome', '1'); load(); });
  afterEach(() => { unmount(); vi.clearAllTimers(); vi.useRealTimers(); });

  const HEADLINE = { 'This looks like a scaffold case.': 'scaffold', 'Be careful — this leans toward substitute.': 'substitute_risk', 'Mixed — it depends on the skill.': 'mixed' };
  const textVerdict = () => {
    const el = [...container.querySelectorAll('div')].find((d) => d.children.length === 0 && Object.prototype.hasOwnProperty.call(HEADLINE, d.textContent));
    return el ? HEADLINE[el.textContent] : 'none';
  };

  it('for every combination of answers, the lit leaf is the verdict the text gives, and no leaf lights before all three answers exist', () => {
    mount();
    click(btn('When to Use AI'));
    const sit = container.querySelector('textarea[aria-label="Describe your situation"]');
    const skill = container.querySelector('input[aria-label="Name the skill this assignment is practicing"]');
    const SITS = ['', '   ', 'I cannot focus long enough to write the intro.'];
    const SKILLS = ['', '  ', 'write a lab intro', 'writing a lab intro', 'Explain photosynthesis', 'type faster', 'organize my notes', 'RECALL dates', 'analyze data'];
    const BARRIERS = [null, 'Mechanical', 'Cognitive'];
    let checked = 0; const seen = new Set();
    for (const b of BARRIERS) for (const s of SITS) for (const k of SKILLS) {
      // reset, then answer
      const reset = btn('Reset'); if (reset) click(reset);
      setValue(sit, s); setValue(skill, k);
      if (b) click(buttons().find((el) => el.textContent.startsWith(b)));
      const fig = container.querySelector('[data-ll-fig="udl-tree"]');
      const v = fig.getAttribute('data-ll-verdict');
      expect(v, JSON.stringify([s, k, b])).toBe(textVerdict());
      const litLeaves = [...fig.querySelectorAll('[data-ll-leaf][data-ll-on="true"]')].map((g) => g.getAttribute('data-ll-leaf'));
      const litEdges = [...fig.querySelectorAll('[data-ll-edge][data-ll-on="true"]')].map((g) => g.getAttribute('data-ll-edge')).sort();
      if (v === 'none') {
        expect(litLeaves).toEqual([]);
        expect(litEdges).toEqual([]);
        expect(fig.querySelector('figcaption').textContent).toContain('No direction is shown until then');
      } else {
        expect(litLeaves).toEqual([v]);
        const expected = { scaffold: ['mech', 'start'], substitute_risk: ['cog', 'start', 'yes'], mixed: ['cog', 'no', 'start'] }[v];
        expect(litEdges).toEqual(expected);
        expect(fig.querySelector('svg').getAttribute('aria-label')).toBe(fig.querySelector('figcaption').textContent);
      }
      seen.add(v); checked++;
    }
    expect(checked).toBe(81);
    expect([...seen].sort()).toEqual(['mixed', 'none', 'scaffold', 'substitute_risk']);
    expect(xp).toEqual([]);
  });

  it('tree text is 12px+ at 273px wide and the picture has a text alternative before any answer', () => {
    mount();
    click(btn('When to Use AI'));
    const svg = container.querySelector('[data-ll-fig="udl-tree"] svg');
    const scale = 273 / Number(svg.getAttribute('viewBox').split(' ')[2]);
    for (const t of svg.querySelectorAll('text')) expect(Number(t.getAttribute('font-size')) * scale, t.textContent).toBeGreaterThanOrEqual(12);
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toContain('Fill in all three steps');
    expect(container.querySelector('[data-ll-caption="udl-tree"]').getAttribute('aria-live')).toBe('polite');
  });

  it('the tree names the word the verdict used (and shows when it found none)', () => {
    mount();
    click(btn('When to Use AI'));
    setValue(container.querySelector('textarea[aria-label="Describe your situation"]'), 'lab report');
    setValue(container.querySelector('input[aria-label="Name the skill this assignment is practicing"]'), 'Explain photosynthesis');
    click(buttons().find((el) => el.textContent.startsWith('Cognitive')));
    const word = container.querySelector('[data-ll-word]');
    expect(word.getAttribute('data-ll-word')).toBe('Explain');
    expect(word.textContent).toBe('found: "Explain"');
    setValue(container.querySelector('input[aria-label="Name the skill this assignment is practicing"]'), 'writing a lab intro');
    expect(container.querySelector('[data-ll-word]').textContent).toBe('none found');
    expect(container.querySelector('[data-ll-fig="udl-tree"]').getAttribute('data-ll-verdict')).toBe('mixed');
  });

  it('treePath agrees with the shared skill test exhaustively on a word list', () => {
    const U = window.LlmLiteracyUdl;
    for (const w of ['learn', 'practice', 'understand', 'write', 'solve', 'think', 'reason', 'explain', 'remember', 'recall', 'learning', 'writing', 'analyze', 'compose', 'type', 'organize', '']) {
      const p = U.treePath('x', w || ' ', 'cognitive');
      expect(p.leaf, w).toBe(!w.trim() ? null : (U.CORE_SKILL_RE.test(w) ? 'substitute_risk' : 'mixed'));
      expect(U.treePath('x', w || ' ', 'mechanical').leaf).toBe(w.trim() ? 'scaffold' : null);
    }
  });
});

describe('Prompt Anatomy top bar and touch targets', () => {
  beforeEach(() => { vi.useFakeTimers(); localStorage.setItem('alloLlmLitSeenWelcome', '1'); load(); });
  afterEach(() => { unmount(); vi.clearAllTimers(); vi.useRealTimers(); });

  it('Prompt Anatomy has the shared back bar in its intro and during a round, and it goes home', () => {
    mount();
    click(btn('Prompt Anatomy'));
    const back = () => container.querySelector('button[aria-label="Back to AI Literacy Lab home"]');
    expect(back()).toBeTruthy();
    expect(container.querySelector('h2').textContent).toBe('4. Prompt Anatomy');
    click(btn('Start'));
    expect(back()).toBeTruthy();
    click(back());
    expect(btn('Prompt Anatomy')).toBeTruthy();
    expect(container.querySelector('button[aria-label="Back to AI Literacy Lab home"]')).toBeNull();
  });

  it('the trust inquiry (reached from Quick Reference) has the back bar too', () => {
    mount();
    click(btn('Quick Reference'));
    click(btn('Continue: 8.'));
    expect(container.querySelector('h2').textContent).toBe('8. Inquiry: Trust Calibration');
    click(container.querySelector('button[aria-label="Back to AI Literacy Lab home"]'));
    expect(btn('Quick Reference')).toBeTruthy();
  });

  it('one stylesheet rule lifts every tool button to 44px and its 10-11px text to 12px', () => {
    const css = document.getElementById('allo-llm-literacy-theme-css').textContent;
    expect(css).toContain('[data-llm-literacy-root] button:not(.llm-lit-term){min-height:44px}');
    expect(css).toMatch(/font-size: 11px[^{]*\{font-size:12px!important\}/);
  });
});
