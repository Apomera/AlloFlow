// Microbiology Lab visuals pass, round 2 (2026-11-29): protist model drawings built only from each card's
// own words, the Earth-history year strip (hidden until a prediction, every date from microCosmicCalendar),
// a readable biofilm picture and Snow map, a true log-scale header, a nitrogen-cycle diagram driven by the
// Plant Microbes step buttons, and 44 px controls.
//
// Fail-first: MICROBIOLOGY_VISUALS_R2_SOURCE=C:/tmp/steam_visuals_1129/microbiology/start_r2.js runs this
// same file against the pre-round-2 copy, where these tests fail (no protist / calendar / nitrogen figures,
// 5 px biofilm text, 3-4 px map labels, evenly spaced "log" dots).
import fs from 'node:fs';
import { sliceBetween } from './helpers/anchored_slice.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const SOURCE = process.env.MICROBIOLOGY_VISUALS_R2_SOURCE || 'stem_lab/stem_tool_microbiology.js';
const START_R2 = 'C:/tmp/steam_visuals_1129/microbiology/start_r2.js';
const act = React.act, priorAct = globalThis.IS_REACT_ACT_ENVIRONMENT;
let tool, mounted;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  resetStemLab();
  tool = loadTool(SOURCE, 'microbiology');
});
afterEach(() => {
  if (mounted) { act(() => mounted.root.unmount()); mounted.container.remove(); mounted = null; }
  globalThis.IS_REACT_ACT_ENVIRONMENT = priorAct;
  vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers();
});
const V = () => window.__MicrobiologyCore.visuals;
function mount(seed = {}) {
  if (mounted) { act(() => mounted.root.unmount()); mounted.container.remove(); mounted = null; }
  const container = document.createElement('div'); document.body.appendChild(container);
  const view = { container, root: ReactDOMClient.createRoot(container), state: null, awardXP: vi.fn() };
  function Host() {
    const [data, setData] = React.useState({ microbiology: { ...seed } });
    view.state = data.microbiology;
    return tool.render(makeCtx({ toolData: data, setToolData: setData, awardXP: view.awardXP }));
  }
  mounted = view; act(() => view.root.render(React.createElement(Host))); return view;
}
const $ = (selector) => mounted.container.querySelector(selector);
const $$ = (selector) => [...mounted.container.querySelectorAll(selector)];
function click(node) { expect(node).toBeTruthy(); act(() => node.click()); }
function noBadNumbers(root) {
  for (const node of root.querySelectorAll('svg, svg *')) for (const attr of node.attributes) expect(attr.value, node.tagName + ' ' + attr.name).not.toMatch(/NaN|Infinity|undefined|\[object/);
}
function minFont(svg) { return Math.min(...[...svg.querySelectorAll('text')].map((t) => Number(t.getAttribute('font-size')))); }

// Words in a card that license each drawn part. A part is drawn only when its words are on the card.
const PART_WORDS = {
  cilia: /\bcilia\b/i, macronucleus: /macronucleus/i, micronucleus: /micronucleus/i, nuclei2: /two (large )?nuclei/i,
  pseudopods: /pseudopod/i, cytoplasm: /cytoplasm/i, prey: /prey/i, flagellum: /\bflagellum\b/i, chloroplasts: /chloroplast/i,
  eyespot: /eyespot/i, silica: /silica/i, sucker: /sucker/i, gutwall: /intestinal wall/i,
  'host-mosquito': /mosquito/i, 'host-human': /human/i, 'place-liver': /liver/i, 'place-blood': /blood/i, 'place-gut': /\bgut\b/i
};

describe('protists: a model drawing per card, built only from that card\'s own words', () => {
  it('reads parts from kind / where / what, never from the science note, and draws nothing for an empty card', () => {
    const para = V().protistSpec({ kind: 'ciliate', where: 'The "slipper-shaped" microbe.', what: 'Covered in cilia. Has TWO nuclei: a large macronucleus and a small micronucleus.' });
    expect(para).toEqual({ drawing: 'cell', outline: 'slipper', parts: ['cilia', 'macronucleus', 'micronucleus'], skipped: [] });
    const giardia = V().protistSpec({ kind: 'flagellated parasite', what: 'Has a tear-drop shape with a "face" - two large nuclei and a sucker-disk that attaches to the intestinal wall.' });
    expect(giardia.outline).toBe('teardrop');
    expect(giardia.parts).toEqual(['nuclei2', 'sucker', 'gutwall']);
    expect(giardia.skipped).toEqual(['flagella-count']);
    const hosts = V().protistSpec({ what: 'Has a complex two-host life cycle (mosquito + human), with different life stages in liver, blood, and mosquito gut.' });
    expect(hosts.drawing).toBe('hosts');
    expect(hosts.parts).toEqual(['host-mosquito', 'host-human', 'place-liver', 'place-blood', 'place-gut']);
    expect(V().protistSpec({ kind: 'thing', sciFact: 'cilia, a flagellum, chloroplasts and an eyespot' })).toEqual({ drawing: 'none', outline: 'none', parts: [], skipped: [] });
    for (const hostile of [undefined, null, 4, 'x', [], {}, { kind: 7, where: {}, what: [] }]) {
      expect(V().protistSpec(hostile)).toEqual({ drawing: 'none', outline: 'none', parts: [], skipped: [] });
    }
  });

  it('keeps every outline inside the cell area of the frame', () => {
    for (const kind of ['slipper', 'teardrop', 'blob', 'plain', 'nonsense']) {
      const pts = V().protistOutline(kind);
      expect(pts).toHaveLength(72);
      for (const p of pts) { expect(p.x).toBeGreaterThanOrEqual(8); expect(p.x).toBeLessThanOrEqual(206); expect(p.y).toBeGreaterThanOrEqual(8); expect(p.y).toBeLessThanOrEqual(172); }
    }
    expect(V().pointsPath([])).toBe('');
  });

  it('draws, for every protist card, only parts whose words are on that card, with 14-unit labels', () => {
    mount({ tab: 'protists' });
    const names = () => $$('button[aria-label]').filter((b) => b.closest('[style*="grid"]') && !b.closest('figure'));
    const ids = [];
    const cardButtons = names().filter((b) => /malaria|Amoeba|Paramecium|Euglena|Diatoms|Giardia/.test(b.getAttribute('aria-label')));
    expect(cardButtons).toHaveLength(6);
    const drawings = new Set(), outlines = new Set();
    for (let i = 0; i < 6; i++) {
      click(names().filter((b) => /malaria|Amoeba|Paramecium|Euglena|Diatoms|Giardia/.test(b.getAttribute('aria-label')))[i]);
      const figure = $('figure[data-micro-protist]');
      ids.push(figure.getAttribute('data-micro-protist'));
      const kindLine = figure.previousElementSibling.textContent;
      const where = figure.nextElementSibling.textContent, what = figure.nextElementSibling.nextElementSibling.textContent;
      const science = figure.nextElementSibling.nextElementSibling.nextElementSibling.textContent;
      expect(science).toMatch(/^Science note/);
      const cardText = kindLine + ' ' + where + ' ' + what;
      const parts = figure.getAttribute('data-protist-parts').split(' ').filter(Boolean);
      expect(parts.length, ids[i]).toBeGreaterThan(0);
      for (const part of parts) expect(cardText, ids[i] + ' ' + part).toMatch(PART_WORDS[part]);
      // every drawn shape or label in the picture is one of the listed parts
      const svg = figure.querySelector('svg[role="img"]');
      const drawn = new Set([...svg.querySelectorAll('[data-protist-part], [data-protist-label]')].map((n) => n.getAttribute('data-protist-part') || n.getAttribute('data-protist-label')));
      for (const id of drawn) expect(parts, ids[i] + ' drew ' + id).toContain(id);
      if (figure.getAttribute('data-protist-drawing') === 'cell') for (const part of parts) expect(drawn.has(part), ids[i] + ' missing ' + part).toBe(true);
      expect([...figure.querySelectorAll('.micro-vis-keys li')].map((li) => li.textContent)).toHaveLength(parts.length);
      expect(minFont(svg)).toBeGreaterThanOrEqual(14);
      expect(svg.getAttribute('viewBox')).toBe('0 0 320 180');
      expect(figure.textContent).toMatch(/model (drawing|diagram)/i);
      expect(figure.textContent).toContain('not to scale');
      noBadNumbers(figure);
      drawings.add(figure.getAttribute('data-protist-drawing'));
      const outline = svg.querySelector('[data-protist-outline]'); if (outline) outlines.add(outline.getAttribute('data-protist-outline'));
    }
    expect(ids).toEqual(['plasmodium', 'amoeba', 'paramecium', 'euglena', 'diatom', 'giardia']);
    expect([...drawings].sort()).toEqual(['cell', 'hosts']);
    expect([...outlines].sort()).toEqual(['blob', 'plain', 'slipper', 'teardrop']);
    expect(mounted.awardXP).not.toHaveBeenCalled();
  });

  it('says on screen what it left out and why (Giardia flagella count, diatom shell shape, Euglena body shape, malaria stage order)', () => {
    const expectations = { giardia: ['flagella-count', /not how many/], diatom: ['shape-species', /own shell shape/], euglena: ['shape-none', /does not describe the body shape/], plasmodium: ['order', /not the order of the life stages/] };
    for (const [id, [skip, words]] of Object.entries(expectations)) {
      mount({ tab: 'protists', selectedProtist: id });
      const figure = $('figure[data-micro-protist]');
      expect(figure.querySelector('[data-protist-skipped]').getAttribute('data-protist-skipped')).toContain(skip);
      expect(figure.textContent).toMatch(words);
    }
    mount({ tab: 'protists', selectedProtist: 'giardia' });
    expect($('[data-protist-part="flagellum"]')).toBeNull();
    mount({ tab: 'protists', selectedProtist: 'gone-in-this-version' });
    expect($('figure[data-micro-protist]').getAttribute('data-micro-protist')).toBe('plasmodium');
  });

  it('leaves the archaea cards without a drawing (their text names no shape or part)', () => {
    mount({ tab: 'archaea' });
    expect($('figure[data-micro-protist]')).toBeNull();
    expect($('figure[data-micro-portrait]')).toBeNull();
  });
});

describe('Earth history as one year: a strip from microCosmicCalendar, hidden until the prediction', () => {
  it('shows no strip and no date before the learner predicts, and hides it again on "Predict again"', () => {
    mount({ tab: 'world' });
    expect($('[data-micro-calendar-strip]')).toBeNull();
    click($('[data-earth-calendar-choice="july"]'));
    expect($('[data-micro-calendar-strip]')).toBeTruthy();
    click([...mounted.container.querySelectorAll('button')].find((b) => b.textContent === 'Predict again'));
    expect($('[data-micro-calendar-strip]')).toBeNull();
    expect(mounted.awardXP).not.toHaveBeenCalled();
  });

  it('puts every event where the model says, with the same dates as the list, numbered to match it', () => {
    mount({ tab: 'world', earthCalendarPrediction: 'november' });
    expect(V().calendarStrip(null, 300).marks).toEqual([]); // no events given -> nothing to place
    const svg = $('[data-micro-calendar-strip] svg');
    const listDates = [...$('[data-earth-calendar-table]').querySelectorAll('li strong')].map((s) => s.textContent.replace(/: $/, ''));
    expect(listDates).toHaveLength(8);
    const label = svg.getAttribute('aria-label');
    listDates.forEach((date, i) => { expect(label).toContain((i + 1) + '. '); expect(label).toContain(': ' + date + '.'); });
    const marks = [...svg.querySelectorAll('[data-cal-mark]')].filter((g) => !g.closest('[data-cal-zoom-mark]'));
    expect(marks.map((g) => g.getAttribute('data-cal-n'))).toEqual(['1', '2', '3', '4', '5', '6', '7', '8']);
    // month bands are as wide as their days, and November holds the Cambrian marker's pin
    const bands = [...svg.querySelectorAll('[data-cal-month] rect')].map((r) => Number(r.getAttribute('width')));
    expect(bands[1] / bands[0]).toBeCloseTo(28 / 31, 9);
    const nov = svg.querySelector('[data-cal-month="10"] rect'), x0 = Number(nov.getAttribute('x')), x1 = x0 + Number(nov.getAttribute('width'));
    const pin = marks.find((g) => g.getAttribute('data-cal-mark') === 'cambrian').previousElementSibling.getAttribute('d').match(/-?[\d.]+/g).map(Number);
    expect(pin[2]).toBeGreaterThan(x0); expect(pin[2]).toBeLessThan(x1);
    // the hatch marks the learner's own pick
    expect(svg.querySelector('[data-cal-pick]').getAttribute('data-cal-pick')).toBe('november');
    expect(Number(svg.querySelector('[data-cal-pick]').getAttribute('x'))).toBe(x0);
    // the zoom holds the events in the last hour, at the model's minutes, with model-derived tick labels
    expect([...svg.querySelectorAll('[data-cal-zoom-mark]')].map((g) => g.getAttribute('data-cal-zoom-mark'))).toEqual(['humans', 'writing']);
    expect([...svg.querySelectorAll('[data-cal-tick]')].map((t) => t.textContent)).toEqual(['11:00 pm', '11:30 pm']);
    const humansX = Number(svg.querySelector('[data-cal-zoom-mark="humans"]').getAttribute('data-x'));
    const zoom = svg.querySelector('[data-cal-zoom]'), zx0 = Number(zoom.getAttribute('x')), zw = Number(zoom.getAttribute('width'));
    // 11:25 pm in the list -> about 35 of 60 minutes along the zoom bar
    expect(listDates[6]).toBe('December 31, 11:25 pm');
    expect((humansX - zx0) / zw * 60).toBeGreaterThan(25); expect((humansX - zx0) / zw * 60).toBeLessThan(26);
    expect(minFont(svg)).toBeGreaterThanOrEqual(14);
    noBadNumbers(svg);
  });

  it('positions marks from the model for any event list, in order of age, in at most two rows here', () => {
    const events = [{ id: 'a', yearsAgo: 4.6e9, label: 'A' }, { id: 'b', yearsAgo: 2.3e9, label: 'B' }, { id: 'c', yearsAgo: 0, label: 'C' }, { id: 'bad', yearsAgo: 'x' }, null];
    const s = V().calendarStrip(events, 300);
    expect(s.marks.map((m) => m.id)).toEqual(['a', 'b', 'c']);
    expect(s.marks[0].x).toBeCloseTo(10, 9); expect(s.marks[1].x).toBeCloseTo(150, 6); expect(s.marks[2].x).toBeCloseTo(290, 9);
    expect(s.marks[1].dateText).toBe('July 2');
    expect(s.months).toHaveLength(12);
    expect(s.months[11].x1).toBeCloseTo(290, 9);
  });

  it('hatches the last day and the zoom for a "December 31" prediction', () => {
    mount({ tab: 'world', earthCalendarPrediction: 'dec31' });
    const svg = $('[data-micro-calendar-strip] svg');
    expect(svg.querySelector('[data-cal-pick]').getAttribute('data-cal-pick')).toBe('dec31');
    expect(svg.querySelector('[data-cal-zoom]').getAttribute('fill')).toBe('url(#micro-cal-hatch)');
    expect($('[data-micro-calendar-strip]').textContent).toContain('(December 31)');
  });
});

describe('biofilm picture: phone-sized, readable, and exactly one circle per cell of the slider value', () => {
  it('draws a fixed layout: the same cells at the same places on every render, more cells add to it', () => {
    const a = V().biofilmScene(60), b = V().biofilmScene(60), c = V().biofilmScene(120);
    expect(a).toEqual(b);
    expect(c.cells.slice(0, 60)).toEqual(a.cells);
    expect(a.cells).toHaveLength(60); expect(a.signals).toHaveLength(20); expect(a.matrix).toBeNull(); expect(a.active).toBe(false);
    expect(c.active).toBe(true); expect(c.matrix).toMatch(/^M 12,160 L /);
    expect(V().biofilmScene(30).signals).toHaveLength(0);
    for (const cell of c.cells) { expect(cell.x).toBeGreaterThanOrEqual(14); expect(cell.x).toBeLessThanOrEqual(306); expect(cell.y + cell.r).toBeLessThanOrEqual(160); }
    for (const [hostile, n] of [[1e9, 200], [-4, 5], [NaN, 50], ['80', 50], [undefined, 50], [null, 50], [102.4, 102]]) expect(V().biofilmDensity(hostile)).toBe(n);
  });

  it('matches the slider and the status line, at both ends and across the threshold', () => {
    for (const [density, active] of [[5, false], [50, false], [95, false], [100, true], [200, true]]) {
      mount({ tab: 'biofilms', biofilmDensity: density });
      const fig = $('[data-micro-biofilm]'), svg = fig.querySelector('svg[role="img"]');
      expect(fig.getAttribute('data-micro-biofilm')).toBe(String(density));
      expect(svg.querySelectorAll('[data-biofilm-cells] circle')).toHaveLength(density);
      expect(!!svg.querySelector('[data-biofilm-matrix]')).toBe(active);
      expect(fig.getAttribute('data-biofilm-active')).toBe(String(active));
      expect($('input[type="range"][aria-label="Cell density"]').value).toBe(String(density));
      expect($('[data-biofilm-status]').textContent).toBe(active ? '✓ Quorum reached - biofilm activated' : '... cells behave individually (' + density + '% of quorum)');
      expect(svg.getAttribute('aria-labelledby')).toBe('biofilmTitle biofilmDesc biofilmStatus');
      expect(svg.querySelector('desc').textContent).toContain('A surface with ' + density + ' bacterial cells');
      expect(svg.getAttribute('viewBox')).toBe('0 0 320 186');
      expect(minFont(svg)).toBeGreaterThanOrEqual(14);
      // shape and pattern, not color alone: diamonds for signals, a hatched matrix, and a key
      for (const s of svg.querySelectorAll('[data-biofilm-signals] rect')) expect(s.getAttribute('transform')).toMatch(/^rotate\(45 /);
      if (active) expect(svg.querySelector('[data-biofilm-matrix]').getAttribute('fill')).toBe('url(#micro-biofilm-hatch)');
      expect([...fig.querySelectorAll('[data-biofilm-key]')].map((li) => li.getAttribute('data-biofilm-key'))).toEqual(['cell'].concat(density > 30 ? ['signal'] : [], active ? ['matrix'] : [], ['surface']));
      noBadNumbers(fig);
    }
  });

  it('bounds a hostile saved density instead of building a million circles', () => {
    // (5,000 rather than 1e9 here, so the fail-first run against the old copy fails instead of running out of memory.)
    mount({ tab: 'biofilms', biofilmDensity: 5000 });
    const picture = $$('svg[role="img"]').find((s) => /Biofilm formation/.test(s.textContent));
    expect(picture.querySelectorAll('circle')).toHaveLength(200);
  });
});

describe('Snow map: readable labels and a key, with the same generated markers', () => {
  function snowFrom(file) {
    const source = fs.readFileSync(file, 'utf8');
    return new Function('R', 'hh', 'microInkFor', '__alloMBT', sliceBetween(source, '  function SnowCholeraMap(props)', '  // \u2500\u2500 3. VIRTUAL MICROSCOPE', { file, label: 'SnowCholeraMap' }) + '\nreturn SnowCholeraMap;')(React, React.createElement, (v) => v, (_k, fb) => fb);
  }
  function render(Component) {
    const container = document.createElement('div'); document.body.appendChild(container);
    const root = ReactDOMClient.createRoot(container);
    act(() => root.render(React.createElement(Component, { awardXP: vi.fn(), isDark: true })));
    return { container, root, done() { act(() => root.unmount()); container.remove(); } };
  }
  function checkpoint(container, value) {
    const input = container.querySelector('input[type="range"]');
    act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, String(value)); input.dispatchEvent(new Event('input', { bubbles: true })); });
  }

  it('sizes every map label for a phone and keeps no 4-6 unit text', () => {
    const view = render(snowFrom(SOURCE));
    const svg = view.container.querySelector('svg[role="img"]');
    const texts = [...svg.querySelectorAll('text')];
    expect(texts.length).toBeGreaterThanOrEqual(7);
    for (const t of texts) { expect(t.getAttribute('class')).toBe('snow-lbl'); expect(Number(t.getAttribute('font-size'))).toBeGreaterThanOrEqual(14); }
    const css = view.container.querySelector('style').textContent;
    expect(css).toMatch(/@media \(max-width:560px\)\{\.micro-snow-map \.snow-lbl\{font-size:18px\}\}/);
    expect(css).toContain('.micro-snow-map button{min-height:44px}');
    expect(svg.textContent).not.toContain('other pump');
    const key = [...view.container.querySelectorAll('[data-snow-key-item]')].map((li) => li.getAttribute('data-snow-key-item'));
    expect(key).toEqual(['marker', 'pump', 'other']);
    expect(svg.querySelectorAll('[data-snow-other-pumps] rect')).toHaveLength(5);
    expect(svg.getAttribute('aria-label')).toContain('Generated locations are examples');
    expect(svg.getAttribute('aria-label')).toContain('Now showing: Aug 31, 1854; 22 markers; pump handle attached.');
    for (const b of view.container.querySelectorAll('button')) expect(b.getAttribute('style')).not.toMatch(/font-size: 1[01]px/);
    view.done();
  });

  // Needs the saved pre-round-2 copy, which only exists on the machine that made it.
  it.skipIf(!fs.existsSync(START_R2))('draws exactly the same generated markers as before the re-lettering, at every checkpoint', () => {
    const now = render(snowFrom(SOURCE)), before = render(snowFrom(START_R2));
    for (let c = 0; c < 7; c++) {
      checkpoint(now.container, c); checkpoint(before.container, c);
      const a = [...now.container.querySelectorAll('[data-snow-markers] circle')].map((n) => n.outerHTML);
      const b = [...before.container.querySelectorAll('[data-snow-markers] circle')].map((n) => n.outerHTML);
      expect(a).toEqual(b);
      expect(now.container.querySelector('[data-snow-summary]').textContent).toBe(before.container.querySelector('[data-snow-summary]').textContent);
    }
    now.done(); before.done();
  });
});

describe('header log scale: true log positions, every dot labeled from its own value', () => {
  it('places 0.1, 2, 8 and 100 at log10 distances', () => {
    const marks = V().logScale([0.1, 2, 8, 100], 28, 224);
    const span = 224 - 28;
    expect(marks.map((m) => m.value)).toEqual([0.1, 2, 8, 100]);
    expect((marks[1].x - marks[0].x) / span).toBeCloseTo((Math.log10(2) + 1) / 3, 9);
    expect((marks[2].x - marks[1].x) / span).toBeCloseTo(Math.log10(4) / 3, 9);
    expect(marks[3].x).toBeCloseTo(224, 9);
    expect(V().logScale([0, -1, NaN, 'x', 1000], 0, 300)).toEqual([{ value: 1000, x: 300 }]);
  });

  it('renders a labeled, 13-unit scale with an accessible name on every tab', () => {
    for (const tab of ['home', 'world', 'protists', 'quiz']) {
      mount({ tab });
      const svg = $('svg[data-micro-log-scale]');
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('aria-hidden')).toBeNull();
      expect(svg.getAttribute('aria-label')).toContain('0.1 µm, 2 µm, 8 µm, 100 µm.');
      const groups = [...svg.querySelectorAll('[data-log-value]')];
      expect(groups.map((g) => g.querySelector('text').textContent)).toEqual(['0.1 µm', '2 µm', '8 µm', '100 µm']);
      expect(svg.querySelectorAll('[data-log-tick]')).toHaveLength(4);
      expect(minFont(svg)).toBeGreaterThanOrEqual(13);
      const xs = groups.map((g) => Number(g.getAttribute('data-x')));
      expect((xs[1] - xs[0]) / (xs[3] - xs[0])).toBeCloseTo((Math.log10(2) + 1) / 3, 3);
    }
  });
});

describe('Plant Microbes nitrogen cycle: the step buttons light the arrows that step\'s card names', () => {
  const NODE_WORDS = { n2: ['N₂'], nh3: ['NH₃', 'NH₄⁺', 'ammonia'], no2: ['NO₂⁻'], no3: ['NO₃⁻', 'nitrate'], prot: ['protein'] };
  it('highlights one step at a time, and both ends of each lit arrow are forms named in that step card', () => {
    mount({ tab: 'plantmicro' });
    const stepButtons = () => $$('button[aria-pressed]').filter((b) => /Nitrogen fixation|Nitrification|Plant uptake|Consumption|Denitrification/.test(b.textContent));
    expect(stepButtons()).toHaveLength(5);
    const seen = [];
    for (let i = 0; i < 5; i++) {
      click(stepButtons()[i]);
      expect(stepButtons().filter((b) => b.getAttribute('aria-pressed') === 'true')).toHaveLength(1);
      const fig = $('figure[data-micro-nitrogen]'), step = fig.getAttribute('data-micro-nitrogen');
      seen.push(step);
      const lit = [...fig.querySelectorAll('[data-n-edge][data-on="true"]')];
      expect(lit.length).toBeGreaterThan(0);
      for (const e of lit) expect(e.getAttribute('data-n-step')).toBe(step);
      const card = fig.nextElementSibling.textContent;
      for (const e of lit) {
        const edge = V().NITROGEN.edges.find((x) => x.id === e.getAttribute('data-n-edge'));
        for (const node of [edge.from, edge.to]) expect(NODE_WORDS[node].some((w) => card.includes(w)), step + ' ' + node).toBe(true);
      }
      expect(fig.querySelector('svg').getAttribute('aria-label')).toContain('Highlighted step: ' + stepButtons()[i].textContent);
      expect(minFont(fig.querySelector('svg'))).toBeGreaterThanOrEqual(14);
      noBadNumbers(fig);
    }
    expect(seen).toEqual(['fix', 'nitrify', 'plant', 'cons', 'denit']);
    expect(mounted.awardXP).not.toHaveBeenCalled();
  });
  it('falls back to the first step for a saved step that no longer exists', () => {
    mount({ tab: 'plantmicro', selectedNStep: 'teleport' });
    expect($('figure[data-micro-nitrogen]').getAttribute('data-micro-nitrogen')).toBe('fix');
    expect(V().nitrogenEdges('nope').filter((e) => e.on).map((e) => e.id)).toEqual(['fix']);
  });
});

describe('tap targets', () => {
  it('sets a 44 px floor for every button, select and summary in the tool, and raises the inline 36-38 px ones', () => {
    mount({ tab: 'home' });
    const css = [...mounted.container.querySelectorAll('style')].map((s) => s.textContent).join('\n');
    expect(css).toContain('.selh-microbiology :is(button, select, summary) { min-height: 44px; }');
    const src = fs.readFileSync(SOURCE, 'utf8');
    expect(src).not.toMatch(/minHeight: 3[0-9],/);
    expect(src).toContain('.micro-growth-workspace button{min-height:44px;');
  });
});
