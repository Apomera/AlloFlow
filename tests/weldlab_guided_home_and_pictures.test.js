// The simulators were strong but the way in was not: the home screen stacked three
// headers above the learning path, twelve modules opened on paragraphs, nothing inside a
// module said where it sat, and the coach answered any question it did not understand
// with the station's default topic as though that were the answer.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { button, change, click, freshTool, mountState, node, unmountState } from './helpers/weldlab_interaction_mount.js';

const SRC = process.env.WELDLAB_SRC || 'stem_lab/stem_tool_weldlab.js';
const PICTURES = ['metallurgy', 'consumables', 'pipeWelding', 'robotic', 'inspection', 'safetyHealth', 'mathBlueprint', 'qualPrep', 'codes', 'underwater', 'defectDiagnose'];
const page = (data = {}, ctx = {}) => {
  const root = document.createElement('div');
  root.innerHTML = renderTool('weldLab', { weldLab: data }, ctx);
  return root;
};
const pathIds = () => {
  const src = readFileSync(resolve(process.cwd(), SRC), 'utf8');
  const block = src.slice(src.indexOf('var PATH_UNITS = ['), src.indexOf('var PATH_ORDER = [];'));
  return [...block.matchAll(/mods: \[([^\]]+)\]/g)].map((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]));
};

beforeEach(() => {
  localStorage.clear();
  delete window.__alloflowWeldLab;
  resetStemLab();
  loadTool(SRC, 'weldLab');
});

describe('WeldLab home', () => {
  it('opens with one header that says what welding is, then the modules, then saved work', () => {
    const root = page();
    expect(root.querySelectorAll('h1')).toHaveLength(1);
    const hero = root.querySelector('[data-weldlab-hero]');
    expect(hero.textContent).toContain('Welding melts metal so that two pieces become one.');
    expect(hero.querySelector('svg[role="img"]').getAttribute('aria-label')).toMatch(/arc melts/i);
    expect(hero.textContent).toContain('0 / 24 modules');
    const follows = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    const modules = root.querySelector('[data-weld-module-workspace]');
    expect(follows(hero, modules)).toBe(true);
    expect(follows(modules, root.querySelector('[data-weld-portfolio]'))).toBe(true);
  });

  it('gives all 24 modules a different picture, so a card can be told from its neighbour', () => {
    const cards = [...page().querySelectorAll('ol[aria-label="WeldLab learning path"] section ul button')];
    expect(cards).toHaveLength(24);
    expect(new Set(cards.map((c) => c.querySelector('svg[data-weld-preview]').innerHTML)).size).toBe(24);
  });
});

describe('WeldLab labelled pictures', () => {
  it.each(PICTURES)('%s: every number on the drawing is explained in a real list', (view) => {
    const pic = page({ view }).querySelector('[data-weld-big-picture="' + view + '"]');
    expect(pic, view).toBeTruthy();
    const numbers = [...pic.querySelectorAll('[data-weld-picture-badge]')].map((b) => b.getAttribute('data-weld-picture-badge'));
    const parts = [...pic.querySelectorAll('ol [data-weld-picture-part]')];
    expect(parts.length).toBeGreaterThanOrEqual(3);
    expect(parts.map((p) => p.getAttribute('data-weld-picture-part'))).toEqual(numbers);
    parts.forEach((p) => expect(p.textContent.length, p.textContent).toBeGreaterThan(20));
    const drawing = pic.querySelector('svg[role="img"]');
    expect(drawing.getAttribute('aria-label')).toContain(pic.querySelector('h2').textContent);
  });

  it.each([['dark', { isDark: true, theme: 'dark' }, 'rgb(15, 23, 42)'], ['contrast', { isContrast: true, theme: 'contrast' }, 'rgb(0, 0, 0)']])(
    'brings its own background in %s, because the card under it can still be white', (_name, ctx, background) => {
      PICTURES.forEach((view) => expect(page({ view }, ctx).querySelector('[data-weld-big-picture]').style.background, view).toBe(background));
    });

  it('draws the defect cut-aways from the Bead Lab model it says it uses', () => {
    const text = page({ view: 'defectDiagnose' }).querySelector('[data-weld-big-picture]').textContent;
    const { beadGeometry } = window.__WeldLabCore;
    const depth = (A, TS) => Math.round(beadGeometry(22, A, TS, 'mig', 'steel', 0.25).penetration / 0.25 * 100);
    expect(depth(180, 12)).toBe(70);
    expect(text).toContain('70%');
    expect(text).toContain('Only ' + depth(90, 12) + '%');
    expect(text).toContain('only ' + depth(180, 26) + '%');
    expect(depth(290, 12)).toBeGreaterThanOrEqual(100);
  });
});

describe('WeldLab wayfinding', () => {
  it('tells every module its unit and offers the next one on the learning path', () => {
    const units = pathIds(), order = units.flat();
    expect(order).toHaveLength(24);
    order.forEach((view, i) => {
      const root = page({ view }), at = units.findIndex((u) => u.includes(view));
      const strip = root.querySelector('[data-weld-unit-strip]').textContent;
      expect(strip, view).toContain('Unit ' + (at + 1) + ':');
      expect(strip, view).toContain('module ' + (units[at].indexOf(view) + 1) + ' of ' + units[at].length);
      expect(root.querySelector('[data-weld-next-module]').getAttribute('data-weld-next-module'), view).toBe(order[i + 1] || 'menu');
      expect(root.querySelector('[data-weld-unit-module][aria-current="page"]').getAttribute('data-weld-unit-module')).toBe(view);
    });
  });

  it.each([['a quiz', { quizMode: true }], ['a teacher lock', { teacherLock: true }]])('offers no way out of %s', (_name, ctx) => {
    const root = page({ view: 'metallurgy' }, ctx);
    expect(root.querySelector('[data-weld-unit-strip]')).toBeTruthy();
    expect(root.querySelector('[data-weld-unit-nav]')).toBeNull();
  });
});

describe('WeldLab heat scale', () => {
  it.each([[90, 20], [180, 6], [300, 7], [300, 5]])('marks the same tier the calculator names at %i A and %i in/min', (A, TS) => {
    const { heatInputTier } = window.__WeldLabCore;
    const net = (22 * A * 60) / (TS * 1000) * 0.8;
    const gauge = page({ view: 'heatInput', hi_V: 22, hi_A: A, hi_TS: TS, hi_process: 'mig' }).querySelector('[data-hi-tier-gauge]');
    expect(gauge.getAttribute('data-hi-tier-gauge')).toBe(heatInputTier(net));
    expect(gauge.textContent).toContain(net.toFixed(1) + ' kJ/in');
    expect(gauge.getAttribute('aria-label')).toContain(net.toFixed(1));
    // The names are in a key that wraps; inside the bar 'Excessive' was cut off on phones.
    expect([...gauge.querySelector('[data-hi-tier-key]').children].map((e) => e.textContent)).toEqual(['Low 0–25', 'Medium 25–50', 'High 50–75', 'Excessive 75+']);
  });
});

describe('WeldLab coach', () => {
  beforeEach(freshTool);
  afterEach(unmountState);
  const ask = async (words) => {
    await change(node().querySelector('#weld-coach-query'), words);
    await click(node().querySelector('[data-weld-coach-submit]'));
    return [node().querySelector('[data-weld-coach-status]'), node().querySelector('[data-weld-coach-brief]').getAttribute('data-weld-coach-brief')];
  };

  it('understands plain words, keeps the technical ones, and admits a miss', async () => {
    const app = await mountState({ view: 'metallurgy' });
    await click(button('Open the coach'));
    await click(button('🛠️ Ask about a defect'));
    for (const [words, id] of [['why does my weld have holes in it?', 'porosity'], ['I blew a hole in the metal', 'burnthrough'], ['the bead did not stick to the plate', 'lackOfFusion'],
      ['too many amps?', 'heatInput'], ['what gas do I use', 'shieldingGas'], ['undercut 290A', 'undercut'], ['E7018 oven', 'porosity'], ['my weld cracked', 'coldCracking'], ['6GR', 'wpsEssential']]) {
      const [status, brief] = await ask(words);
      expect([words, status.getAttribute('data-weld-coach-status'), brief]).toEqual([words, 'found', id]);
    }
    const before = JSON.stringify(app.latest());
    const [status] = await ask('pizza');
    expect(status.getAttribute('data-weld-coach-status')).toBe('missed');
    expect(status.getAttribute('role')).toBe('status');
    expect(status.textContent).toContain('I have no answer for “pizza”');
    // A question it could not answer earns nothing.
    expect(JSON.stringify(app.latest())).toBe(before);
  });
});
