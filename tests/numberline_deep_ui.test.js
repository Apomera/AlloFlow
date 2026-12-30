// Number Line deep rebuild (2026-11-03): live React mounts of the review bugs
// and the new Place it / integer lab / teacher features.
// NUMBERLINE_DEEP_SRC points the suite at another copy (the pre-fix copy must
// turn the regression tests red).
import fs from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const FILE = process.env.NUMBERLINE_DEEP_SRC || 'stem_lab/stem_tool_numberline.js';
let root = null, latest = null, xp = [], errors = [], sr = [];

beforeEach(() => {
  resetStemLab();
  if (!window.ResizeObserver) { window.ResizeObserver = class { observe() {} disconnect() {} unobserve() {} }; globalThis.ResizeObserver = window.ResizeObserver; }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => new Proxy({}, { get: (tg, k) => (k in tg ? tg[k] : () => {}), set: (tg, k, v) => { tg[k] = v; return true; } }));
  loadTool(FILE, 'numberline');
  xp = []; errors = []; sr = [];
  vi.spyOn(console, 'error').mockImplementation((...a) => { errors.push(a.map(String).join(' ').slice(0, 300)); });
});
afterEach(async () => { if (root) await React.act(async () => root.unmount()); root = null; document.body.innerHTML = ''; vi.restoreAllMocks(); });

async function mount(nl, over) {
  document.body.innerHTML = '<div id="root"></div>';
  function App() {
    const [state, setState] = React.useState({ _numberline: Object.assign({ muted: true }, nl) });
    latest = state._numberline;
    return window.StemLab._registry.numberline.render(makeCtx(Object.assign({
      toolData: state, setToolData: setState,
      awardXP: (id, amt, why) => xp.push([id, amt, why]),
      announceToSR: (m) => sr.push(m), addToast: () => {},
    }, over || {})));
  }
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(async () => root.render(React.createElement(App)));
}
const txt = () => document.body.textContent.replace(/\s+/g, ' ');
async function click(el) { expect(el, 'element to click').toBeTruthy(); await React.act(async () => { el.click(); }); }
async function key(el, k, extra) { await React.act(async () => { el.dispatchEvent(new window.KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true }, extra || {}))); }); }
async function type(el, value) {
  await React.act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, value);
    el.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
}
const btn = (label) => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === label || b.getAttribute('aria-label') === label);
const slider = () => document.querySelector('[data-place-practice] svg[role="slider"]');
const placeItem = (o) => Object.assign({ v: 2, id: 'test-item-1', type: 'placeWhole', band: 'b23', answer: 'position', tries: 0, target: 7, text: '7', snap: 1, tol: 0.49, line: { min: 0, max: 10, step: 1, labels: [0, 5, 10] } }, o);
const ppState = (item, extra) => ({ tab: 'challenges', challengeMode: 'place', ppSolvedByType: { placeWhole: 9, readScale: 9, placeFraction: 9, readFraction: 9 }, pp: Object.assign({ item, pos: null, text: '', tries: 0, hints: 0, status: 'open', fb: null, exampleOpen: false }, extra || {}) });

describe('Exact marker distances in Explore', () => {
  const rows = () => [...document.querySelectorAll('.allo-nl-bg-explore table tbody tr')].map(row => [...row.cells].slice(1, 3).map(cell => cell.textContent));
  const enter = async (value, extra) => {
    const field = document.getElementById('nlMarkerVal');
    await type(field, value);
    await key(field, 'Enter', extra);
    return field;
  };
  it('reports the same 0.025 in the arc and table for 3/8 to 0.4 without moving either marker', async () => {
    await mount({ tab: 'explore', range: { min: 0.3, max: 0.5 } });
    await enter('٠٫٤');
    await enter('٣⁄٨');
    expect(latest.markers.map(m => m.value)).toEqual([0.4, 0.375]);
    expect(rows()).toEqual([['3/8 = 0.375', '0.025'], ['0.4', '—']]);
    const graphic = document.querySelector('.allo-nl-bg-explore svg[role="slider"]');
    expect([...graphic.querySelectorAll('text')].some(n => n.textContent === 'Δ 0.025')).toBe(true);
    expect(document.getElementById('nl-explore-desc').textContent).toContain('3/8 = 0.375, 0.4');
    expect(sr.join(' ')).toContain('3/8 = 0.375');
    expect(xp).toEqual([]);
  });
  it('keeps close decimals distinct from thirds and stacks labels for tiny gaps', async () => {
    await mount({ tab: 'explore', range: { min: 0, max: 1 } });
    await enter('0,333');
    await enter('1/3');
    expect(rows()).toEqual([['0.333', '1/3000'], ['1/3', '—']]);
    const names = [...document.querySelectorAll('.allo-nl-bg-explore svg[role="slider"] text')].filter(el => /^(0\.333|1\/3)$/.test(el.textContent));
    expect(new Set(names.map(el => el.getAttribute('y'))).size).toBe(2);
    await enter('0.33301');
    expect(rows()[0][1]).toBe('0.00001');
    await enter('2/6');
    expect(rows()[2][1]).toBe('0');
  });
  it('accepts valid entries only after composition and leaves invalid input available for repair', async () => {
    await mount({ tab: 'explore', range: { min: -1, max: 1 } });
    await enter('1/3', { isComposing: true });
    await enter('1/3', { repeat: true });
    expect(rows()).toEqual([]);
    expect((await enter('3/0')).value).toBe('3/0');
    expect(sr.join(' ')).toContain('cannot be zero');
    expect((await enter('8/3')).value).toBe('8/3');
    expect((await enter('1,000')).value).toBe('1,000');
    await enter('−1/3');
    await enter('2/3');
    expect(rows()).toEqual([['−1/3', '1'], ['2/3', '—']]);
    expect(errors).toEqual([]);
  });
});

describe('Number Line exact values and comparisons', () => {
  const config = { tab: 'fracdec', fdCompareOn: true, fdMoreOpen: true, fdMin: 0, fdMax: 1 };
  const comparison = () => document.querySelector('[data-nl-fd-compare-check]');
  const symbol = value => comparison()?.querySelector('[data-nl-fd-symbol="' + value + '"]');
  const second = () => document.getElementById('nl-fd-compare-value');
  const shown = form => document.querySelector('[data-nl-equivalent="' + form + '"]').textContent;
  const points = () => xp.filter(row => row[0] === 'numberlineComparePredict');
  const result = () => comparison()?.querySelector('[data-nl-fd-result]');
  const marker = () => document.querySelector('svg[role="slider"]');

  it.each([
    [1, 3, '0.333333…', '≈ 33.33%'],
    [2, 3, '0.666666…', '≈ 66.67%'],
    [1, 6, '0.166666…', '≈ 16.67%'],
    [1, 32, '0.03125', '3.125%'],
    [3, 8, '0.375', '37.5%'],
    [-1, 2, '-0.5', '-50%'],
    [0, 4, '0', '0%'],
  ])('keeps %i/%i distinct from a rounded value', async (n, d, decimal, pct) => {
    await mount({ ...config, fdMin: -1, fdValue: n / d, fdDen: d });
    expect(shown('fraction')).toBe(n + '/' + d);
    expect(shown('decimal')).toBe(decimal);
    expect(shown('percent')).toBe(pct);
    expect(Number(marker().getAttribute('aria-valuenow'))).toBe(n / d);
    if (decimal.endsWith('…')) expect(marker().getAttribute('aria-valuetext')).toMatch(/about .* repeats/);
    if (n < 0) expect(txt()).not.toMatch(/-1\/2one half/);
  });

  it.each([
    [0.375, '0.375, which is 3 over 8'],
    [1 / 3, '1 over 3 is about 0.3333. The decimal repeats.'],
    [Math.SQRT1_2, 'The value is approximately 0.7071.'],
  ])('announces the plotted value %s instead of its nearest tick', async (fdValue, spoken) => {
    await mount({ ...config, fdValue, fdDen: 4 });
    expect(marker().getAttribute('aria-valuetext')).toBe(spoken);
  });

  it('reads two thirds approximately, including after a keyboard step', async () => {
    await mount({ ...config, fdValue: 1 / 3, fdDen: 3 });
    await key(marker(), 'ArrowRight');
    expect(latest.fdValue).toBe(2 / 3);
    expect(sr.join(' ')).toContain('2 over 3 is about 0.6667');
    await type(document.getElementById('fdNum'), '2');
    await type(document.getElementById('fdDenInput'), '3');
    await click(btn('Plot fraction'));
    expect(sr.join(' ')).not.toMatch(/equals 0\.667|0\.6667, which is/);
    expect(sr.filter(s => s.includes('2 over 3 is about 0.6667')).length).toBe(2);
  });

  it('accepts keyboard plots, clears only a submitted value and leaves an unfinished draft intact', async () => {
    await mount({ ...config, fdValue: 0, fdDen: 4 });
    const n = document.getElementById('fdNum'), d = document.getElementById('fdDenInput'), dec = document.getElementById('fdDec');
    await type(dec, '0,375');
    await key(dec, 'Enter', { isComposing: true });
    expect(latest.fdValue).toBe(0);
    await key(dec, 'Enter');
    expect(latest.fdValue).toBe(0.375);
    await type(n, '١');
    await key(n, 'Enter');
    expect(document.activeElement).toBe(d);
    await type(d, '٠');
    await key(d, 'Enter');
    expect(latest.fdValue).toBe(0.375);
    expect(dec.value).toBe('0,375');
    expect(d.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(d.getAttribute('aria-describedby')).textContent).toMatch(/denominator/);
    await type(d, '٣');
    expect(document.getElementById('nl-plot-issue')).toBeNull();
    await key(d, 'Enter');
    expect(latest.fdValue).toBe(1 / 3);
    expect(dec.value).toBe('');
    await type(n, '٢');
    await type(dec, '0,2');
    await key(dec, 'Enter');
    expect([n.value, d.value]).toEqual(['٢', '٣']);
    await click(btn('Reset Frac Dec tab to defaults'));
    expect([n.value, d.value, dec.value]).toEqual(['', '', '']);
  });

  it('shows the exact value between ticks, changes the scale and preserves the point and credit', async () => {
    await mount({ ...config, fdValue: 0.375, fdDen: 4 });
    expect(shown('fraction')).toBe('3/8');
    expect(document.querySelector('[data-nl-grid-share]').getAttribute('data-nl-grid-share')).toBe('0.5');
    expect(document.querySelector('[data-nl-dot-share]').getAttribute('data-nl-dot-share')).toBe('0.5');
    expect(txt()).toContain('37.5 hundredths = 37.5%');
    expect(txt()).not.toContain('38 hundredths');
    expect(txt().replace(/[\u2066\u2069]/g, '')).toContain('Between the marks 1/4 and 2/4');
    await click(document.querySelector('[data-nl-match-tick="8"]'));
    expect(latest.fdValue).toBe(0.375);
    expect(latest.fdDen).toBe(8);
    expect(document.querySelector('[data-nl-between]')).toBeNull();
    expect(document.activeElement).toBe(marker());
    expect(xp).toHaveLength(0);
  });

  it('keeps an intentionally typed close value separate from a landmark', async () => {
    await mount({ ...config, fdValue: 0.75, fdDen: 3 });
    await type(document.getElementById('fdDec'), '0.3333');
    await click(btn('Plot decimal'));
    expect(shown('fraction')).toBe('3333/10000');
    expect(shown('decimal')).toBe('0.3333');
    expect(latest.fdLandmarksFound).toBeUndefined();
    expect(xp).toHaveLength(0);
  });

  it('keeps the comparison private until checked, then gives a common unit and awards once', async () => {
    await mount({ ...config, fdValue: 1 / 3, fdDen: 3, fdCompareValue: 0.333 });
    expect(txt()).not.toMatch(/Equal: both|the red marker is to|Spot on/);
    expect(result()).toBeFalsy();
    expect(symbol('>').textContent).toBe('1/3 > 0.333');
    await click(symbol('>'));
    expect(result().textContent).toBe('1/3 is greater than 0.333');
    expect(comparison().textContent).toContain('1000/3000 > 999/3000');
    expect(latest.fdCmpPred).toMatchObject({ first: '>', ok: true, tries: 1, xp: 2 });
    await click(symbol('='));
    expect(latest.fdCmpPred.choice).toBe('>');
    expect(points()).toHaveLength(1);
    await type(second(), '0,3334');
    expect(result()).toBeFalsy();
    await click(symbol('<'));
    expect(result().textContent).toContain('less than');
    expect(points()).toHaveLength(2);
    await type(second(), '0.333');
    await click(symbol('>'));
    expect(points()).toHaveLength(2);
  });

  it('recognizes an equivalent fraction, preserves a failed prediction across edits and blocks invalid comparisons', async () => {
    await mount({ ...config, fdValue: 0.5, fdDen: 4 });
    await type(second(), '٢ / ٤');
    await click(symbol('<'));
    expect(latest.fdCmpPred.ok).toBe(false);
    expect(result()).toBeFalsy();
    for (const value of ['', '1/0', '2', '1.2.3', '1,000']) {
      await type(second(), value);
      expect(second().getAttribute('aria-invalid')).toBe('true');
      expect(comparison()).toBeNull();
    }
    await type(second(), '0.75');
    expect(comparison().querySelector('[role="status"]')).toBeNull();
    await click(symbol('<'));
    expect(points()).toHaveLength(1);
    await type(second(), '0,5');
    await click(symbol('='));
    expect(latest.fdCmpPred).toMatchObject({ first: '<', ok: true, xp: 0 });
    expect(comparison().textContent).toContain('You corrected');
    expect(points()).toHaveLength(1);
  });

  it.each([true, false])('honors teacher solution settings and keeps a reveal unscored (%s)', async allowReveal => {
    await mount({ ...config, fdValue: 0.5, fdDen: 2, fdCompareValue: 0.75, teacher: { allowReveal } });
    await click(symbol('>')); await click(symbol('>'));
    expect(latest.fdCmpPred.tries).toBe(1);
    expect(btn('Show the comparison')).toBeFalsy();
    await click(symbol('='));
    expect(!!btn('Show the comparison')).toBe(allowReveal);
    if (allowReveal) {
      await click(btn('Show the comparison'));
      expect(result().textContent).toBe('1/2 is less than 0.75');
      expect(comparison().textContent).toContain('2/4 < 3/4');
    }
    await click(symbol('<'));
    expect(latest.fdCmpPred.ok).toBe(!allowReveal);
    expect(latest.fdCmpPred.first).toBe('>');
    expect(points()).toHaveLength(0);
  });
});

describe('Number Line learner review', () => {
  const list = () => document.querySelector('[data-nl-review]');
  const practice = id => list()?.querySelector('[data-nl-review-skill="' + id + '"]');
  const miss = (type, band = 'b23') => ({ type, band, ts: 100, source: 'place', prompt: 'PRIVATE QUESTION', answer: 'PRIVATE WORK', correct: 'PRIVATE KEY', mis: 'PRIVATE CODE' });
  const quick = () => document.querySelector('input[aria-label="Challenge answer"]');
  const gradeQuick = async value => { await type(quick(), String(value)); await key(quick(), 'Enter'); };
  const qState = { tab: 'challenges', challengeMode: 'quick', ppBand: 'b23', range: { min: 0, max: 10 },
    challenge: { type: 'identify', _arrowValue: 8, answer: 8, question: 'Which number?' } };

  it('uses localized digits without rewriting the response or converting an ambiguous comma to an integer', async () => {
    await mount({ ...qState, challenge: { type: 'fraction', exact: 0.25, answer: 0.3, roundPlaces: 1, num: 1, den: 4 } });
    for (const value of ['1/4', '1,000', '4.5.6', '٣e٢', '−']) {
      const before = latest.score;
      await gradeQuick(value);
      expect(latest.score).toEqual(before);
      expect(latest.challenge.tries).toBeUndefined();
      expect(latest.ppMissed).toBeUndefined();
      expect(latest.answer).toBe(value);
      expect(quick().getAttribute('aria-invalid')).toBe('true');
      expect(latest.feedback.msg).toContain('This entry did not count');
      expect(btn('Next Challenge')).toBeFalsy();
      expect(xp).toEqual([]);
    }
    await type(quick(), '٠٫٢٥');
    expect(quick().hasAttribute('aria-invalid')).toBe(false);
    await key(quick(), 'Enter', { isComposing: true });
    expect(latest.score).toBeUndefined();
    await key(quick(), 'Enter');
    expect(latest.answer).toBe('٠٫٢٥');
    expect(latest.score).toEqual({ correct: 1, total: 1 });
    expect(latest.independentCorrect).toBe(1);
  });

  it('lets a learner enter a negative answer on a keyboard without a minus key', async () => {
    await mount({ ...qState, range: { min: -5, max: 20 }, challenge: { type: 'identify', _arrowValue: -3, answer: -3 } });
    const minus = btn('Add or remove a minus sign');
    await type(quick(), '٣');
    await click(minus);
    expect(latest.answer).toBe('-٣');
    expect(document.activeElement).toBe(quick());
    expect(minus.getAttribute('aria-pressed')).toBe('true');
    await click(minus);
    expect(latest.answer).toBe('٣');
    await click(minus);
    await key(quick(), 'Enter');
    expect(latest.independentCorrect).toBe(1);
    expect(xp.filter(([id]) => id === 'numberline')).toHaveLength(1);
  });

  it('plots localized fractions and decimals and never plots a prefix of an invalid entry', async () => {
    await mount({ tab: 'fracdec', fdValue: 0, fdDen: 4, fdMin: 0, fdMax: 1 });
    await type(document.getElementById('fdNum'), '৩');
    await type(document.getElementById('fdDenInput'), '８');
    await click(btn('Plot fraction'));
    expect(latest.fdValue).toBe(0.375);
    expect(latest.fdDen).toBe(8);
    for (const val of ['0,25', '٠٫٢٥', '۰٫۲۵']) {
      await type(document.getElementById('fdDec'), val);
      await click(btn('Plot decimal'));
      expect(latest.fdValue).toBe(0.25);
      expect(document.getElementById('fdDec').value).toBe(val);
    }
    for (const val of ['1,000', '7/8', '2.3.4', '4%']) {
      await type(document.getElementById('fdDec'), val);
      await click(btn('Plot decimal'));
      expect(latest.fdValue).toBe(0.25);
    }
  });

  it('logs a Quick miss before reveal, once, even if a teacher has turned solutions off', async () => {
    await mount({ ...qState, teacher: { allowReveal: false } });
    await gradeQuick(6);
    expect(list()).toBeNull();
    expect(txt()).not.toMatch(/worked solution/i);
    await gradeQuick(7);
    expect(latest.ppMissed).toHaveLength(1);
    expect(latest.ppMissed[0]).toMatchObject({ source: 'quick', type: 'identify', correct: '8', answer: '7' });
    expect(list().textContent).not.toMatch(/Which number|7|8/);
    expect(txt()).not.toMatch(/worked solution/i);
    await gradeQuick(5); await gradeQuick(8);
    expect(latest.ppMissed).toHaveLength(1);
    expect(practice('identify')).toBeTruthy();
    expect(xp).toEqual([]);
    const before = latest.score;
    await click(list().querySelector('summary'));
    await click(practice('identify'));
    expect(latest.score).toEqual(before);
    expect(xp).toEqual([]);
    expect(latest.challenge.type).toBe('identify');
    expect(latest.challenge.answer).not.toBe(8);
    expect(document.activeElement).toBe(quick());
    expect(latest.answer).toBe('');
    await gradeQuick(latest.challenge.answer);
    expect(latest.ppMissed[0]).toMatchObject({ correct: '8', answer: '7', reviewed: true });
    expect(list().querySelector('[data-nl-reviewed="identify"]')).toBeTruthy();
    expect(practice('identify')).toBeNull();
    // First Mark is a separate badge. The practice item itself must pay only once.
    expect(xp.filter(([id]) => id === 'numberline')).toEqual([['numberline', 5, 'number line']]);
    expect(xp.filter(([id]) => id === 'numberlineBadge')).toContainEqual(['numberlineBadge', 15, 'First Mark']);
    expect(latest.independentCorrect).toBe(1);
  });

  it('keeps the submitted wrong answer if the learner edits before showing a solution', async () => {
    await mount(qState);
    await gradeQuick(0); await gradeQuick(2);
    await type(quick(), '5');
    expect(latest.feedback).toBeNull();
    await click(btn('Show a worked solution'));
    expect(latest.challenge.revealed).toBe(true);
    expect(latest.ppMissed).toHaveLength(1);
    expect(latest.ppMissed[0]).toMatchObject({ source: 'quick', answer: '2', correct: '8' });
    expect(xp).toEqual([]);
  });

  it('removes stale placement feedback on a move, preserves the miss after correction and opens a fresh question', async () => {
    await mount({ ...ppState(placeItem(), { pos: 6 }), ppBand: 'b23' });
    await click(btn('Check my placement')); await click(btn('Check my placement'));
    expect(document.querySelector('[data-pp-mis]')).toBeTruthy();
    await key(slider(), 'ArrowRight');
    expect(document.querySelector('[data-pp-mis]')).toBeNull();
    expect(latest.pp.tries).toBe(2);
    await click(btn('Check my placement'));
    expect(xp).toEqual([]);
    await click(practice('placeWhole'));
    expect(latest.pp.item.type).toBe('placeWhole');
    expect(latest.pp.item.target).not.toBe(7);
    expect(latest.pp.tries).toBe(0);
    expect(latest.pp.pos).toBeNull();
    expect(document.activeElement).toBe(slider());
    expect(latest.ppMissed[0].reviewed).not.toBe(true);
    expect(xp).toEqual([]);
  });

  it.each([{ hints: 1 }, { tries: 1 }, { exampleOpen: true }])('does not clear a skill after supported work %o', async support => {
    await mount({ ...ppState(placeItem(), { pos: 7, ...support }), ppBand: 'b23', ppMissed: [miss('placeWhole')] });
    await click(btn('Check my placement'));
    expect(latest.pp.fb.independent).toBe(false);
    expect(practice('placeWhole')).toBeTruthy();
    expect(latest.ppMissed[0].reviewed).not.toBe(true);
    expect(xp[0][1]).toBe(2);
  });

  it('groups by skill, keeps the teacher evidence and only checks off an independently answered skill at this level', async () => {
    const history = [miss('placeWhole'), miss('measure'), miss('placeWhole'), miss('placeWhole', 'b45')];
    await mount({ ...ppState(placeItem(), { pos: 7 }), ppBand: 'b23', ppMissed: history });
    expect(list().querySelectorAll('button')).toHaveLength(2);
    expect(list().textContent).not.toContain('PRIVATE');
    await click(btn('Check my placement'));
    expect(latest.ppMissed.map(m => !!m.reviewed)).toEqual([true, false, true, false]);
    expect(latest.ppMissed[0]).toMatchObject(history[0]);
    expect(history[0].reviewed).toBeUndefined();
    expect(practice('measure')).toBeTruthy();
    expect(xp[0][1]).toBe(5);
  });

  it('honors the teacher mode, band, type list and level, ignoring unknown and malformed entries', async () => {
    const ppMissed = [null, 'garbage', miss('constructor'), miss('__proto__'), miss('placeWhole'), miss('readScale'), miss('roundLine', 'b45'), miss('identify')];
    await mount({ tab: 'challenges', ppBand: 'b45', teacher: { lockMode: 'place', types: ['readScale', 'roundLine'], lockBand: 'b23' }, ppMissed });
    expect(list().textContent).not.toContain('PRIVATE');
    expect([...list().querySelectorAll('button')].map(node => node.dataset.nlReviewSkill)).toEqual(['readScale']);
    await click(practice('readScale'));
    expect(latest.pp.item).toMatchObject({ type: 'readScale', band: 'b23' });
    expect(latest.teacher.lockMode).toBe('place');
    expect(xp).toEqual([]);
  });

  it('protects typed work when a different skill uses the same activity', async () => {
    const current = placeItem({ type: 'readScale', answer: 'number', arrow: 7, s: 1, k: 7, spaces: 10 });
    await mount({ ...ppState(current, { text: '6' }), ppBand: 'b23', ppMissed: [miss('placeWhole')] });
    await click(practice('placeWhole'));
    expect(latest.pp.text).toBe('6');
    expect(latest.pp.item.type).toBe('readScale');
    await click(list().querySelector('[data-nl-keep-work]'));
    expect(latest.pp.text).toBe('6');
    expect(document.activeElement).toBe(document.querySelector('[data-place-practice] input'));
    await click(practice('placeWhole'));
    await click(list().querySelector('[data-nl-replace-work]'));
    expect(latest.pp.item.type).toBe('placeWhole');
    expect(xp).toEqual([]);
  });

  it('keeps advanced activities hidden from a K–2 review when their tabs are unavailable', async () => {
    await mount({ tab: 'challenges', ppBand: 'b23', ppMissed: [miss('dzCompare'), miss('order'), miss('icPlace'), miss('measure')] }, { gradeLevel: '1st Grade', gradeBand: 'k2' });
    expect([...list().querySelectorAll('button')].map(node => node.dataset.nlReviewSkill)).toEqual(['measure']);
  });

  it('offers a worked example on request, yet leaves the skill to try again', async () => {
    await mount({ tab: 'challenges', ppBand: 'b23', ppMissed: [miss('placeWhole')] });
    await click(practice('placeWhole'));
    expect(document.querySelector('[data-pp-worked]')).toBeNull();
    await click(btn('Show me an example'));
    expect(document.querySelector('[data-pp-worked]')).toBeTruthy();
    expect(latest.pp.exampleOpen).toBe(true);
    expect(practice('placeWhole')).toBeTruthy();
    expect(xp).toEqual([]);
  });

  it('does not count a regenerated copy of the missed problem as a new first check', async () => {
    await mount({ ...qState, challenge: { ...qState.challenge, answer: 5, _arrowValue: 5 }, difficulty: 'easy' });
    await gradeQuick(1); await gradeQuick(2);
    await click(btn('Show a worked solution'));
    const draw = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    try { await click(practice('identify')); } finally { draw.mockRestore(); }
    expect(latest.challenge.answer).toBe(5);
    await gradeQuick(5);
    expect(practice('identify')).toBeTruthy();
    expect(latest.ppMissed[0].reviewed).not.toBe(true);
  });

  it('keeps a new question on the list after a hint, including when an older draft has no support flag', async () => {
    await mount({ ...qState, challenge: { ...qState.challenge, hintShown: true }, ppMissed: [miss('identify')] });
    await gradeQuick(8);
    expect(practice('identify')).toBeTruthy();
    expect(latest.independentCorrect).toBe(0);
    expect(latest.supportedCorrect).toBe(1);
  });

  it.each([
    ['dzPlace', 'decimals', 'dz', 'dzPlace'], ['dzCompare', 'decimals', 'dz', 'dzCompare'],
    ['order', 'order', 'ord', 'order'], ['measure', 'measure', 'ms', 'measure'],
    ['lineplot', 'measure', 'lp', 'lineplot'], ['lpq', 'measure', 'lp', 'lineplot'],
    ['icPlace', 'intctx', 'ic', 'icPlace'], ['icChange', 'intctx', 'ic', 'icChange'],
    ['icDebt', 'intctx', 'ic', 'icDebt'], ['icCompare', 'intctx', 'ic', 'icCompare'], ['icDistance', 'intctx', 'ic', 'icDistance']
  ])('opens %s in its own practice with teacher settings, without disturbing another activity', async (typeId, tab, bucket, kind) => {
    const teacher = { lockBand: 'b6', msPrec: 2, dzCap: 1, allowReveal: false };
    await mount({ ...qState, teacher, ppMissed: [miss(typeId, 'b6')], answer: '4', score: { total: 3, correct: 1 } });
    await click(practice(typeId));
    expect(latest.tab).toBe(tab);
    expect(latest[bucket].item.kind).toBe(kind);
    expect(latest[bucket].status).toBe('open');
    if (bucket === 'ms' || bucket === 'lp') expect(latest[bucket].item.prec).toBe(2);
    if (typeId === 'dzPlace') expect(latest.dz.item.places).toBe(1);
    if (typeId === 'dzCompare') expect(document.activeElement.getAttribute('aria-pressed')).toBe('false');
    expect(latest.answer).toBe('4');
    expect(latest.challenge).toEqual(qState.challenge);
    expect(latest.score).toEqual({ total: 3, correct: 1 });
    expect(latest.teacher).toEqual(teacher);
    expect(latest.ppMissed[0].reviewed).not.toBe(true);
    expect(xp).toEqual([]);
    expect(errors).toEqual([]);
  });

  it.each([false, true])('checks a decimal comparison only if answered without the example, requested = %s', async useExample => {
    await mount({ tab: 'decimals', ppBand: 'b45', ppMissed: [miss('dzCompare', 'b45')] });
    await click(practice('dzCompare'));
    if (useExample) await click(btn('Show me an example'));
    const choices = [...document.querySelectorAll('[aria-label="Choose a sentence"] button')];
    await click(choices[['<', '>', '='].indexOf(latest.dz.item.rel)]);
    await click(btn('Check my answer'));
    expect(latest.dz.status).toBe('correct');
    expect(latest.dz.fb.independent).toBe(!useExample);
    expect(!!latest.ppMissed[0].reviewed).toBe(!useExample);
    expect(xp.filter(([id]) => id === 'numberline')[0][1]).toBe(useExample ? 1 : 3);
  });

  it('checks a skip-count skill only after a different, unseen hop and remembers the original miss', async () => {
    await mount({ tab: 'skipcount', ppBand: 'b23', skipShown: 0, skipBy: 2, skipCount: 5 });
    const predict = async n => { const field = document.getElementById('nl-skip-pred'); await type(field, String(n)); await key(field, 'Enter'); };
    await predict(1); await predict(1);
    expect(latest.ppMissed).toHaveLength(1);
    await click(practice('skip'));
    expect(latest.skipPred.tries).toBe(2);
    await predict(2);
    expect(practice('skip')).toBeTruthy();
    await predict(4);
    expect(latest.ppMissed[0]).toMatchObject({ type: 'skip', reviewed: true, answer: '1', correct: '2' });
  });

  it('keeps a teacher record after successful review, then clears both displays when the teacher clears the log', async () => {
    await mount({ tab: 'challenges', ppBand: 'b23', ppMissed: [{ ...miss('placeWhole'), reviewed: true }] }, { isTeacherMode: true });
    expect(txt()).toContain('PRIVATE WORK');
    expect(txt()).toContain('Later solved a different problem');
    expect(list().textContent).not.toContain('PRIVATE');
    await click(btn('Clear the log'));
    await click(btn('Yes, clear it'));
    expect(latest.ppMissed).toEqual([]);
    expect(list()).toBeNull();
  });

  it('is absent when there are no eligible skills', async () => {
    await mount({ ...qState, difficulty: 'easy', teacher: { lockMode: 'quick' }, ppMissed: [miss('placeWhole'), miss('fraction'), miss('estimate', 'b45')] });
    expect(list()).toBeNull();
  });
});

describe('review bug regressions', () => {
  it('N5: a typed number cannot pass a placement; the marker position is graded (review #2)', async () => {
    // A legacy saved "place" question with only a typed answer.
    await mount({ tab: 'challenges', range: { min: 0, max: 10 }, answer: '7', challenge: { type: 'place', targetValue: 7, answer: 7, question: 'Click the number line to place a marker at 7.' } });
    expect(xp).toEqual([]);
    expect(latest.challenge).toBeNull();
    expect(latest.pp.item.target).toBe(7);
    expect(document.querySelector('input[aria-label="Placement value"]')).toBeNull();
    await click(btn('Check my placement'));
    expect(xp).toEqual([]);
    expect(latest.pp.status).toBe('open');
  });

  it('keyboard placement graded by position pays XP once (review #2)', async () => {
    await mount(ppState(placeItem()));
    const s = slider();
    expect(s.getAttribute('aria-valuetext')).toMatch(/^No marker placed yet/);
    await key(s, 'ArrowRight'); // first key drops the marker mid-line
    expect(latest.pp.pos).toBe(5);
    await key(slider(), 'ArrowRight'); await key(slider(), 'ArrowRight');
    expect(latest.pp.pos).toBe(7);
    expect(slider().getAttribute('aria-valuetext')).toBe('Your marker is on the tick 2 spaces right of the labelled tick 5.');
    await click(btn('Check my placement'));
    expect(latest.pp.status).toBe('correct');
    expect(xp.filter((x) => x[0] === 'numberline')).toEqual([['numberline', 5, 'Number line placement']]);
    expect(btn('Check my placement')).toBeUndefined();
    expect(latest.score).toEqual({ correct: 1, total: 1 });
  });

  it('N4: landmark XP is paid once per distinct landmark, not per sweep (review #1)', async () => {
    await mount({ tab: 'fracdec', fdValue: 0, fdDen: 4, fdMin: 0, fdMax: 1 });
    const s = () => document.querySelector('svg[role="slider"]');
    for (let round = 0; round < 5; round++) {
      for (let i = 0; i < 4; i++) await key(s(), 'ArrowRight');
      for (let i = 0; i < 4; i++) await key(s(), 'ArrowLeft');
    }
    const lm = xp.filter((x) => x[0] === 'numberlineLandmark');
    expect(lm.length).toBeLessThanOrEqual(5);
    expect(Object.keys(latest.fdLandmarksFound || {}).sort()).toEqual(['0', '1', '1/2', '1/4', '3/4']);
  });

  it('N6: the Quick-question arrow is described to a screen reader (review #3)', async () => {
    await mount({ tab: 'challenges', range: { min: -20, max: 20 }, challenge: { type: 'identify', _arrowValue: 7, answer: 7, question: 'What number does the arrow point to?' } });
    const svg = [...document.querySelectorAll('svg')].find((x) => x.getAttribute('viewBox') === '0 0 700 120');
    expect(svg.getAttribute('aria-label')).toMatch(/arrow points to the tick 2 spaces right of the labelled tick 5/);
  });

  it('N7: plotting 1/97 + 1/98 never draws a 9,506-part line (review #4)', async () => {
    await mount({ tab: 'fracdec', fdCDN1: 1, fdCDD1: 97, fdCDN2: 1, fdCDD2: 98 });
    const t0 = performance.now();
    await click(btn('→ Plot the sum on the line'));
    expect(latest.fdDen).toBeLessThanOrEqual(100);
    expect(document.querySelectorAll('svg *').length).toBeLessThan(6000);
    expect(performance.now() - t0).toBeLessThan(3000);
  });

  it('N8: typed denominators of 2.5 or -4 are rejected (review #4)', async () => {
    for (const d of ['2.5', '-4']) {
      await mount({ tab: 'fracdec' });
      await type(document.getElementById('fdNum'), '1');
      await type(document.getElementById('fdDenInput'), d);
      await click(btn('Plot fraction'));
      expect(latest.fdDen === undefined || latest.fdDen === 4, d).toBe(true);
      expect(latest.fdValue === undefined || latest.fdValue === 0.5, d).toBe(true);
      await React.act(async () => root.unmount()); root = null;
    }
  });

  it('N2: 0..2 in fourths ticks every quarter (review #5)', async () => {
    await mount({ tab: 'fracdec', fdValue: 1.25, fdDen: 4, fdMin: 0, fdMax: 2 });
    const svg = document.querySelector('svg[role="slider"]');
    const fr = [...svg.querySelectorAll('text')].filter((x) => x.getAttribute('fill') === '#155e75').map((x) => x.textContent);
    expect(fr).toEqual(['0', '1/4', '2/4', '3/4', '1', '5/4', '6/4', '7/4', '2']);
  });

  it('N10b: models above one whole draw extra wholes (review #6)', async () => {
    await mount({ tab: 'fracdec', fdValue: 1.5, fdDen: 4, fdMin: 0, fdMax: 2 });
    const labels = [...document.querySelectorAll('svg[role="img"]')].map((x) => x.getAttribute('aria-label') || '');
    const pie = labels.find((l) => /wedges/.test(l));
    expect(pie).toContain('1 full whole and 2 of 4 parts of the next whole are filled');
    expect(labels.some((l) => /3 of 2|of 100 squares filled, which is 150/.test(l))).toBe(false);
    const pieSvg = [...document.querySelectorAll('svg[role="img"]')].find((x) => /wedges/.test(x.getAttribute('aria-label') || ''));
    expect(pieSvg.getAttribute('viewBox')).toBe('0 0 360 180');
  });

  it('N1: Explore lines under 20 units get real ticks (review #7)', async () => {
    const labelsFor = async (min, max) => {
      await mount({ tab: 'explore', range: { min, max } });
      const svg = [...document.querySelectorAll('svg')].find((x) => x.getAttribute('viewBox') === '0 0 700 120');
      const out = [...svg.querySelectorAll('text')].map((x) => x.textContent);
      await React.act(async () => root.unmount()); root = null;
      return out;
    };
    expect(await labelsFor(0, 1)).toEqual(['0', '0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8', '0.9', '1']);
    const l37 = await labelsFor(0, 37);
    expect(l37).toContain('35');
    expect(l37).not.toContain('3.7');
  });

  it('N3: six sixths make exactly 1 and the caption agrees (review #8)', async () => {
    await mount({ tab: 'fracdec', fdValue: 0, fdDen: 6, fdMin: 0, fdMax: 1 });
    const s = () => document.querySelector('svg[role="slider"]');
    for (let i = 0; i < 6; i++) await key(s(), 'ArrowRight');
    expect(latest.fdValue).toBe(1);
    expect(document.querySelector('[data-fd-model-caption]').textContent).toBe('6 of 6 equal parts are filled.');
  });

  it('N3c: arrow keys snap a free value onto the fraction grid (review #9)', async () => {
    await mount({ tab: 'fracdec', fdValue: 0.37, fdDen: 4, fdMin: 0, fdMax: 1 });
    await key(document.querySelector('svg[role="slider"]'), 'ArrowRight');
    expect(latest.fdValue).toBe(0.5);
    await key(document.querySelector('svg[role="slider"]'), 'ArrowLeft');
    expect(latest.fdValue).toBe(0.25);
  });

  it('review #10: the looping canvas is gone; |0| is not called positive', async () => {
    await mount({ showIntegerLab: true });
    expect(document.querySelector('canvas')).toBeNull();
    expect(txt()).not.toMatch(/always positive/);
    const stage = document.querySelector('[data-allo-fs-stage]');
    expect(stage.querySelector('svg')).toBeTruthy();
  });
});

describe('Place it: misconceptions, second try, reveal, teacher hooks', () => {
  it('first wrong try names the misconception; second wrong try logs a miss and offers a reveal; no XP', async () => {
    await mount(ppState(placeItem()));
    for (let i = 0; i < 2; i++) await key(slider(), 'ArrowRight'); // 5 then 6
    expect(latest.pp.pos).toBe(6);
    await click(btn('Check my placement'));
    expect(document.querySelector('[data-pp-mis]').getAttribute('data-pp-mis')).toBe('ticks_not_spaces');
    expect(txt()).toContain('Counting tick marks, not spaces');
    expect(btn('Show the answer')).toBeUndefined();
    expect(latest.ppMissed || []).toEqual([]);
    await click(btn('Check my placement'));
    expect(latest.pp.tries).toBe(2);
    expect(latest.ppMissed).toHaveLength(1);
    expect(latest.ppMissed[0]).toMatchObject({ type: 'placeWhole', mis: 'ticks_not_spaces', answer: '6', correct: '7' });
    await click(btn('Show the answer'));
    expect(latest.pp.status).toBe('revealed');
    expect(txt()).toContain('The answer is 7.');
    expect(xp).toEqual([]);
    // After the reveal the line cannot be moved and nothing more can be checked.
    expect(slider().getAttribute('aria-disabled')).toBe('true');
    expect(btn('Check my placement')).toBeUndefined();
  });

  it('finding the spot after two misses earns nothing and stays on the review list', async () => {
    await mount(ppState(placeItem(), { pos: 6, tries: 2, missed: true }));
    await key(slider(), 'ArrowRight');
    await click(btn('Check my placement'));
    expect(latest.pp.status).toBe('correct');
    expect(xp).toEqual([]);
    expect(txt()).toContain('stays on your review list');
  });

  it('a teacher can turn the reveal off', async () => {
    await mount(Object.assign(ppState(placeItem(), { pos: 6, tries: 2, missed: true }), { teacher: { allowReveal: false } }));
    expect(btn('Show the answer')).toBeUndefined();
    expect(btn('Skip to the next item')).toBeTruthy();
  });

  it('hint ladder: each hint is announced and marks the success as supported (2 XP)', async () => {
    await mount(ppState(placeItem()));
    await click(btn('Hint 1 of 3'));
    expect(sr[sr.length - 1]).toMatch(/labelled ticks/);
    for (let i = 0; i < 3; i++) await key(slider(), 'ArrowRight');
    await click(btn('Check my placement'));
    expect(xp.filter((x) => x[0] === 'numberline')).toEqual([['numberline', 2, 'Number line placement']]);
  });

  it('typed items: Name the fraction catches ticks-vs-spaces and accepts an equivalent fraction', async () => {
    const it = { v: 2, id: 'rf-1', type: 'readFraction', band: 'b45', answer: 'fraction', tries: 0, target: 0.75, p: 3, q: 4, arrow: 0.75, tol: 1e-6, text: '3/4', line: { min: 0, max: 1, step: 0.25, labels: [0, 1] } };
    await mount(ppState(it));
    const input = document.querySelector('input[aria-label="Your answer"]');
    await type(input, '3/5');
    await click(btn('Check my answer'));
    expect(document.querySelector('[data-pp-mis]').getAttribute('data-pp-mis')).toBe('ticks_not_spaces');
    await type(document.querySelector('input[aria-label="Your answer"]'), '6/8');
    await click(btn('Check my answer'));
    expect(latest.pp.status).toBe('correct');
    expect(xp.filter((x) => x[0] === 'numberline')).toEqual([['numberline', 2, 'Number line placement']]);
  });

  it('worked examples fade: full example on new types uses different numbers', async () => {
    const it = placeItem({ id: 'fresh' });
    await mount(Object.assign(ppState(it), { ppSolvedByType: {} }));
    const worked = document.querySelector('[data-pp-worked="0"]');
    expect(worked).toBeTruthy();
    expect(worked.textContent).not.toMatch(/Place a marker at 7 on/);
    await React.act(async () => root.unmount()); root = null;
    await mount(Object.assign(ppState(it), { ppSolvedByType: { placeWhole: 2 } }));
    expect(document.querySelector('[data-pp-worked="1"]')).toBeTruthy();
    await React.act(async () => root.unmount()); root = null;
    await mount(Object.assign(ppState(it), { ppSolvedByType: { placeWhole: 4 } }));
    expect(document.querySelector('[data-pp-worked]')).toBeNull();
    expect(btn('Show me an example')).toBeTruthy();
  });

  it('grade band drives the generated items', async () => {
    for (const [gradeBand, gradeLevel, band] of [['k2', '2nd Grade', 'b23'], ['g35', '5th Grade', 'b45'], ['g68', '7th Grade', 'b6']]) {
      for (let i = 0; i < 8; i++) {
        await mount({ tab: 'challenges', challengeMode: 'place' }, { gradeBand, gradeLevel });
        await click(btn('Start practice'));
        expect(latest.pp.item.band).toBe(band);
        expect(window.StemLab._registry.numberline._engine.BAND_TYPES[band]).toContain(latest.pp.item.type);
        await React.act(async () => root.unmount()); root = null;
      }
    }
  });

  it('teacher panel: hidden from students; level lock and missed summary for teachers', async () => {
    const missed = [{ type: 'placeFraction', prompt: 'Place a marker at 2/3 on the number line.', answer: '2', correct: '2/3', mis: 'whole_number_bias', source: 'place', ts: 1 }];
    await mount({ tab: 'challenges', challengeMode: 'place', ppMissed: missed });
    expect(document.querySelector('[data-numberline-teacher]')).toBeNull();
    await React.act(async () => root.unmount()); root = null;
    await mount({ tab: 'challenges', challengeMode: 'place', ppMissed: missed }, { isTeacherMode: true });
    const panel = document.querySelector('[data-numberline-teacher]');
    expect(panel.textContent).toContain('Reading a fraction as whole numbers');
    expect(panel.textContent).toContain('2/3');
    await click([...panel.querySelectorAll('button')].find((b) => b.textContent === 'Grade 6 and up: integers and rational numbers'));
    expect(latest.teacher.lockBand).toBe('b6');
    const levelBtns = [...document.querySelectorAll('[data-place-practice] [aria-label="Practice level"] button')];
    expect(levelBtns.every((b) => b.disabled)).toBe(true);
    await click(btn('Clear the log'));
    await click(btn('Yes, clear it'));
    expect(latest.ppMissed).toEqual([]);
  });
});

describe('integer lab', () => {
  it('hops: predict by keyboard, then the hops and the rule are revealed', async () => {
    await mount({ showIntegerLab: true, intLab: { mode: 'hops', a: 3, op: '+', b: -5 } });
    const s = () => document.querySelector('[data-int-mode="hops"] svg[role="slider"]');
    await key(s(), 'ArrowRight'); // 0
    await key(s(), 'End');
    expect(latest.intLab.pred).toBe(20);
    await key(s(), 'Home');
    for (let i = 0; i < 18; i++) await key(s(), 'ArrowRight');
    expect(latest.intLab.pred).toBe(-2);
    await click(btn('Check my prediction'));
    expect(txt()).toContain('Yes: 3 + (−5) = −2.');
    expect(txt()).toContain('Adding -5 means moving 5 to the left.');
  });
  it('hops: a wrong-direction prediction is named', async () => {
    await mount({ showIntegerLab: true, intLab: { mode: 'hops', a: 3, op: '+', b: -5, pred: 8 } });
    await click(btn('Check my prediction'));
    expect(txt()).toContain('Hopped the wrong way');
  });
  it('mirror: the opposite of -4 is 4; picking -4 itself is called out', async () => {
    await mount({ showIntegerLab: true, intLab: { mode: 'mirror', x: -4, opp: -4 } });
    await click(btn('Check the opposite'));
    expect(txt()).toContain('That is the number itself');
    // Stage C (intended): a wrong check no longer reveals the answer; the marker stays
    // editable for a second try (the reveal is offered on request after two tries).
    expect(txt()).not.toContain('are opposites');
    expect(btn('Predict again')).toBeUndefined();
    const s = document.querySelector('[data-int-mode="mirror"] svg[role="slider"]');
    await key(s, 'End');
    for (let i = 0; i < 6; i++) await key(document.querySelector('[data-int-mode="mirror"] svg[role="slider"]'), 'ArrowLeft');
    expect(latest.intLab.opp).toBe(4);
    await click(btn('Check the opposite'));
    expect(txt()).toContain('−4 and 4 are opposites: each is 4 units from 0');
  });
  it('absolute value: a negative answer is named; distance is never negative', async () => {
    await mount({ showIntegerLab: true, intLab: { mode: 'abs', ax: -6 } });
    await type(document.querySelector('input[aria-label="Your answer for the absolute value"]'), '-6');
    await click(btn('Check'));
    expect(txt()).toContain('a distance cannot be negative');
    await type(document.querySelector('input[aria-label="Your answer for the absolute value"]'), '6');
    await click(btn('Check'));
    expect(txt()).toContain('|−6| = 6');
  });
});

describe('accessibility contracts', () => {
  it('single-key shortcuts never fire from a focused button, but do from the tool area', async () => {
    await mount({ tab: 'explore' });
    await key(document.body, '?');
    expect(!!latest.showAITutor).toBe(false);
    await key(document.querySelector('[role="tabpanel"]'), '?', { ctrlKey: true });
    expect(!!latest.showAITutor).toBe(false);
    await key(btn('Back'), '?');
    expect(!!latest.showAITutor).toBe(false);
    await key(btn('Back'), '2');
    expect(latest.tab).toBe('explore');
    const panel = document.querySelector('[role="tabpanel"]');
    await key(panel, '?');
    expect(latest.showAITutor).toBe(true);
    // Stage C: number keys follow the tabs as shown (band order), so read the 2nd tab.
    const second = document.querySelectorAll('[role="tab"]')[1].id.replace('numberline-tab-', '');
    await key(panel, '2');
    expect(latest.tab).toBe(second);
  });

  it('the tabpanel wraps the tab content, not only the header', async () => {
    await mount({ tab: 'fracdec' });
    const panel = document.querySelector('[role="tabpanel"]');
    expect(panel.querySelector('svg[role="slider"]')).toBeTruthy();
    expect(panel.getAttribute('aria-labelledby')).toBe('numberline-tab-fracdec');
  });

  it('dark mode repaints every line SVG background', async () => {
    await mount(ppState(placeItem()), { isDark: true });
    const bgs = [...document.querySelectorAll('svg > rect:first-child')].map((r) => r.getAttribute('fill'));
    expect(bgs.length).toBeGreaterThan(0);
    for (const f of bgs) expect(['#0f172a', '#020617']).toContain(f);
  });

  it('every tab mounts without console errors in light, dark and teacher modes', async () => {
    for (const over of [{}, { isDark: true }, { isTeacherMode: true }]) {
      for (const tab of ['explore', 'challenges', 'skipcount', 'fracdec', 'magCompare']) {
        await mount({ tab, showIntegerLab: true, showAITutor: true, challengeMode: tab === 'challenges' ? 'place' : undefined }, over);
        if (tab === 'challenges') await click(btn('Start practice'));
        await React.act(async () => root.unmount()); root = null;
      }
      await mount({ tab: 'challenges', challengeMode: 'quick' }, over);
      await click(btn('Generate Challenge'));
      await React.act(async () => root.unmount()); root = null;
      for (const mode of ['hops', 'mirror', 'abs']) {
        await mount({ showIntegerLab: true, intLab: { mode } }, over);
        await React.act(async () => root.unmount()); root = null;
      }
    }
    expect(errors).toEqual([]);
  });

  it('palette contrast: text 4.5:1 and graphics 3:1 on each SVG background', () => {
    const src = fs.readFileSync(FILE, 'utf8');
    const lum = (hex) => { const c = hex.replace('#', '').match(/../g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const pal = (name) => [...src.matchAll(new RegExp('var ' + name + ' = isDark\\s*\\?\\s*(\\{[^}]*\\})\\s*:\\s*(\\{[^}]*\\})', 'g'))][0];
    const parse = (s) => Object.fromEntries([...s.matchAll(/(\w+): '(#[0-9a-f]{6})'/g)].map((m) => [m[1], m[2]]));
    const P = pal('P'); const PF = pal('PF');
    for (const [dark, light] of [[parse(P[1]), parse(P[2])]]) {
      for (const pset of [dark, light]) {
        for (const k of ['ink', 'label', 'muted', 'student', 'correct', 'arrow', 'hop', 'hop2', 'bar', 'point']) expect(ratio(pset[k], pset.bg), k).toBeGreaterThanOrEqual(4.5);
        for (const k of ['axis', 'tick', 'minor', 'mid']) expect(ratio(pset[k], pset.bg), k).toBeGreaterThanOrEqual(3);
      }
    }
    for (const pset of [parse(PF[1]), parse(PF[2])]) {
      for (const k of ['frac', 'dec', 'cmpText']) expect(ratio(pset[k], pset.bg), 'PF ' + k).toBeGreaterThanOrEqual(4.5);
      for (const k of ['line', 'marker', 'cmp', 'edge']) expect(ratio(pset[k], pset.bg), 'PF ' + k).toBeGreaterThanOrEqual(3);
    }
  });
});
