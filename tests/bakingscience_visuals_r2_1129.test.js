// Baking Lab visuals pass, round 2 (2026-11-29). Pins:
// (1) Bake Diagnosis draws each case's SYMPTOM, labelled only with words quoted from the case,
//     never the cause, and the picture is the same before and after the answer is checked;
// (2) Recipe Scaler's to-scale bars: every scaled bar is exactly `factor` times its 1x outline and
//     its length over the flour bar is its baker's percentage (the tool's own scaleBakersFormula);
// (3) the Thermal Kinetics plot is drawn at its box's real width with 12-unit text, labels that do
//     not overlap, a legend that never truncates and a shape per series;
// (4) a pressed toggle has a cue that is not color (check mark; ring + underline in high contrast).
//
// BK_TOOL_FILE lets the same file run against an older copy of the tool to show what was red.

import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadTool, resetStemLab, makeCtx, renderTool, React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const { act } = require(resolve(process.cwd(), 'desktop/web-app/node_modules', 'react-dom/test-utils'));
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const TOOL_FILE = process.env.BK_TOOL_FILE || 'stem_lab/stem_tool_bakingscience.js';

let cfg, E, V;
beforeAll(() => {
  resetStemLab();
  cfg = loadTool(TOOL_FILE, 'bakingScience');
  E = window.BakingSciencePure;
  V = window.BakingScienceVisuals;
});

let mounted;
function mount(seed, extra) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  const spies = { xp: [], sr: [] };
  let latest = null, setter = null;
  function Harness() {
    const st = React.useState({ bakingScience: seed || {} });
    latest = st[0]; setter = st[1];
    const ctx = makeCtx(Object.assign({
      toolData: st[0], setToolData: st[1],
      addToast: () => {},
      awardXP: (...a) => { spies.xp.push(a); },
      announceToSR: (m) => { spies.sr.push(String(m)); },
    }, extra || {}));
    return cfg.render(ctx);
  }
  act(() => { root.render(React.createElement(Harness)); });
  const api = {
    host, spies,
    data: () => latest.bakingScience,
    patch: (p) => act(() => { setter((prev) => Object.assign({}, prev, { bakingScience: Object.assign({}, prev.bakingScience, p) })); }),
    button: (text) => [...host.querySelectorAll('button')].find((b) => (b.textContent || '').includes(text)),
    click: (text) => { const b = api.button(text); if (!b) throw new Error('no button: ' + text); act(() => { b.click(); }); return b; },
    unmount: () => { act(() => { root.unmount(); }); host.remove(); },
  };
  mounted.push(api);
  return api;
}
beforeEach(() => { mounted = []; });
afterEach(() => { mounted.forEach((m) => { try { m.unmount(); } catch (e) { /* gone */ } }); });

const ORDER = () => E.DIAGNOSIS_SCENARIOS.map((_, i) => i);
const GENERIC = ['expected', 'your bake', 'start'];

describe('Bake Diagnosis symptom pictures', () => {
  it('every case has a picture, and every label on it is quoted from that case\'s own symptom', () => {
    expect(V.SYMPTOM_SCENES).toBeTruthy();
    for (const s of E.DIAGNOSIS_SCENARIOS) {
      const scene = V.symptomScene(s.id);
      expect(scene, s.id).toBeTruthy();
      expect(scene.marks.length, s.id).toBeGreaterThan(0);
      for (const mk of scene.marks) {
        expect(s.symptom.toLowerCase(), s.id + ' quotes "' + mk.text + '"').toContain(mk.text.toLowerCase());
        expect(['actual', 'expected']).toContain(mk.on);
      }
    }
    expect(V.symptomScene('__proto__')).toBe(null);
    expect(V.symptomScene(undefined)).toBe(null);
  });

  it('draws the symptom before the answer is checked, with no cause words, and keeps the same picture after', () => {
    for (let i = 0; i < E.DIAGNOSIS_SCENARIOS.length; i++) {
      const s = E.DIAGNOSIS_SCENARIOS[i];
      const m = mount({ subtool: 'diagnosis', diagOrder: ORDER(), diagIdx: i });
      const pic = m.host.querySelector('[data-bk-fig="diagnosis"]');
      expect(pic, s.id).toBeTruthy();
      expect(pic.getAttribute('data-bk-symptom')).toBe(V.symptomScene(s.id).kind);
      expect(pic.getAttribute('role')).toBe('img');
      expect(pic.getAttribute('aria-label')).toContain(s.symptom);
      const allowed = V.symptomScene(s.id).marks.map((mk) => mk.text).concat(GENERIC);
      const texts = [...pic.querySelectorAll('text')].map((t) => t.textContent);
      for (const tx of texts) expect(allowed, s.id + ' label "' + tx + '"').toContain(tx);
      // No word of the correct cause may appear on the picture unless the symptom itself says it.
      const correct = s.options.find((o) => o.correct);
      const symptomWords = new Set(s.symptom.toLowerCase().match(/[a-z]+/g));
      const causeWords = (correct.text.toLowerCase().match(/[a-z]{4,}/g) || []).filter((w) => !symptomWords.has(w));
      const onPic = texts.join(' ').toLowerCase();
      for (const w of causeWords) expect(onPic, s.id + ' shows cause word ' + w).not.toContain(w);
      for (const tx of texts) expect(/\d+\s*°/.test(tx), s.id + ' adds a temperature').toBe(false);
      // Check an answer: the picture does not change (it never depended on the answer).
      const before = pic.outerHTML;
      const opt = [...m.host.querySelectorAll('button[aria-pressed]')].find((b) => b.getAttribute('aria-label') === correct.text);
      act(() => { opt.click(); });
      m.click('Check answer');
      expect(m.data().diagRevealed).toBe(true);
      expect(m.host.querySelector('[data-bk-fig="diagnosis"]').outerHTML).toBe(before);
      m.unmount();
    }
  });

  it('draws in light, dark and high contrast without errors, and high contrast keeps labels yellow on black', () => {
    for (const theme of [{}, { isDark: true }, { isContrast: true }]) {
      for (let i = 0; i < E.DIAGNOSIS_SCENARIOS.length; i++) {
        const html = renderTool('bakingScience', { bakingScience: { subtool: 'diagnosis', diagOrder: ORDER(), diagIdx: i } }, theme);
        expect(html).toContain('data-bk-fig="diagnosis"');
        if (theme.isContrast) {
          const svg = sliceBetween(html, 'data-bk-fig="diagnosis"', '</svg>', { file: TOOL_FILE, label: 'diagnosis svg' });
          const fills = [...svg.matchAll(/<text[^>]*fill="([^"]+)"/g)].map((x) => x[1].toLowerCase());
          for (const f of fills) expect(['#ffff00', '#fde047', '#00ff00']).toContain(f);
        }
      }
    }
  });
});

describe('Recipe Scaler to-scale bars', () => {
  it('each scaled bar is factor x its 1x outline and its share of the flour bar is its baker\'s %', () => {
    for (const r of E.RECIPE_PRESETS) {
      for (const f of [0.25, 0.5, 1, 2.5, 4]) {
        const model = E.scaleBakersFormula(r.id, f, {});
        const bars = V.scaleBars(model);
        expect(bars.factor).toBe(model.factor);
        const longest = Math.max(...bars.rows.map((x) => Math.max(x.basePct, x.scaledPct)));
        expect(longest).toBeCloseTo(100, 1);
        for (const row of bars.rows) {
          if (row.basePct > 0.5) expect(row.scaledPct / row.basePct, r.id + ' ' + row.name + ' @' + f).toBeCloseTo(model.factor, 1);
          const pctFromBars = row.scaledPct / bars.flourLinePct * 100;
          const ing = model.ingredients.find((x) => x.name === row.name);
          expect(Math.abs(pctFromBars - ing.bakersPct), r.id + ' ' + row.name).toBeLessThan(1.2);
        }
      }
    }
  });

  it('the bars on screen follow the slider and the flour lock, and earn no XP for looking', () => {
    const m = mount({ subtool: 'scaler', scaleRecipe: 'cookies', scaleFactor: 2 });
    const fig = m.host.querySelector('[data-bk-fig="scale-bars"]');
    expect(fig).toBeTruthy();
    expect(fig.getAttribute('data-bk-factor')).toBe('2');
    const rows = [...fig.querySelectorAll('[data-bk-bar]')];
    expect(rows.length).toBe(E.RECIPE_PRESETS.find((r) => r.id === 'cookies').ingredients.length);
    for (const el of rows) {
      const base = Number(el.getAttribute('data-bk-bar-base')), scaled = Number(el.getAttribute('data-bk-bar-scaled'));
      if (base > 0.5) expect(scaled / base).toBeCloseTo(2, 1);
    }
    expect(fig.textContent).toContain('flour = 100%');
    m.patch({ scaleFactor: 0.5 });
    expect(m.host.querySelector('[data-bk-fig="scale-bars"]').getAttribute('data-bk-factor')).toBe('0.5');
    m.patch({ scaleLockFlour: true, scaleLockFlourGrams: 560 });
    expect(m.host.querySelector('[data-bk-fig="scale-bars"]').getAttribute('data-bk-factor')).toBe('2');
    expect(m.spies.xp.length).toBe(0);
  });

  it('the altitude table keeps every column inside the card on a phone (no separate Physics role column)', () => {
    const html = renderTool('bakingScience', { bakingScience: { subtool: 'scaler', scalerAltitudeFt: 5000 } });
    const altSec = sliceBetween(html, 'data-baking-altitude-sim', null, { file: TOOL_FILE, label: 'altitude sim' });
    const table = sliceBetween(altSec, '<table', '</table>', { file: TOOL_FILE, label: 'altitude table' });
    const heads = (table.match(/<th /g) || []).length;
    expect(heads).toBe(4);
    expect(table).toContain('data-bk-alt-reason');
  });
});

describe('Thermal Kinetics plot', () => {
  it('lays x labels out with no overlap at any width, in °F and °C', () => {
    for (const unit of ['F', 'C']) {
      for (let w = 240; w <= 1100; w += 20) {
        const padL = 44, plotW = w - padL - 16;
        const ticks = [140, 180, 212, 285, 320, 400];
        const xs = ticks.map((t) => padL + (t - 120) / 320 * plotW);
        const labels = ticks.map((t) => (unit === 'C' ? E.fToC(t) + '°C' : t + '°F'));
        const widths = labels.map((s) => s.length * 7.6 + 2);
        const rows = V.tickRows(xs, widths, 6);
        for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) {
          if (rows[i] !== rows[j]) continue;
          const gap = (xs[j] - widths[j] / 2) - (xs[i] + widths[i] / 2);
          expect(gap, unit + ' w=' + w + ' ' + labels[i] + '/' + labels[j]).toBeGreaterThanOrEqual(6);
        }
        if (w >= 700) expect(Math.max(...rows), 'wide plots use one row').toBe(0);
      }
    }
  });

  it('renders 12-unit text, four legend entries with full names and a shape each, and four different high-contrast inks', () => {
    for (const theme of [{}, { isDark: true }, { isContrast: true }]) {
      const html = renderTool('bakingScience', { bakingScience: { subtool: 'oven', ovenTemp: 320 } }, theme);
      const svg = sliceBetween(html, 'data-bk-fig="kinetics"', '</svg>', { file: TOOL_FILE, label: 'kinetics svg' });
      const sizes = [...svg.matchAll(/font-size="([\d.]+)"/g)].map((x) => Number(x[1]));
      expect(sizes.length).toBeGreaterThan(6);
      for (const s of sizes) expect(s).toBeGreaterThanOrEqual(12);
      const sec = sliceBetween(html, 'data-baking-thermal-kinetics', null, { file: TOOL_FILE, label: 'thermal kinetics' });
      for (const id of ['proteinCoag', 'starchGel', 'maillard', 'caramelization']) {
        const chunk = sliceBetween(sec, 'data-bk-kin-legend="' + id + '"', '</div>', { file: TOOL_FILE, label: 'kinetics legend ' + id });
        expect(chunk).not.toContain('truncate');
        expect(/<(rect|polygon|circle)/.test(chunk), id + ' marker').toBe(true);
      }
      expect(sec).toContain('Starch gelatinization');
      if (theme.isContrast) {
        const strokes = [...svg.matchAll(/<polyline[^>]*stroke="([^"]+)"/g)].map((x) => x[1].toLowerCase());
        expect(new Set(strokes).size).toBe(4);
      }
    }
  });

  it('draws at the measured box width and stops observing on unmount', () => {
    const observed = [], disconnected = [];
    const realRO = window.ResizeObserver;
    const realRect = HTMLElement.prototype.getBoundingClientRect;
    window.ResizeObserver = class { constructor(cb) { this.cb = cb; } observe(el) { observed.push(el); } disconnect() { disconnected.push(1); } };
    HTMLElement.prototype.getBoundingClientRect = function () { return { width: 300, height: 100, top: 0, left: 0, right: 300, bottom: 100, x: 0, y: 0 }; };
    try {
      const m = mount({ subtool: 'oven', ovenTemp: 300 });
      const svg = m.host.querySelector('[data-bk-fig="kinetics"]');
      expect(svg.getAttribute('data-bk-kin-width')).toBe('300');
      expect(svg.getAttribute('viewBox').split(' ')[2]).toBe('300');
      expect(observed.length).toBeGreaterThan(0);
      m.unmount();
      expect(disconnected.length).toBeGreaterThan(0);
    } finally {
      window.ResizeObserver = realRO;
      HTMLElement.prototype.getBoundingClientRect = realRect;
    }
  });
});

describe('picture text stays 12 px on a phone, and high-contrast pills keep their ink', () => {
  const css = () => (document.getElementById('allo-baking-motion-css') || {}).textContent || '';

  it('the container rules make 13/14/15-unit labels at least 12 px in every width band down to 226 px', () => {
    const rules = [...css().matchAll(/@container \(max-width: (\d+)px\) \{([^@]*)\}/g)].map((m) => ({ max: Number(m[1]), body: m[2] }));
    expect(rules.length).toBe(3);
    expect(css()).toContain('.bk-cq { container-type: inline-size; }');
    const sizeIn = (body, base) => { const m = body.match(new RegExp('text\\[font-size="' + base + '"\\] \\{ font-size: (\\d+)px')); return m ? Number(m[1]) : base; };
    // [base units, viewBox width]: first-pass pictures (13 @300, 14 @320), diagnosis (14 @300), oven strip (15 @320)
    for (const [base, vb] of [[13, 300], [14, 320], [14, 300], [15, 320]]) {
      for (let w = 226; w <= 300; w += 0.5) {
        const band = rules.filter((r) => w <= r.max).sort((a, b) => a.max - b.max)[0];
        const units = band ? sizeIn(band.body, base) : base;
        expect(units * w / vb, base + '@' + vb + ' w=' + w).toBeGreaterThanOrEqual(11.99);
      }
    }
  });

  it('every scaling picture sits in a .bk-cq box', () => {
    const cases = [
      [{ subtool: 'leavening' }, 'viewBox="0 0 300 236"'],
      [{ subtool: 'emulsion' }, 'viewBox="0 0 300 206"'],
      [{ subtool: 'gluten' }, 'viewBox="0 0 300 226"'],
      [{ subtool: 'browning' }, 'viewBox="0 0 300 204"'],
      [{ subtool: 'browning' }, 'viewBox="0 0 300 132"'],
      [{ subtool: 'oven', ovenTemp: 320 }, 'viewBox="0 0 320 196"'],
      [{ subtool: 'oven', ovenTemp: 320 }, 'viewBox="0 0 320 86"'],
      [{ subtool: 'caramelHunt' }, 'viewBox="0 0 300 190"'],
      [{ subtool: 'diagnosis', diagOrder: ORDER(), diagIdx: 0 }, 'viewBox="0 0 300 170"'],
    ];
    for (const [seed, vb] of cases) {
      const m = mount(seed);
      const svg = m.host.querySelector('svg[' + vb + ']');
      expect(svg, seed.subtool + ' ' + vb).toBeTruthy();
      expect(svg.closest('.bk-cq'), seed.subtool + ' ' + vb).toBeTruthy();
      m.unmount();
    }
  });

  it('the menu hero keeps LAB REACTIONS and its three readings as page text, not 8-unit SVG text', () => {
    const html = renderTool('bakingScience', { bakingScience: { subtool: 'menu' } });
    expect(html).toContain('viewBox="0 0 184 116"');
    const heroSvg = sliceBetween(html, 'viewBox="0 0 184 116"', '</svg>', { file: TOOL_FILE, label: 'menu hero svg' });
    expect(heroSvg).not.toContain('LAB REACTIONS');
    expect(heroSvg).not.toMatch(/font-size="(8|8\.5|9)"/);
    for (const s of ['LAB REACTIONS', 'Maillard 285°F', 'Caramel 320°F']) expect(html).toContain(s);
  });

  it('high-contrast pills are black with bright ink (the host repaints black ink yellow)', () => {
    const lv = renderTool('bakingScience', { bakingScience: { subtool: 'leavening', leavAcid: 'lemon', leavBase: 'baking_soda', leavAmount: 60 } }, { isContrast: true });
    const pill = sliceBetween(lv, 'data-bk-co2', '>', { file: TOOL_FILE, label: 'co2 pill' });
    expect(pill).toMatch(/background:\s*(#000000|#000|rgb\(0, 0, 0\))/);
    expect(pill).not.toMatch(/color:\s*(#000000|#000|rgb\(0, 0, 0\))/);
    const ov = renderTool('bakingScience', { bakingScience: { subtool: 'oven', ovenTemp: 450 } }, { isContrast: true });
    expect(ov).not.toMatch(/background:#00ff00;color:#000000|background:\s*#00ff00;\s*color:\s*#000000/);
    const base = renderTool('bakingScience', { bakingScience: { subtool: 'leavening' } });
    expect(base).not.toContain('text-[0.625rem] font-normal mt-0.5 opacity-85');
  });

  it('the oven strip puts Steam and Caramel on the upper row so no two labels share a row too closely', () => {
    const html = renderTool('bakingScience', { bakingScience: { subtool: 'oven', ovenTemp: 320 } });
    const ys = {};
    for (const f of ['212', '310', '340', '400']) {
      const at = indexOfOrThrow(html, 'data-bk-scale-label="' + f + '"', { file: TOOL_FILE, label: 'oven strip label ' + f });
      const open = html.lastIndexOf('<text', at);
      expect(open).toBeGreaterThanOrEqual(0);
      ys[f] = Number(html.slice(open, at).match(/ y="([\d.]+)"/)[1]);
    }
    expect(ys['212']).toBe(ys['340']);
    expect(ys['310']).toBe(ys['400']);
    expect(ys['212']).toBeLessThan(ys['310']);
  });
});

describe('pressed toggles carry a cue that is not color', () => {
  it('Wet/Dry and the mode buttons show a check mark only when pressed', () => {
    const m = mount({ subtool: 'caramelHunt', caramelHunt: { temp: 300, time: 5, moisture: 'wet' } });
    const wet = m.host.querySelector('button[aria-label="Wet moisture"]');
    const dry = m.host.querySelector('button[aria-label="Dry moisture"]');
    expect(wet.getAttribute('aria-pressed')).toBe('true');
    expect(wet.textContent).toContain('✓');
    expect(dry.textContent).not.toContain('✓');
    m.unmount();
    const b = mount({ subtool: 'browning', brownDry: true });
    const pressed = [...b.host.querySelectorAll('button[aria-pressed="true"]')].map((x) => x.textContent);
    expect(pressed.some((t) => t.includes('✓') && t.includes('Dry'))).toBe(true);
    const free = b.button('Free Explore');
    expect(free.getAttribute('aria-pressed')).toBe('true');
    expect(free.textContent).toContain('✓');
    expect(b.button('Predict-Before-Bake').textContent).not.toContain('✓');
  });

  it('high contrast gives every pressed toggle an inner ring and an underline', () => {
    const css = (document.getElementById('allo-baking-motion-css') || {}).textContent || '';
    expect(css).toMatch(/\[data-baking-theme="contrast"\] button\[aria-pressed="true"\][^{]*\{[^}]*box-shadow: inset 0 0 0 3px #00ff00[^}]*text-decoration: underline/);
  });
});
