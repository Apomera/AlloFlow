// Microbiology Lab visuals pass (2026-11-29): drawn models that are built from the tool's own data
// fields and models. These tests pin that each picture agrees with the text or number it sits next to,
// that nothing is drawn for a field the data does not hold, and that the pictures do not give an
// answer away before the learner commits.
//
// Fail-first: MICROBIOLOGY_VISUALS_SOURCE=<path to the pre-pass copy> runs this same file against the
// old source, where every test fails (no MicroVisuals, no figures, wall labels in the wrong order, and
// the Gram reference visible before a prediction).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const SOURCE = process.env.MICROBIOLOGY_VISUALS_SOURCE || 'stem_lab/stem_tool_microbiology.js';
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
function buttonByText(text, scope) {
  const node = [...(scope || mounted.container).querySelectorAll('button')].find((n) => n.textContent.trim() === text);
  expect(node, text).toBeTruthy(); return node;
}
function setValue(node, value) {
  const proto = node.tagName === 'SELECT' ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  act(() => {
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(node, value);
    node.dispatchEvent(new Event(node.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
}
function noBadNumbers(root) {
  for (const node of root.querySelectorAll('svg, svg *')) for (const attr of node.attributes) expect(attr.value, node.tagName + ' ' + attr.name).not.toMatch(/NaN|Infinity|undefined|\[object/);
}

describe('bacteria: the picture is built from the shape named on the card', () => {
  it('reads form and grouping from the shape text, and draws nothing for a missing or varying shape', () => {
    expect(V().shapeSpec('rod (bacillus)')).toEqual({ form: 'rod', grouping: 'single' });
    expect(V().shapeSpec('rod')).toEqual({ form: 'rod', grouping: 'single' });
    expect(V().shapeSpec('cocci (spheres in clusters)')).toEqual({ form: 'coccus', grouping: 'clusters' });
    expect(V().shapeSpec('cocci in chains')).toEqual({ form: 'coccus', grouping: 'chains' });
    expect(V().shapeSpec('spirillum')).toEqual({ form: 'spiral', grouping: 'single' });
    expect(V().shapeSpec('varies')).toEqual({ form: 'varies', grouping: 'none' });
    for (const hostile of [undefined, null, 7, {}, [], '', 'blob']) {
      expect(V().shapeSpec(hostile)).toEqual({ form: 'unknown', grouping: 'none' });
      expect(V().shapeCells(V().shapeSpec(hostile))).toEqual([]);
    }
    expect(V().shapeCells({ form: 'varies', grouping: 'none' })).toEqual([]);
    expect(V().shapeCells(null)).toEqual([]);
  });

  it('keeps every drawn cell inside the frame, and cluster cells touch without overlapping', () => {
    for (const form of ['coccus', 'rod', 'spiral']) for (const grouping of ['single', 'clusters', 'chains', 'pairs']) {
      const cells = V().shapeCells({ form, grouping });
      expect(cells.length, form + ' ' + grouping).toBeGreaterThan(0);
      for (const cell of cells) {
        const reach = cell.type === 'circle' ? cell.r : cell.type === 'rod' ? cell.len / 2 : 0;
        const x = cell.type === 'spiral' ? cell.x : cell.cx, y = cell.type === 'spiral' ? cell.y : cell.cy;
        expect(x - reach).toBeGreaterThanOrEqual(0); expect(y - (cell.type === 'circle' ? cell.r : 0)).toBeGreaterThanOrEqual(0);
        expect(x + (cell.type === 'spiral' ? cell.len : reach)).toBeLessThanOrEqual(200); expect(y + (cell.type === 'circle' ? cell.r : 0)).toBeLessThanOrEqual(110);
      }
    }
    const cluster = V().shapeCells({ form: 'coccus', grouping: 'clusters' });
    for (let a = 0; a < cluster.length; a++) for (let b = a + 1; b < cluster.length; b++) {
      expect(Math.hypot(cluster[a].cx - cluster[b].cx, cluster[a].cy - cluster[b].cy)).toBeGreaterThanOrEqual(2 * cluster[a].r - 0.01);
    }
  });

  it('shows, for every bacterium, a portrait whose form matches the "Shape:" line of the same card', () => {
    mount({ tab: 'bacteria' });
    const buttons = $$('button[aria-label]').filter((b) => b.querySelector('svg.micro-org-glyph'));
    expect(buttons.length).toBeGreaterThanOrEqual(6);
    const seen = new Set();
    for (let i = 0; i < buttons.length; i++) {
      click($$('button[aria-label]').filter((b) => b.querySelector('svg.micro-org-glyph'))[i]);
      const figure = $('figure[data-micro-portrait]');
      const card = figure.parentElement;
      const shapeLine = /Shape: ([^·]+) ·/.exec(card.textContent)[1].trim();
      const expected = V().shapeSpec(shapeLine);
      expect(figure.getAttribute('data-shape-form')).toBe(expected.form);
      expect(figure.getAttribute('data-shape-grouping')).toBe(expected.grouping);
      expect(figure.textContent).toContain('Shape on this card: ' + shapeLine);
      const picture = figure.querySelector('svg[role="img"]');
      const cells = picture.querySelectorAll('circle, rect[rx="7.5"], path[stroke-linecap="round"]').length;
      expect(cells).toBe(V().shapeCells(expected).length);
      const matches = [...figure.querySelectorAll('.micro-vis-keys li[data-match="true"]')];
      if (expected.form === 'varies' || expected.form === 'unknown') {
        expect(matches).toHaveLength(0);
        expect(picture.getAttribute('aria-label')).toMatch(/No (single )?shape is drawn/);
        expect(figure.querySelector('[data-shape-drawn]').getAttribute('data-shape-drawn')).toBe('none');
      } else {
        expect(matches).toHaveLength(1);
        expect(picture.getAttribute('aria-label')).toContain('Not to scale');
      }
      noBadNumbers(figure);
      seen.add(expected.form);
    }
    expect(seen.has('rod')).toBe(true); expect(seen.has('coccus')).toBe(true); expect(seen.has('varies')).toBe(true);
    expect(mounted.awardXP).not.toHaveBeenCalled();
  });

  it('puts the organism gallery above the Gram investigation, and survives a saved selection that no longer exists', () => {
    mount({ tab: 'bacteria', selectedBacterium: 'gone-in-this-version' });
    const figure = $('figure[data-micro-portrait]'), lab = $('#micro-gram-lab');
    expect(figure).toBeTruthy(); expect(lab).toBeTruthy();
    expect(figure.compareDocumentPosition(lab) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(figure.getAttribute('data-micro-portrait')).toBe('ecoli');
  });
});

describe('fungi: single cells, threads, or both, as the card\'s kind says', () => {
  it('reads the two growth forms from the kind text and draws nothing for a kind that names neither', () => {
    expect(V().fungusSpec('single-celled fungus (yeast)')).toEqual({ cells: true, threads: false });
    expect(V().fungusSpec('filamentous mold (multicellular)')).toEqual({ cells: false, threads: true });
    expect(V().fungusSpec('yeast (and filamentous form)')).toEqual({ cells: true, threads: true });
    expect(V().fungusSpec('soil-dwelling filamentous fungi')).toEqual({ cells: false, threads: true });
    for (const hostile of [undefined, null, 3, {}, '', 'mushroom']) expect(V().fungusSpec(hostile)).toEqual({ cells: false, threads: false });
  });

  it('shows, for every fungus, a portrait that matches the "Kind:" line of the same card', () => {
    mount({ tab: 'fungi' });
    const figureNow = () => $('figure[data-micro-fungus]');
    const card = figureNow().parentElement.parentElement;
    const names = [...card.querySelectorAll('button')].filter((b) => /BENEFICIAL|VARIES|PATHOGENIC/i.test(b.textContent)).map((b) => b.textContent);
    expect(names.length).toBeGreaterThanOrEqual(6);
    const seen = new Set();
    for (const name of names) {
      click([...mounted.container.querySelectorAll('button')].find((b) => b.textContent === name));
      const figure = figureNow(), kindLine = /Kind: (.+?) ·/.exec(figure.parentElement.textContent)[1].trim();
      const expected = V().fungusSpec(kindLine);
      expect(figure.getAttribute('data-fungus-cells')).toBe(String(expected.cells));
      expect(figure.getAttribute('data-fungus-threads')).toBe(String(expected.threads));
      expect(figure.querySelectorAll('[data-fungus-cell]').length > 0).toBe(expected.cells);
      expect(figure.querySelectorAll('[data-fungus-thread]').length > 0).toBe(expected.threads);
      expect(figure.textContent).toContain('Kind on this card: ' + kindLine);
      expect(figure.querySelectorAll('.micro-vis-keys li[data-match="true"]').length).toBe(Number(expected.cells) + Number(expected.threads));
      noBadNumbers(figure);
      seen.add(JSON.stringify(expected));
    }
    expect(seen.size).toBe(3); // cells only, threads only, both
    expect(mounted.awardXP).not.toHaveBeenCalled();
  });
});

describe('Gram stain: reference pictures do not give the prediction away, and the wall layers are in order', () => {
  function stage(n) { return $('#micro-gram-stage-' + n); }
  const reference = () => $('[data-gram-reference]');

  it('keeps the result summary and the "stains purple / pink" pictures closed until decolorization has been observed', () => {
    mount({ tab: 'bacteria' });
    expect(reference().getAttribute('data-gram-reference')).toBe('locked');
    expect($$('svg[data-gram-wall]')).toHaveLength(0);
    expect(mounted.container.textContent).not.toContain('retains the dye complex');
    expect(mounted.container.textContent).not.toContain('(stains purple)');
    click($('#micro-gram-prediction-thin'));
    click(stage(1)); click(stage(2));
    expect(reference().getAttribute('data-gram-reference')).toBe('locked');
    expect($$('svg[data-gram-wall]')).toHaveLength(0);
    click(stage(3));
    expect(reference().getAttribute('data-gram-reference')).toBe('open');
    expect($$('svg[data-gram-wall]')).toHaveLength(2);
    expect(mounted.container.textContent).toContain('retains the dye complex');
  });

  it('opens the reference for a learner who already holds a saved report or a legacy saved step', () => {
    mount({ tab: 'bacteria', gramInvestigation: { record: { prediction: 'thick', interpretation: 'wall', explanation: 'Thick wall kept the dye.' } } });
    expect(reference().getAttribute('data-gram-reference')).toBe('open');
    act(() => mounted.root.unmount()); mounted.container.remove(); mounted = null;
    mount({ tab: 'bacteria', gramStep: 4 });
    expect(reference().getAttribute('data-gram-reference')).toBe('open');
  });

  it('draws each wall from the outside (top) to the cytoplasm (bottom)', () => {
    mount({ tab: 'bacteria', gramStep: 4 });
    for (const kind of ['positive', 'negative']) {
      const svg = $('svg[data-gram-wall="' + kind + '"]');
      const y = (selector) => Number(svg.querySelector(selector).getAttribute('y'));
      const outside = y('[data-wall-label="outside"]'), wall = y('[data-wall-layer="peptidoglycan"]'), membrane = y('[data-wall-layer="plasma-membrane"]'), cytoplasm = y('[data-wall-label="cytoplasm"]');
      expect(outside).toBeLessThan(wall); expect(wall).toBeLessThan(membrane); expect(membrane).toBeLessThan(cytoplasm);
      if (kind === 'negative') expect(y('[data-wall-layer="outer-membrane"]')).toBeLessThan(wall);
      else expect(svg.querySelector('[data-wall-layer="outer-membrane"]')).toBeNull();
      for (const text of svg.querySelectorAll('text')) expect(Number(text.getAttribute('font-size'))).toBeGreaterThanOrEqual(14);
    }
    const thick = Number($('svg[data-gram-wall="positive"] [data-wall-layer="peptidoglycan"]').getAttribute('height'));
    const thin = Number($('svg[data-gram-wall="negative"] [data-wall-layer="peptidoglycan"]').getAttribute('height'));
    expect(thick).toBeGreaterThan(thin * 4);
    expect($('svg[data-gram-wall="positive"] [data-wall-layer="plasma-membrane"]').getAttribute('y')).toBe($('svg[data-gram-wall="negative"] [data-wall-layer="plasma-membrane"]').getAttribute('y'));
  });
});

describe('viruses: the model draws only what the card names, and sizes share one scale', () => {
  it('reads envelope, surface proteins, genome and size from the card text', () => {
    expect(V().virusSpec({ structure: 'Enveloped, ~120 nm. Spike protein binds the ACE2 receptor on human cells.', genome: 'single-stranded RNA' }))
      .toEqual({ form: 'enveloped', sizeNm: 120, surface: 'spike', strands: 1, acid: 'RNA', segmented: false });
    expect(V().virusSpec({ structure: 'Enveloped, ~100 nm. Hemagglutinin (H) and Neuraminidase (N) surface proteins - hence H1N1, H3N2.', genome: 'segmented single-stranded RNA' }))
      .toEqual({ form: 'enveloped', sizeNm: 100, surface: 'hn', strands: 1, acid: 'RNA', segmented: true });
    expect(V().virusSpec({ structure: 'Distinctive geometric head + tail + leg structure. ~200 nm. Looks like a lunar lander.', genome: 'double-stranded DNA' }))
      .toEqual({ form: 'phage', sizeNm: 200, surface: 'none', strands: 2, acid: 'DNA', segmented: false });
    expect(V().virusSpec({ structure: 'Enveloped, ~150 nm. Highly contagious through airborne droplets.', genome: 'single-stranded RNA' }).surface).toBe('none');
    expect(V().virusSpec({ structure: 'Non-enveloped, 30 nm.' }).form).toBe('coat');
    expect(V().virusSpec({ structure: 'Enveloped, 80-120 nm.' }).sizeNm).toBeNull(); // a range is not guessed at
    for (const hostile of [undefined, null, 5, 'x', [], {}, { structure: 7, genome: {} }, { structure: '~0 nm' }, { structure: '~-4 nm' }, { structure: '99999999 nm' }]) {
      expect(V().virusSpec(hostile)).toEqual({ form: 'coat', sizeNm: null, surface: 'none', strands: 0, acid: '', segmented: false });
    }
  });

  it('uses one nm-to-pixel factor for the cell, every virus and the scale bar', () => {
    const viruses = [{ id: 'a', name: 'A', structure: 'Enveloped, ~120 nm.' }, { id: 'b', name: 'B', structure: 'head + tail, ~200 nm' }, { id: 'c', name: 'C', structure: 'no size here' }, null, 4];
    const strip = V().scaleStrip(viruses, 2000, 340);
    expect(strip.items.map((v) => v.id)).toEqual(['a', 'b']);
    expect(strip.cell.lengthPx / strip.cell.nm).toBeCloseTo(strip.pxPerNm, 12);
    for (const item of strip.items) expect(item.sizePx / item.sizeNm).toBeCloseTo(strip.pxPerNm, 12);
    expect(strip.bar.px / strip.bar.nm).toBeCloseTo(strip.pxPerNm, 12);
    expect(strip.cell.x + strip.cell.lengthPx).toBeLessThanOrEqual(340);
    expect(strip.items[1].sizePx / strip.items[0].sizePx).toBeCloseTo(200 / 120, 12);
    const noCell = V().scaleStrip(viruses, null, 340);
    expect(noCell.cell).toBeNull(); expect(noCell.items).toHaveLength(2);
    for (const item of noCell.items) { expect(item.sizePx / item.sizeNm).toBeCloseTo(noCell.pxPerNm, 12); expect(item.sizePx).toBeLessThan(340 / 2); }
    for (const empty of [V().scaleStrip([], 0, 340), V().scaleStrip(null, NaN, -1), V().scaleStrip([{}, { structure: 'none' }], undefined)]) {
      expect(empty.items).toEqual([]); expect(empty.cell).toBeNull(); expect(empty.pxPerNm).toBe(0);
    }
  });

  it('shows, for every virus, a model and a size that agree with the Structure line on the same card', () => {
    mount({ tab: 'viruses' });
    const ids = $$('[data-scale-item]').map((g) => g.getAttribute('data-scale-item'));
    expect(ids.length).toBeGreaterThanOrEqual(5);
    for (const id of ids) {
      act(() => mounted.root.unmount()); mounted.container.remove();
      mount({ tab: 'viruses', selectedVirus: id });
      const figure = $('figure[data-micro-virus]'), card = figure.parentElement;
      expect(figure.getAttribute('data-micro-virus')).toBe(id);
      const structure = /Structure: (.*?)(?=Story)/.exec(card.textContent.replace(figure.textContent, ''))[1];
      const spec = V().virusSpec({ structure, genome: card.querySelector('.micro-vis-side dd').textContent });
      expect(figure.getAttribute('data-virus-form')).toBe(spec.form);
      expect(figure.getAttribute('data-virus-size')).toBe(String(spec.sizeNm));
      expect(structure).toContain('~' + spec.sizeNm + ' nm');
      const picture = figure.querySelector('svg[role="img"]');
      expect(picture.getAttribute('aria-label')).toContain(spec.sizeNm + ' nm');
      expect(picture.textContent).toContain('about ' + spec.sizeNm + ' nm');
      // an envelope is drawn and labeled only when the card says "Enveloped"
      expect(picture.textContent.includes('Envelope')).toBe(/envelop/i.test(structure));
      expect(picture.textContent.includes('Spike')).toBe(/spike/i.test(structure));
      expect(picture.textContent.includes('Tail')).toBe(/tail/i.test(structure));
      // the to-scale strip: drawn width / stated size is the same number for every item and for the cell
      const factor = Number($('[data-micro-scale-strip]').getAttribute('data-px-per-nm'));
      const cell = $('rect[data-scale-cell]');
      expect(Number(cell.getAttribute('width')) / Number(cell.getAttribute('data-scale-cell'))).toBeCloseTo(factor, 9);
      expect(Number(cell.getAttribute('data-scale-cell'))).toBe(window.__MicrobiologyCore.measurements.sizes.ecoli * 1000);
      // The Microscope tab asks the learner to measure this cell, so the strip shows a scale bar, not the answer.
      const stripNode = $('[data-micro-scale-strip]');
      expect(stripNode.textContent).not.toMatch(/2,000|2000|2 µm/);
      expect(stripNode.querySelector('svg').getAttribute('aria-label')).not.toMatch(/2,000|2000|2 µm/);
      expect(stripNode.querySelector('svg').getAttribute('aria-label')).toContain('about 4 scale bars long. The scale bar is 500 nm.');
      const bar = stripNode.querySelector('[data-scale-bar]').getAttribute('d').match(/-?[\d.]+/g).map(Number);
      expect((bar[2] - bar[0]) / Number(stripNode.querySelector('[data-scale-bar]').getAttribute('data-scale-bar'))).toBeCloseTo(factor, 4);
      for (const item of $$('[data-scale-item]')) {
        expect(Number(item.getAttribute('data-size-px')) / Number(item.getAttribute('data-size-nm'))).toBeCloseTo(factor, 9);
        const circle = item.querySelector('circle:not([stroke-dasharray])');
        if (circle) expect(Number(circle.getAttribute('r')) * 2).toBeCloseTo(Number(item.getAttribute('data-size-px')), 9);
      }
      expect($$('.micro-vis-legend li[data-selected="true"]')).toHaveLength(1);
      expect($('.micro-vis-legend li[data-selected="true"]').textContent).toContain(spec.sizeNm + ' nm');
      noBadNumbers(figure);
    }
    expect(mounted.awardXP).not.toHaveBeenCalled();
  });
});

describe('antibiotic target map: the marked part is the one the class card names', () => {
  it('maps each target text to one part of the model cell', () => {
    expect(V().abxTargetKey('Cell wall (peptidoglycan synthesis)')).toBe('wall');
    expect(V().abxTargetKey('Cell wall (D-Ala-D-Ala terminus)')).toBe('wall');
    expect(V().abxTargetKey('Protein synthesis (30S ribosome)')).toBe('ribo30');
    expect(V().abxTargetKey('Protein synthesis (50S ribosome)')).toBe('ribo50');
    expect(V().abxTargetKey('DNA replication (DNA gyrase + topoisomerase)')).toBe('dna');
    expect(V().abxTargetKey('Folate synthesis')).toBe('folate');
    for (const hostile of [undefined, null, 3, {}, '', 'Cell membrane']) expect(V().abxTargetKey(hostile)).toBe('unknown');
    for (const hostile of [undefined, null, -1, 7, 2.5, '3', NaN, {}]) expect(V().abxIndex(hostile, 7)).toBe(0);
    expect(V().abxIndex(6, 7)).toBe(6);
  });

  it('marks exactly the named target for every class, next to that class\'s own Target text', () => {
    mount({ tab: 'resistance' });
    const chips = () => $$('button[data-abx-class]');
    expect(chips().length).toBe(7);
    const seen = new Set();
    for (let i = 0; i < chips().length; i++) {
      click(chips()[i]);
      const figure = $('figure[data-micro-abx]');
      expect(figure.getAttribute('data-micro-abx')).toBe(String(i));
      expect(chips().filter((c) => c.getAttribute('aria-pressed') === 'true')).toHaveLength(1);
      const targetText = figure.querySelector('[data-abx-target-text]').textContent.replace(/^.*?Target: /, '');
      const key = V().abxTargetKey(targetText);
      expect(key).not.toBe('unknown');
      expect(figure.getAttribute('data-abx-target')).toBe(key);
      const svg = figure.querySelector('svg[role="img"]');
      expect(svg.getAttribute('aria-label')).toContain(targetText);
      const marked = [...svg.querySelectorAll('[data-abx-part]')].filter((node) => node.getAttribute('stroke') === '#fbbf24' || [...node.querySelectorAll('rect')].some((r) => r.getAttribute('fill') === '#fbbf24'));
      expect(marked.map((node) => node.getAttribute('data-abx-part'))).toEqual([key]);
      expect([...svg.querySelectorAll('text')].filter((t) => t.textContent.startsWith('✕'))).toHaveLength(1);
      // the full cards are still there, behind one disclosure, with the same target text
      const all = $('details[data-abx-all]');
      expect(all.open).toBe(false);
      expect(all.textContent).toContain('Target: ' + targetText);
      noBadNumbers(figure);
      seen.add(key);
    }
    expect([...seen].sort()).toEqual(['dna', 'folate', 'ribo30', 'ribo50', 'wall']);
    expect(mounted.awardXP).not.toHaveBeenCalled();
  });

  it.each([99, -1, 2.5, 'x', null, {}])('falls back to the first class for a saved selection of %j', (saved) => {
    mount({ tab: 'resistance', selectedAbxClass: saved });
    expect($('figure[data-micro-abx]').getAttribute('data-micro-abx')).toBe('0');
    expect($('figure[data-micro-abx]').getAttribute('data-abx-target')).toBe('wall');
  });
});

describe('gene-sharing steps', () => {
  it('walks three steps per mechanism, announces each, and starts over when the mechanism changes', () => {
    mount({ tab: 'resistance' });
    const figure = () => $('figure[data-micro-hgt]');
    const caption = () => figure().querySelector('[data-hgt-caption]');
    for (const [label, kind] of [['Transformation', 'transform'], ['Transduction (phage-mediated)', 'transduce'], ['Conjugation (pilus-mediated)', 'conjugate']]) {
      click(buttonByText(label));
      expect(figure().getAttribute('data-micro-hgt')).toBe(kind);
      expect(figure().getAttribute('data-hgt-step')).toBe('0');
      expect(figure().querySelector('[data-hgt-back]').getAttribute('aria-disabled')).toBe('true');
      click(figure().querySelector('[data-hgt-back]'));
      expect(figure().getAttribute('data-hgt-step')).toBe('0');
      const texts = [];
      for (let step = 0; step < 3; step++) {
        expect(caption().getAttribute('aria-live')).toBe('polite');
        expect(caption().textContent).toContain('Step ' + (step + 1) + ' of 3');
        expect(figure().querySelector('svg[role="img"]').getAttribute('aria-label')).toContain(caption().textContent.replace(/^Step \d of 3: /, ''));
        texts.push(caption().textContent);
        noBadNumbers(figure());
        if (step < 2) click(figure().querySelector('[data-hgt-next]'));
      }
      expect(new Set(texts).size).toBe(3);
      // at the last step the button stays focusable (aria-disabled), so keyboard focus is not dropped
      const next = figure().querySelector('[data-hgt-next]');
      expect(next.getAttribute('aria-disabled')).toBe('true'); expect(next.disabled).toBe(false);
      next.focus(); click(next);
      expect(figure().getAttribute('data-hgt-step')).toBe('2'); expect(document.activeElement).toBe(figure().querySelector('[data-hgt-next]'));
      click(figure().querySelector('[data-hgt-back]'));
      expect(figure().getAttribute('data-hgt-step')).toBe('1');
      click(figure().querySelector('[data-hgt-next]'));
      click(figure().querySelector('[data-hgt-restart]'));
      expect(figure().getAttribute('data-hgt-step')).toBe('0');
      click(figure().querySelector('[data-hgt-next]'));
    }
    expect(V().hgtKind('nonsense')).toBe('transform'); expect(V().hgtStep(9)).toBe(0); expect(V().hgtStep('1')).toBe(0);
    expect(mounted.awardXP).not.toHaveBeenCalled();
  });

  it('survives a saved mechanism id that no longer exists', () => {
    mount({ tab: 'resistance', selectedHGT: 'teleport' });
    expect($('figure[data-micro-hgt]').getAttribute('data-micro-hgt')).toBe('transform');
  });
});

describe('Growth Lab dishes: one dot per population unit of the value the chart plots', () => {
  function runComparison() {
    mount({ tab: 'growthLab' });
    click(buttonByText('Does E. coli need oxygen?'));
    click($('input[name="micro-growth-prediction"][value="lower"]'));
    click(buttonByText('Run comparison'));
    expect($('#gl-growth-culture')).toBeTruthy();
  }
  function expectDishesMatchModel(hour) {
    const growth = window.__MicrobiologyCore.growth, trial = mounted.state.growthInvestigation.trials.find((t) => t.id === mounted.state.growthInvestigation.selectedId);
    const result = growth.compare(trial.control, trial.conditions);
    for (const kind of ['control', 'trial']) {
      const dish = $('[data-growth-dish="' + kind + '"]'), value = result[kind].points[hour].population;
      expect(Number(dish.getAttribute('data-value'))).toBe(value);
      expect(dish.querySelectorAll('[data-dish-dot]').length).toBe(Math.round(value));
      expect(Number(dish.getAttribute('data-dots'))).toBe(Math.round(value));
      expect(dish.querySelector('svg').getAttribute('aria-label')).toContain('model hour ' + hour + ': ' + Math.round(value) + ' of 100 dots');
      expect(Number($('[data-growth-hour-value="' + kind + '"]').getAttribute('data-value'))).toBe(value);
      expect(dish.textContent).toContain(Number(value).toFixed(1));
    }
    expect($('#gl-growth-culture').getAttribute('data-growth-culture-hour')).toBe(String(hour));
    noBadNumbers($('#gl-growth-culture'));
  }

  it('clamps and rounds dot counts, and lays out 100 slots inside the dish', () => {
    expect(V().cultureCount(5)).toBe(5); expect(V().cultureCount(62.4)).toBe(62); expect(V().cultureCount(99.6)).toBe(100);
    for (const hostile of [NaN, Infinity, -3, undefined, null, '40', {}]) expect(V().cultureCount(hostile)).toBe(0);
    expect(V().cultureCount(1e9)).toBe(100);
    const slots = V().cultureSlots(46);
    expect(slots).toHaveLength(100);
    for (const slot of slots) expect(Math.hypot(slot.x, slot.y)).toBeLessThanOrEqual(46);
    for (let a = 0; a < slots.length; a++) for (let b = a + 1; b < slots.length; b++) expect(Math.hypot(slots[a].x - slots[b].x, slots[a].y - slots[b].y)).toBeGreaterThan(6.4);
    expect(V().playHours(false)).toEqual(Array.from({ length: 25 }, (_, hour) => hour));
    expect(V().playHours(true)).toEqual([24]);
  });

  it('does not draw dishes before a comparison has been run', () => {
    mount({ tab: 'growthLab' });
    expect($('#gl-growth-culture')).toBeNull();
    click(buttonByText('Does E. coli need oxygen?'));
    expect($('#gl-growth-culture')).toBeNull();
  });

  it('matches the model at the selected hour, for every hour the learner picks', () => {
    runComparison();
    for (const hour of [24, 0, 1, 6, 12, 18, 23]) {
      setValue($('#gl-chart-hour'), String(hour));
      expectDishesMatchModel(hour);
    }
  });

  it('Play walks the chart\'s own selected hour from 0 to 24 and ends on the model\'s final values', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    runComparison();
    setValue($('#gl-chart-hour'), '9');
    vi.useFakeTimers();
    click($('#gl-growth-play'));
    expect($('#gl-growth-culture').getAttribute('data-playing')).toBe('true');
    expect(mounted.state.growthReviewHour).toBe(0);
    expectDishesMatchModel(0);
    expect($('#gl-growth-selected-hour').getAttribute('aria-live')).toBe('off');
    const visited = [0];
    for (let i = 0; i < 40 && $('#gl-growth-culture').getAttribute('data-playing') === 'true'; i++) {
      act(() => vi.advanceTimersByTime(300));
      visited.push(mounted.state.growthReviewHour);
      expectDishesMatchModel(mounted.state.growthReviewHour);
    }
    expect(visited).toEqual(Array.from({ length: 25 }, (_, hour) => hour));
    expect($('#gl-growth-culture').getAttribute('data-playing')).toBe('false');
    expect($('#gl-growth-selected-hour').getAttribute('aria-live')).toBe('polite');
    expect($('#gl-growth-play-status').textContent).toMatch(/^Hour 24: Control \d+\.\d, Trial \d+\.\d\.$/);
    expect($('#gl-chart-hour').value).toBe('24');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('with reduced motion, Play shows the final hour at once and starts no timer', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    runComparison();
    setValue($('#gl-chart-hour'), '3');
    vi.useFakeTimers();
    click($('#gl-growth-play'));
    expect(mounted.state.growthReviewHour).toBe(24);
    expect($('#gl-growth-culture').getAttribute('data-playing')).toBe('false');
    expect(vi.getTimerCount()).toBe(0);
    expectDishesMatchModel(24);
  });

  it('reads reduced motion live: turning it on mid-play jumps to the final hour', () => {
    const media = { matches: false, addEventListener() {}, removeEventListener() {} };
    vi.stubGlobal('matchMedia', () => media);
    runComparison();
    vi.useFakeTimers();
    click($('#gl-growth-play'));
    for (let i = 0; i < 2; i++) act(() => vi.advanceTimersByTime(300));
    expect(mounted.state.growthReviewHour).toBe(2);
    media.matches = true;
    act(() => vi.advanceTimersByTime(300));
    expect(mounted.state.growthReviewHour).toBe(24);
    expect($('#gl-growth-culture').getAttribute('data-playing')).toBe('false');
    expect(vi.getTimerCount()).toBe(0);
    expectDishesMatchModel(24);
  });

  it('stops when the learner picks an hour mid-play, and leaves no timer behind after leaving the tab', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    runComparison();
    vi.useFakeTimers();
    click($('#gl-growth-play'));
    for (let i = 0; i < 3; i++) act(() => vi.advanceTimersByTime(300));
    expect(mounted.state.growthReviewHour).toBe(3);
    setValue($('#gl-chart-hour'), '15');
    expect($('#gl-growth-culture').getAttribute('data-playing')).toBe('false');
    act(() => vi.advanceTimersByTime(2000));
    expect(mounted.state.growthReviewHour).toBe(15);
    expectDishesMatchModel(15);
    click($('#gl-growth-play'));
    for (let i = 0; i < 2; i++) act(() => vi.advanceTimersByTime(300));
    expect($('#gl-growth-culture').getAttribute('data-playing')).toBe('true');
    click($('#micro-tab-home'));
    expect($('#gl-growth-culture')).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
    expect(mounted.awardXP).not.toHaveBeenCalled();
  });
});
