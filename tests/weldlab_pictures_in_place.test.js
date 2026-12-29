// Second pass on "show it, don't tell it": the inspection tabs described each test in
// paragraphs while its working drawing sat in another tab, the Live Bead Run kept its
// controls below everything else, and several screens (cracking, careers, the defect
// catalog, the pressure prediction) had no picture at all.
import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { change, click, freshTool, mountState, node as host, unmountState } from './helpers/weldlab_interaction_mount.js';

const SRC = process.env.WELDLAB_SRC || 'stem_lab/stem_tool_weldlab.js';
const page = (data = {}, ctx = {}) => {
  const root = document.createElement('div');
  root.innerHTML = renderTool('weldLab', { weldLab: data }, ctx);
  return root;
};
const node = (selector) => host().querySelector(selector);
const follows = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

describe('WeldLab inspection tabs show the test they describe', () => {
  beforeEach(() => { localStorage.clear(); delete window.__alloflowWeldLab; resetStemLab(); loadTool(SRC, 'weldLab'); });

  it('puts the dye and magnet tests above their own text, always on steel a magnet can test', () => {
    // A learner who last picked aluminium in the chooser has no material switch here.
    for (const saved of ['cs', 'ss', 'al', 'junk']) {
      const root = page({ view: 'inspection', insp_sect: 'pt_mt', insp2_ndtMat: saved });
      const tests = [...root.querySelectorAll('[data-weld-surface-test]')];
      expect(tests.map((t) => t.getAttribute('data-weld-surface-test'))).toEqual(['pt', 'mt']);
      expect(tests[1].textContent, saved).toContain('particles pile up along the crack');
      expect(tests[1].textContent, saved).not.toContain('not ferromagnetic');
      expect(tests[0].querySelectorAll('[role="radio"]')).toHaveLength(5);
    }
  });

  it('still tells the truth about aluminium in the chooser, where the material can be changed', () => {
    const root = page({ view: 'inspection', insp_sect: 'ndt', insp2_ndtDemo: 'mt', insp2_ndtMat: 'al' });
    expect(root.textContent).toContain('is not ferromagnetic');
  });

  it.each([['inspection', { insp_sect: 'rt' }, 'rt', 5], ['metallurgy', { met_sect: 'cracking' }, 'cracking', 3], ['careerPaths', {}, 'careerDay', 5]])(
    '%s: the %s picture explains every number on it', (view, extra, id, count) => {
      const pic = page({ view, ...extra }).querySelector('[data-weld-big-picture="' + id + '"]');
      const badges = [...pic.querySelectorAll('[data-weld-picture-badge]')].map((b) => b.getAttribute('data-weld-picture-badge'));
      const parts = [...pic.querySelectorAll('ol [data-weld-picture-part]')];
      expect(badges).toHaveLength(count);
      expect(parts.map((p) => p.getAttribute('data-weld-picture-part'))).toEqual(badges);
      parts.forEach((p) => expect(p.textContent.length).toBeGreaterThan(20));
    });
});

describe('WeldLab ultrasonic scan', () => {
  beforeEach(freshTool);
  afterEach(unmountState);
  const scan = () => node('[data-ut-scan]');
  const reading = () => node('[data-ut-scan-reading]');
  const at = (value) => change(node('#weld-ut-scan-pos'), String(value));

  it('hears a flat flaw loudly and pores faintly, and never hears the upright crack', async () => {
    await mountState({ view: 'inspection', insp_sect: 'ut' });
    expect(reading().dataset.utScanReading).toBe('none');
    await at(3);
    expect(reading().dataset.utScanReading).toBe('flat'); expect(reading().textContent).toMatch(/strong echo from 0\.40 in/i);
    await at(5.25);
    expect(reading().dataset.utScanReading).toBe('pores'); expect(reading().textContent).toMatch(/small echo from 0\.65 in/i);
    await at(7);
    expect(reading().dataset.utScanReading).toBe('none'); expect(reading().textContent).toContain('No flaw that this probe can hear');
  });

  it('maps every spot the probe passed over, and does not count the flaws for the learner', async () => {
    await mountState({ view: 'inspection', insp_sect: 'ut' });
    expect(scan().dataset.mapped).toBe('1');
    await at(2.5);
    expect(scan().dataset.mapped).toBe('9'); // 0.50 to 2.50 in quarter inches, not just the two ends
    await at(7.5); await at(0.5);
    expect(node('[data-ut-scan-progress]').dataset.utScanProgress).toBe('full');
    expect(scan().querySelector('[data-ut-scan-answers]')).toBeNull();
    expect(node('[data-ut-scan-progress]').textContent).toContain('How many flaws did you find?');
  });

  it('keeps keyboard focus on the arrow when the probe reaches the end of the plate', async () => {
    await mountState({ view: 'inspection', insp_sect: 'ut' });
    await at(7.25);
    const right = node('[data-ut-scan-action="right"]');
    right.focus(); await click(right);
    expect(scan().dataset.utScan).toBe('7.5'); expect(document.activeElement).toBe(right);
    expect(right.getAttribute('aria-disabled')).toBe('true');
    await click(right); expect(scan().dataset.utScan).toBe('7.5');
  });

  it('shows the silent crack only when the plate is cut open, and starts over clean', async () => {
    await mountState({ view: 'inspection', insp_sect: 'ut' });
    await at(7);
    await click(node('[data-ut-scan-action="open"]'));
    expect(node('[data-ut-scan-answers]').textContent).toContain('Upright crack at 7 in.: silent.');
    await click(node('[data-ut-scan-action="reset"]'));
    expect(scan().dataset).toMatchObject({ utScan: '0.5', mapped: '1', open: 'false' });
  });
});

describe('WeldLab screens keep the picture with what it explains', () => {
  beforeEach(() => { localStorage.clear(); delete window.__alloflowWeldLab; resetStemLab(); loadTool(SRC, 'weldLab'); });

  it('Live Bead Run: canvas, status, sliders, strike button, then the numbers', () => {
    const root = page({ view: 'speedChallenge' });
    const strike = [...root.querySelectorAll('button')].find((b) => /Strike the arc/.test(b.textContent));
    const order = [root.querySelector('canvas'), root.querySelector('input[type="range"]'), strike, root.querySelector('[data-run-section-scale]')];
    order.forEach((el, i) => { expect(el, 'part ' + i).toBeTruthy(); if (i) expect(follows(order[i - 1], el), 'part ' + i).toBe(true); });
  });

  it.each([[0.2, 0.3, 'LOW'], [0.3, 0.9, 'MODERATE'], [0.4, 1.2, 'HIGH'], [0.4, 3, 'VERY HIGH']])(
    'carbon equivalent: C %f with Mn %f waits for the prediction, then points into the band the result names', (C, Mn, band) => {
      const comp = { C, Mn, Cr: 0, Mo: 0, V: 0, Ni: 0, Cu: 0 }, ce = C + Mn / 6;
      expect(page({ view: 'metallurgy', met_sect: 'ce', met_ce_comp: comp }).querySelector('[data-weld-ce-scale]')).toBeNull();
      const root = page({ view: 'metallurgy', met_sect: 'ce', met_ce_comp: comp, met2_ceFree: true });
      const scale = root.querySelector('[data-weld-ce-scale]');
      expect(Number(scale.getAttribute('data-weld-ce-scale'))).toBeCloseTo(ce, 3);
      expect(scale.getAttribute('aria-label')).toContain('in the ' + band + ' band');
      const lit = [...scale.querySelectorAll('span')].filter((s) => s.style.textDecoration === 'underline');
      expect(lit.map((s) => s.textContent)).toEqual([band]);
    });

  it('pressure prediction: both welds carry a question mark and nothing gives the answer away', () => {
    const root = page({ view: 'underwater', uw_view: 'pressure' });
    const ask = root.querySelector('[data-weld-depth-ask]');
    if (!ask) throw new Error('no picture beside the prediction');
    expect([...ask.querySelectorAll('text')].filter((t) => t.textContent === '?')).toHaveLength(2);
    expect(ask.getAttribute('aria-label')).not.toMatch(/faster|slower/i);
  });

  it('defect catalog: one numbered place on the map for each type still to find', () => {
    const root = page({ view: 'defectCatalog' });
    expect(root.querySelector('[data-weld-defect-map]').getAttribute('data-weld-defect-map')).toBe('6');
    const names = [...root.querySelectorAll('[aria-labelledby="wl-unfound-h"] li h3')].map((n) => n.textContent);
    expect(names).toHaveLength(6);
    const label = root.querySelector('[data-weld-defect-map]').getAttribute('aria-label');
    names.forEach((name, i) => expect(label).toContain((i + 1) + ' ' + name));
    expect(root.textContent).not.toContain('0-card review');
  });

  it('career ladder: all five pay bars are drawn from the same numbers as their pay line', () => {
    const bars = [...page({ view: 'careerPaths', cp_view: 'ladder', car2_lad_ref: true }).querySelectorAll('[data-weld-pay-bar]')];
    expect(bars).toHaveLength(5);
    bars.forEach((bar) => {
      const fill = bar.firstElementChild.firstElementChild;
      expect(Math.abs(parseFloat(fill.style.left) * 2 - Number(bar.dataset.lo))).toBeLessThan(1);
      expect(parseFloat(fill.style.left) + parseFloat(fill.style.width)).toBeLessThanOrEqual(100);
      expect(bar.parentElement.textContent).toContain('$' + bar.dataset.lo + '-' + bar.dataset.hi + 'K');
    });
  });

  it('says one year, one point and one pass in the singular', () => {
    const spans = [...page({ view: 'careerStories', cs_mode: 'compare' }).querySelectorAll('[data-career-age-span]')];
    const single = spans.filter((s) => Number(s.dataset.to) - Number(s.dataset.from) === 1);
    expect(single.length).toBeGreaterThan(0);
    single.forEach((s) => expect(s.textContent).toMatch(/\(1 year\)$/));
    const totals = [...page({ view: 'processCompare' }).querySelectorAll('[data-proc-ledger-total]')].map((n) => n.textContent);
    expect(totals).toContain('−1 pt'); expect(totals).toContain('+2 pts');
    const hour = page({ view: 'mathBlueprint', mb_mode: 'browse', mb_sect: 'estimate' }).querySelector('[data-math-hour-formula]');
    expect(hour.textContent).toContain('÷ 1 pass = ');
  });

  it('process comparison: every jump button leads to a heading that can take focus', () => {
    const root = page({ view: 'processCompare' });
    const jumps = [...root.querySelectorAll('[data-proc-jump]')];
    expect(jumps).toHaveLength(4);
    jumps.forEach((b) => expect(root.querySelector('#' + b.getAttribute('data-proc-jump')).getAttribute('tabindex')).toBe('-1'));
  });
});
