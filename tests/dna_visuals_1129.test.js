// @vitest-environment jsdom
// DNA Lab round-8 visuals (2026-11-29): every new figure is drawn from the tool's own model.
// Fail-first: DNA_SRC=C:/tmp/steam_visuals_1129/dna/start.js npx vitest run tests/dna_visuals_1129.test.js
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const SRC = process.env.DNA_SRC || 'stem_lab/stem_tool_dna.js';
const SEQ = 'ATGCGTACCTGAAACTGA';
let cfg, V, E;

beforeEach(() => {
  resetStemLab();
  cfg = loadTool(SRC, 'dnaLab');
  V = window.__DnaVisuals1129;
  E = cfg._engine;
});

function render(state, overrides) { return renderTool('dnaLab', { dnaLab: state }, overrides); }
function doc(html) { const d = document.createElement('div'); d.innerHTML = html; return d; }
// First SVG of a figure (the phone layout; the wide layout draws the same model).
function figSvgs(html, kind) { return [...doc(html).querySelectorAll('[data-dna-fig="' + kind + '"] svg')]; }
function bases(svg, isNew) {
  return [...svg.querySelectorAll('[data-viz-base]')].filter((g) => isNew == null || g.getAttribute('data-viz-new') === String(isNew)).map((g) => g.getAttribute('data-viz-base'));
}

describe('base-pairing figure (Build)', () => {
  it('draws exactly the tool complement under every base, with 2 or 3 hydrogen-bond marks', () => {
    expect(V).toBeTruthy();
    const html = render({ tab: 'build', dnaSequence: SEQ });
    const svgs = figSvgs(html, 'pairing');
    expect(svgs.length).toBe(2);
    for (const svg of svgs) {
      const all = bases(svg);
      const top = all.filter((_, i) => i % 2 === 0).join(''), bottom = all.filter((_, i) => i % 2 === 1).join('');
      expect(top).toBe(SEQ);
      expect(bottom).toBe(E.complementDNA(SEQ));
      const bonds = [...SEQ].reduce((s, b) => s + (b === 'G' || b === 'C' ? 3 : 2), 0);
      expect(svg.querySelectorAll('[data-viz-bond]').length).toBe(bonds);
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('aria-label')).toContain(E.complementDNA(SEQ));
    }
  });
  it('gives each partner a matching edge: the tip/tab of one is the notch/slot of the other', () => {
    for (const [a, b] of [['A', 'T'], ['T', 'A'], ['G', 'C'], ['C', 'G'], ['A', 'U']]) {
      const seam = 3 + V.barLen(a);
      const pa = V.barPath(a, 17, 3, seam), pb = V.barPath(b, 17, 3 + 64 + 3, seam);
      const pts = (p) => p.match(/-?\d+(\.\d+)?\s-?\d+(\.\d+)?/g).slice(2, -2).join('|');
      expect(pts(pa)).toBe(pts(pb));
      expect(V.barLen(a) + V.barLen(b)).toBe(64); // purine + pyrimidine always span one width
    }
    // A never fits C's slot and G never fits T's notch.
    expect(V.barPath('A', 17, 3, 39)).not.toBe(V.barPath('G', 17, 3, 39));
    expect(V.barPath('T', 17, 70, 39)).not.toBe(V.barPath('C', 17, 70, 39));
  });
});

describe('replication figure', () => {
  it('ends in two copies that each equal the starting DNA', () => {
    for (const s of [SEQ, 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCC', 'GC', 'A']) {
      const m = V.replication(s, s.length);
      expect(m.complete).toBe(true);
      expect(m.copiesMatch).toBe(true);
      expect(m.copy1.parent + '|' + m.copy1.fresh).toBe(s + '|' + E.complementDNA(s));
      expect(m.copy2.fresh + '|' + m.copy2.parent).toBe(s + '|' + E.complementDNA(s));
    }
    const html = render({ tab: 'replicate', dnaSequence: SEQ, replSequence: SEQ, replStep: SEQ.length });
    expect(html).toContain('data-dna-repl-copies="match"');
    const svg = figSvgs(html, 'replication')[0];
    expect(bases(svg, true).length).toBe(2 * SEQ.length);
    expect(bases(svg, false).length).toBe(2 * SEQ.length);
  });
  it('draws only the copied pairs as new, never ahead of the model step', () => {
    for (const k of [0, 1, 7, 17]) {
      const html = render({ tab: 'replicate', dnaSequence: SEQ, replSequence: SEQ, replStep: k });
      const svg = figSvgs(html, 'replication')[0];
      expect(bases(svg, true).length).toBe(2 * k);
      expect(html).not.toContain('data-dna-repl-copies');
      expect(svg.getAttribute('aria-label')).toContain(k + ' of ' + SEQ.length);
    }
  });
});

describe('transcription figure', () => {
  it('the drawn mRNA equals the tool transcription, base for base, at every step', () => {
    const full = E.transcribeCoding(SEQ);
    for (let k = 0; k <= SEQ.length; k++) expect(V.transcription(SEQ, k).rna).toBe(full.slice(0, k));
    const html = render({ tab: 'transcribe', dnaSequence: SEQ, txAttempt: { sequence: SEQ, step: 7, rna: full.slice(0, 7) }, animStep: 7, mRNA: full.slice(0, 7) });
    const svg = figSvgs(html, 'transcription')[0];
    expect(bases(svg, true).join('')).toBe(full.slice(0, 7));
    expect(svg.getAttribute('aria-label')).toContain('mRNA so far: ' + full.slice(0, 7));
  });
  it('a hostile saved RNA string cannot change the drawn RNA', () => {
    const html = render({ tab: 'transcribe', dnaSequence: SEQ, txAttempt: { sequence: SEQ, step: 4, rna: 'GGGG' }, animStep: 4, mRNA: 'GGGG' });
    const svg = figSvgs(html, 'transcription')[0];
    expect(bases(svg, true).join('')).toBe('AUGC');
  });
});

describe('ribosome figure (Translate)', () => {
  function chainOf(html) { return [...figSvgs(html, 'ribosome')[0].querySelectorAll('[data-viz-aa]')].map((g) => g.getAttribute('data-viz-aa')); }
  it('the finished chain equals the tool translation and stops at the stop codon', () => {
    const want = E.translateMRNA(E.transcribeCoding(SEQ)).map((p) => p.aa);
    const html = render({ tab: 'translate', dnaSequence: SEQ, transStep: 999 });
    expect(chainOf(html)).toEqual(want);
    expect(html).toContain('data-dna-ribo-status="stop"');
    expect(html).toContain('Protein: ' + want.join('-'));
  });
  it('every preset (last five beads shown) matches translateMRNA', () => {
    const presets = ['ATGTTCGTCAACCAACACCTGTGCGGCTCACAC', 'ATGCGTACCTGAAACTGA', 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCC', 'ATGAGTAAAGGAGAAGAACTTTTCACTGA'];
    for (const s of presets) {
      const want = E.translateMRNA(E.transcribeCoding(s)).map((p) => p.aa);
      expect(chainOf(render({ tab: 'translate', dnaSequence: s, transStep: 999 }))).toEqual(want.slice(-5));
    }
  });
  it('shows nothing read before the first step', () => {
    const html = render({ tab: 'translate', dnaSequence: SEQ, transStep: 0 });
    expect(chainOf(html)).toEqual([]);
    expect(html).toContain('data-viz-codon-state="reading"');
    expect(html).toContain('sits on the start codon AUG');
  });
  it('a point substitution changes the drawn protein exactly as the tool translation does (HbS)', () => {
    const normal = 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCC', sickle = 'ATGGTGCATCTGACTCCTGTGGAGAAGTCTGCC';
    const a = E.translateMRNA(E.transcribeCoding(normal)).map((p) => p.aa), b = E.translateMRNA(E.transcribeCoding(sickle)).map((p) => p.aa);
    expect(a[6]).toBe('Glu'); expect(b[6]).toBe('Val');
    const steps = 7; // read through codon 7
    const drawnA = V.ribosome(a.map((aa, i) => ({ codon: E.transcribeCoding(normal).slice(i * 3, i * 3 + 3) })), steps).chain;
    const drawnB = V.ribosome(b.map((aa, i) => ({ codon: E.transcribeCoding(sickle).slice(i * 3, i * 3 + 3) })), steps).chain;
    expect(drawnA).toEqual(a.slice(0, 7)); expect(drawnB).toEqual(b.slice(0, 7));
    expect(drawnA.filter((x, i) => x !== drawnB[i])).toEqual(['Glu']);
  });
  it('an insertion shifts the frame and the drawn chain follows the shifted translation', () => {
    const ins = 'ATGACGTACCTGAAACTGA'; // one base inserted after ATG
    const want = E.translateMRNA(E.transcribeCoding(ins)).map((p) => p.aa);
    expect(chainOf(render({ tab: 'translate', dnaSequence: ins, transStep: 999 }))).toEqual(want.slice(-5));
    expect(want).not.toEqual(E.translateMRNA(E.transcribeCoding(SEQ)).map((p) => p.aa));
  });
});

describe('predict before reveal', () => {
  it('covers the degeneracy matrix and counts for the open forecast codon until it is committed', () => {
    const open = render({ tab: 'mutate' });
    expect(open).toContain('data-dna-deg-covered="true"');
    expect(open).not.toContain('Single-Base Point Mutation Matrix');
    expect(open).not.toContain('3/9 (33.3%)');
    expect(open).not.toMatch(/9 substitutions silent/);
    const done = render({ tab: 'mutate', degForecasts: { wobble_myth: { pick: 'third_wobble', revealed: true } } });
    expect(done).not.toContain('data-dna-deg-covered');
    expect(done).toContain('Single-Base Point Mutation Matrix: CUU');
    const other = render({ tab: 'mutate', degCodon: 'GGU' });
    expect(other).toContain('Single-Base Point Mutation Matrix: GGU');
  });
});

describe('hostile saved state', () => {
  it('invalid bases, huge sequences and junk steps render without throwing and stay capped', () => {
    const huge = 'ATGC'.repeat(500);
    for (const tab of ['build', 'replicate', 'transcribe', 'translate']) {
      for (const st of [
        { dnaSequence: 'ATG<x>QZ', replSequence: 'ATG<x>QZ', replStep: 'abc', transStep: -5, speed: 1e-9 },
        { dnaSequence: huge, replSequence: huge, replStep: 1e12, transStep: 'x', txAttempt: { sequence: huge, step: 1e9, rna: 7 } },
        { dnaSequence: 42, builtProtein: 'nope', transStep: { a: 1 }, replStep: NaN },
      ]) {
        expect(() => render(Object.assign({ tab }, st))).not.toThrow();
      }
    }
    const m = V.pairs(huge);
    expect(m.n).toBe(V.MAX); expect(m.truncated).toBe(true); expect(m.total).toBe(huge.length);
    expect(V.pairs('AT<x>').top).toBe('ATNNN');
    expect(V.pairs(null).n).toBe(0);
    expect(V.replication(SEQ, 'abc').step).toBe(0);
    expect(V.replication(SEQ, 1e12).step).toBe(SEQ.length);
    expect(V.replication('ATNG', 4).copiesMatch).toBe(false);
    expect(V.ribosome('junk', 3).n).toBe(0);
    expect(V.ribosome([{ codon: 'AUG' }, { codon: 'UAA' }, { codon: 'GGG' }], 99).step).toBe(1);
    const html = render({ tab: 'build', dnaSequence: huge });
    expect(html).toContain('Showing the first 60 of 2000 bases.');
    const bad = render({ tab: 'build', dnaSequence: 'ATGQ' });
    expect(bases(figSvgs(bad, 'pairing')[0]).join('')).toContain('N');
  });
});

describe('motion, theme and rewards', () => {
  it('reduced motion turns the arrival animation off and the figures are complete without it', () => {
    const html = render({ tab: 'replicate', dnaSequence: SEQ, replSequence: SEQ, replStep: 3 });
    expect(html).toContain('@media (prefers-reduced-motion: reduce){[data-dna-fig] .dna-viz-pop{animation:none}}');
    expect(bases(figSvgs(html, 'replication')[0], true).length).toBe(6);
  });
  it('contrast and dark themes draw their own ground', () => {
    expect(V.theme({ isContrast: true }).bg).toBe('#000000');
    expect(V.theme({ isDark: true }).bg).toBe('#0f172a');
    expect(V.theme({}).bg).toBe('#ffffff');
    const html = render({ tab: 'translate', dnaSequence: SEQ }, { isContrast: true });
    expect(figSvgs(html, 'ribosome')[0].querySelector('rect').getAttribute('fill')).toBe('#000000');
  });
  it('rendering the figures awards nothing', () => {
    const xp = vi.fn();
    for (const tab of ['build', 'replicate', 'transcribe', 'translate', 'mutate']) render({ tab, dnaSequence: SEQ, replSequence: SEQ, replStep: SEQ.length, transStep: 999 }, { awardXP: xp });
    expect(xp).not.toHaveBeenCalled();
  });
});

describe('Read one codon (live mount)', () => {
  let host, root, latest, xp, announce, mmDesc, actDesc, listeners;
  const h = React.createElement, act = React.act;
  function Host({ seed }) {
    const [store, update] = React.useState(seed); latest = store;
    const setToolData = React.useCallback((arg) => update((prev) => (typeof arg === 'function' ? arg(prev) : arg)), []);
    return cfg.render(makeCtx({ toolData: store, setToolData, awardXP: xp, announceToSR: announce }));
  }
  beforeEach(() => {
    actDesc = Object.getOwnPropertyDescriptor(globalThis, 'IS_REACT_ACT_ENVIRONMENT'); globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    mmDesc = Object.getOwnPropertyDescriptor(window, 'matchMedia'); listeners = [];
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: (q) => ({ matches: false, media: q,
      addEventListener(t, f) { listeners.push(f); }, removeEventListener(t, f) { listeners = listeners.filter((x) => x !== f); }, addListener() {}, removeListener() {}, dispatchEvent() { return true; } }) });
    vi.useFakeTimers(); vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    xp = vi.fn(); announce = vi.fn(); host = document.createElement('div'); document.body.append(host); root = ReactDOMClient.createRoot(host);
  });
  afterEach(async () => {
    await act(async () => { root.unmount(); }); host.remove(); vi.useRealTimers(); vi.restoreAllMocks();
    if (mmDesc) Object.defineProperty(window, 'matchMedia', mmDesc); else delete window.matchMedia;
    if (actDesc) Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', actDesc); else delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  });
  it('steps codon by codon to the stop codon, ends the chain once and awards completion once', async () => {
    await act(async () => { root.render(h(Host, { seed: { dnaLab: { tab: 'translate', dnaSequence: SEQ } } })); });
    const step = () => host.querySelector('#dna-trans-step');
    expect(step()).toBeTruthy();
    const want = E.translateMRNA(E.transcribeCoding(SEQ)).map((p) => p.aa);
    for (let i = 0; i < want.length; i++) {
      expect(step().disabled).toBe(false);
      await act(async () => { step().click(); });
      const drawn = [...host.querySelector('[data-dna-fig="ribosome"] svg').querySelectorAll('[data-viz-aa]')].map((g) => g.getAttribute('data-viz-aa'));
      expect(drawn).toEqual(want.slice(0, i + 1));
    }
    await act(async () => { vi.advanceTimersByTime(50); });
    expect(latest.dnaLab.transPlaying).toBe(false);
    expect(latest.dnaLab.protein.map((p) => p.aa)).toEqual(want);
    expect(step().disabled).toBe(true);
    expect(host.querySelector('[data-dna-ribo-status]').getAttribute('data-dna-ribo-status')).toBe('stop');
    expect(xp.mock.calls.filter((c) => c[2] === 'Completed translation').length).toBe(1);
    await act(async () => { step().click(); });
    expect(xp.mock.calls.filter((c) => c[2] === 'Completed translation').length).toBe(1);
  });
  it('has no axe violations and only typed buttons on the five figure tabs', async () => {
    const axe = (await import('axe-core')).default;
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const tab of ['build', 'replicate', 'transcribe', 'translate', 'mutate']) {
      await act(async () => { root.render(h(Host, { key: tab, seed: { dnaLab: { tab, dnaSequence: SEQ, replSequence: SEQ, replStep: 5, transStep: 1, dnaGradeOverride: '9-12' } } })); });
      expect(host.querySelector('[data-dna-fig]') || tab === 'mutate').toBeTruthy();
      expect([...host.querySelectorAll('button')].filter((b) => b.getAttribute('type') !== 'button').map((b) => b.outerHTML.slice(0, 100))).toEqual([]);
      vi.useRealTimers();
      const res = await axe.run(host, { iframes: false, rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
      vi.useFakeTimers();
      expect(res.violations.map((v) => tab + ': ' + v.id + ' ' + v.nodes.slice(0, 2).map((n) => n.html.slice(0, 90)).join(' | '))).toEqual([]);
    }
    expect(errSpy).not.toHaveBeenCalled();
  // 2026-12-14: five live mounts plus five axe-core runs in jsdom need about 16 s on a busy machine and pass when
  // given it; the default 5 s limit cut the test off (CI at 6442 ms, the same with the 2026-11-30 tool). Not a hang.
  }, 60000);
  it('subscribes to the reduced-motion setting and unsubscribes on unmount', async () => {
    await act(async () => { root.render(h(Host, { seed: { dnaLab: { tab: 'replicate', dnaSequence: SEQ } } })); });
    expect(listeners.length).toBeGreaterThan(0);
    await act(async () => { listeners.slice().forEach((f) => f({ matches: true })); });
    await act(async () => { root.unmount(); });
    expect(listeners.length).toBe(0);
    root = ReactDOMClient.createRoot(host);
  });
});
