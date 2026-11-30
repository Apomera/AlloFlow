// @vitest-environment jsdom
import fs from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// Cell Atlas Lab pictures (2026-11-29): the cluster map, the marker dot plot, the compare
// chart, the mystery fingerprint, the cross-tissue profiles and the study-design schematic.
// Every drawn value is checked against the tool's own data (CELL_TYPES evidence or the
// bundled Muraro snapshot), worked out here, not copied from the picture code.
// Fail-first: CELLATLAS_VISUALS_SRC=<path to the pre-pass file> runs this file against the old tool.
const sourcePath = process.env.CELLATLAS_VISUALS_SRC || 'stem_lab/stem_tool_cellatlas.js';
const DATA_FILE = 'stem_lab/stem_data_cellatlas_muraro.js';

let P;
let SNAP;
beforeEach(() => {
  resetStemLab();
  delete window.__alloCellAtlasPure;
  delete window.__alloCellAtlasRealSnapshots;
  new Function(fs.readFileSync(DATA_FILE, 'utf8'))();
  loadTool(sourcePath, 'cellAtlasLab');
  P = window.__alloCellAtlasPure || {};
  SNAP = window.__alloCellAtlasRealSnapshots.muraroPancreas;
});
const render = (state = {}, overrides) => renderTool('cellAtlasLab', { cellAtlasLab: state }, overrides);
const dom = (html) => new DOMParser().parseFromString(html, 'text/html');
const tissue = (id) => P.TISSUES.find((t) => t.id === id);
const sqrtR = (v) => (v <= 0 ? 0 : Math.round(Math.max(1.6, 12 * Math.sqrt(Math.min(100, v) / 100)) * 100) / 100);
const binOf = (v) => (v >= 75 ? 3 : v >= 50 ? 2 : v >= 25 ? 1 : 0);

describe('cluster map model', () => {
  it('teaching mode: every cluster value is the curated evidence for the chosen gene, 14 drawn dots, all filled', () => {
    for (const t of P.TISSUES) {
      for (const gene of t.genes) {
        const m = P.visMapModel(t.id, 'teaching', SNAP, gene.id, 'relativeMeanPct');
        expect(m.mode).toBe('teaching');
        m.clusters.forEach((c, i) => {
          const cell = t.cells[i];
          expect(c.cellId).toBe(cell.id);
          expect(c.value).toBe(cell.evidence[gene.id]);
          expect(c.dotCount).toBe(14);
          expect(c.points).toHaveLength(14);
          expect(c.on.filter(Boolean)).toHaveLength(14);
          expect(c.ring).toBe(c.value >= 50 ? 'solid' : c.value >= 25 ? 'dashed' : 'none');
          expect(c.bin).toBe(binOf(c.value));
          for (const [x, y] of c.points) {
            expect(x).toBeGreaterThan(20); expect(x).toBeLessThan(670);
            expect(y).toBeGreaterThan(20); expect(y).toBeLessThan(420);
          }
        });
      }
    }
  });

  it('is deterministic (same points on every render)', () => {
    const a = P.visMapModel('brain', 'teaching', SNAP, 'GFAP');
    const b = P.visMapModel('brain', 'teaching', SNAP, 'GFAP');
    expect(a).toEqual(b);
  });

  it('real mode: dots per cluster come from the real cell counts (about 20 cells per dot), values from the snapshot', () => {
    const m = P.visMapModel('pancreas', 'real', SNAP, 'INS', 'relativeMeanPct');
    expect(m.mode).toBe('real');
    expect(m.cellsPerDot).toBe(20);
    for (const c of m.clusters) {
      const agg = SNAP.cellTypes[c.cellId];
      if (!agg.available) {
        expect(c.value).toBeNull();
        expect(c.dotCount).toBe(0);
        expect(c.points).toHaveLength(0);
        continue;
      }
      expect(c.cellCount).toBe(agg.cellCount);
      expect(c.dotCount).toBe(Math.max(1, Math.round(agg.cellCount / 20)));
      expect(c.value).toBe(agg.genes.INS.relativeMeanPct);
    }
    // hand check: 812 alpha cells -> 41 dots; 21 endothelial cells -> 1 dot; immune is not in the snapshot
    expect(m.clusters.find((c) => c.cellId === 'alpha').dotCount).toBe(41);
    expect(m.clusters.find((c) => c.cellId === 'endothelial').dotCount).toBe(1);
    expect(m.clusters.find((c) => c.cellId === 'immune').value).toBeNull();
  });

  it('real detection mode: the filled share of dots equals the detected share (rounded)', () => {
    const m = P.visMapModel('pancreas', 'real', SNAP, 'INS', 'detectionPct');
    const alpha = m.clusters.find((c) => c.cellId === 'alpha');
    expect(alpha.value).toBe(52);                 // snapshot: INS detected in 52% of alpha cells
    expect(alpha.on.filter(Boolean)).toHaveLength(21); // round(41 * 0.52) = 21
    for (const c of m.clusters) expect(c.on.filter(Boolean)).toHaveLength(c.value === null ? 0 : Math.round(c.dotCount * c.value / 100));
  });

  it('the real snapshot exists only for pancreas: lung and brain stay curated', () => {
    expect(P.visMapModel('lung', 'real', SNAP, 'SFTPC', 'detectionPct').mode).toBe('teaching');
    expect(P.visDotPlotModel('brain', 'real', SNAP).mode).toBe('teaching');
    expect(P.visMapModel('pancreas', 'real', null, 'INS').mode).toBe('teaching');
  });
});

describe('dot plot model', () => {
  it('curated: size and shade are both the teaching score', () => {
    const m = P.visDotPlotModel('pancreas', 'teaching', SNAP);
    const beta = m.rows.find((r) => r.cellId === 'beta');
    const ins = beta.dots.find((d) => d.geneId === 'INS');
    expect(ins.sizeValue).toBe(100);
    expect(ins.r).toBe(12);
    const gcg = beta.dots.find((d) => d.geneId === 'GCG');
    expect(gcg.sizeValue).toBe(8);
    expect(gcg.r).toBe(sqrtR(8));
    expect(gcg.bin).toBe(0);
  });

  it('real: size = detection %, shade = relative mean %, the immune row is marked unavailable', () => {
    const m = P.visDotPlotModel('pancreas', 'real', SNAP);
    expect(m.mode).toBe('real');
    for (const row of m.rows) {
      const agg = SNAP.cellTypes[row.cellId];
      expect(row.available).toBe(!!agg.available);
      for (const dot of row.dots) {
        if (!agg.available) { expect(dot.sizeValue).toBeNull(); continue; }
        expect(dot.sizeValue).toBe(agg.genes[dot.geneId].detectionPct);
        expect(dot.shadeValue).toBe(agg.genes[dot.geneId].relativeMeanPct);
        expect(dot.r).toBe(sqrtR(dot.sizeValue));
        expect(dot.bin).toBe(binOf(dot.shadeValue));
      }
    }
    // the "detected is not defining" pattern: GCG is detected in every beta cell, but its level is low
    const betaGcg = m.rows.find((r) => r.cellId === 'beta').dots.find((d) => d.geneId === 'GCG');
    expect(betaGcg.sizeValue).toBe(100);
    expect(betaGcg.bin).toBe(0);
  });
});

describe('compare and mystery models', () => {
  it('compare: values and the biggest difference come from the data; a missing cell is null, not zero', () => {
    const teach = P.visCompareModel('pancreas', 'teaching', SNAP, 'relativeMeanPct', 'beta', 'ductal');
    expect(teach.rows.find((r) => r.geneId === 'KRT19')).toMatchObject({ a: 2, b: 100, diff: 98 });
    const real = P.visCompareModel('pancreas', 'real', SNAP, 'detectionPct', 'beta', 'ductal');
    expect(real.biggestGeneId).toBe('KRT19');      // |7.8 - 89.4| = 81.6 beats INS |97.5 - 43.9| = 53.6
    const missing = P.visCompareModel('pancreas', 'real', SNAP, 'relativeMeanPct', 'beta', 'immune');
    expect(missing.bAvailable).toBe(false);
    expect(missing.rows.every((r) => r.b === null && r.diff === null)).toBe(true);
  });

  it('mystery: nothing answer-derived exists before a valid answer; afterwards the best match is the challenge answer', () => {
    for (const t of P.TISSUES) {
      for (const ch of t.challenges) {
        for (const bad of ['', undefined, 'zzz', '__proto__', 'constructor']) {
          const m = P.visMysteryModel(t.id, ch, bad);
          expect(m.committed).toBe(false);
          expect(m.ranking).toBeNull();
          expect(m.bestId).toBeNull();
          expect(m.references.map((r) => r.cellId)).toEqual(t.cells.map((c) => c.id)); // fixed order, not ranked
        }
        const wrong = t.cells.find((c) => c.id !== ch.answer).id;
        const after = P.visMysteryModel(t.id, ch, wrong);
        expect(after.committed).toBe(true);
        expect(after.bestId).toBe(ch.answer);
        expect(after.profile.map((p) => p.value)).toEqual(t.genes.map((g) => ch.profile[g.id]));
      }
    }
  });
});

describe('cross-tissue and design models', () => {
  it('cross: each panel shows the member cell profile on the 0-100 scale with its marker flagged', () => {
    for (const lens of P.CROSS_TISSUE_LENSES) {
      const m = P.visCrossModel(lens.id);
      m.panels.forEach((panel, i) => {
        const member = lens.members[i];
        const t = tissue(member.tissueId);
        const cell = t.cells.find((c) => c.id === member.cellId);
        expect(panel.bars.map((b) => b.value)).toEqual(t.genes.map((g) => cell.evidence[g.id]));
        expect(panel.bars.filter((b) => b.isMarker).map((b) => b.geneId)).toEqual([cell.marker]);
      });
      expect(m.sharedGenes).toEqual([{ geneId: 'PTPRC', tissues: ['Pancreas', 'Lung'] }]);
    }
    expect(P.visCrossModel('zzz').lensId).toBe('vascular');
  });

  it('design: every donor lands in exactly one batch; confounded plans never mix groups; no empty batch', () => {
    for (const donors of ['3', '10', '30']) {
      for (const batchPlan of ['confounded', 'balanced', 'replicated']) {
        const m = P.visDesignModel({ donors, batchPlan });
        expect(m.groupA + m.groupB).toBe(Number(donors));
        expect(m.batches.reduce((s, b) => s + b.a, 0)).toBe(m.groupA);
        expect(m.batches.reduce((s, b) => s + b.b, 0)).toBe(m.groupB);
        expect(m.batches.every((b) => b.a + b.b > 0)).toBe(true);
        if (batchPlan === 'confounded') expect(m.batches.some((b) => b.mixed)).toBe(false);
        if (batchPlan !== 'confounded' && donors !== '3') expect(m.allMixed).toBe(true);
      }
    }
    expect(P.visDesignModel({ donors: '30', batchPlan: 'replicated' }).batches.map((b) => [b.a, b.b])).toEqual([[5, 5], [5, 5], [5, 5]]);
    // hostile saved values fall back to the first option, like the selects do
    expect(P.visDesignModel({ donors: '1e9', regions: {}, batchPlan: '<b>' })).toMatchObject({ donors: 3, regions: 1, batchPlan: 'confounded' });
  });
});

describe('rendered pictures', () => {
  it('map: each cluster draws the model value and dot count, and says it is the curated model', () => {
    const html = render({ view: 'map', tissue: 'pancreas', selectedCell: 'beta', selectedGene: 'SST' });
    const doc = dom(html);
    const fig = doc.querySelector('[data-cal-fig="map"]');
    expect(fig.getAttribute('data-mode')).toBe('teaching');
    expect(fig.textContent).toContain('Curated teaching model');
    for (const cell of tissue('pancreas').cells) {
      const g = fig.querySelector(`[data-cluster="${cell.id}"]`);
      expect(g.getAttribute('data-value')).toBe(String(cell.evidence.SST));
      expect(g.querySelectorAll('circle[data-on]')).toHaveLength(14);
      expect(g.getAttribute('role')).toBe('button');
    }
    expect(doc.querySelector('[data-cal-key="map"]').textContent).toContain('Delta cell: 100');
  });

  it('map in real mode: real badge, real counts, immune marked as not in the snapshot', () => {
    const html = render({ view: 'map', tissue: 'pancreas', evidenceMode: 'real', realMetric: 'detectionPct', selectedGene: 'INS' });
    const doc = dom(html);
    const fig = doc.querySelector('[data-cal-fig="map"]');
    expect(fig.getAttribute('data-mode')).toBe('real');
    expect(fig.textContent).toContain('Real data');
    const alpha = fig.querySelector('[data-cluster="alpha"]');
    expect(alpha.querySelectorAll('circle[data-on="1"]')).toHaveLength(21);
    expect(alpha.querySelectorAll('circle[data-on]')).toHaveLength(41);
    expect(fig.querySelector('[data-cluster="immune"]').querySelectorAll('circle[data-on]')).toHaveLength(0);
    expect(doc.querySelector('[data-cal-key="map"]').textContent).toContain('Immune cell: not in this snapshot');
  });

  it('dot plot: dot radii equal the model, both modes carry their label, and a table holds the numbers', () => {
    for (const mode of ['teaching', 'real']) {
      const html = render({ view: 'map', tissue: 'pancreas', evidenceMode: mode });
      const fig = dom(html).querySelector('[data-cal-fig="dotplot"]');
      expect(fig.getAttribute('data-mode')).toBe(mode);
      expect(fig.textContent).toContain(mode === 'real' ? 'Real data' : 'Curated teaching model');
      const svg = fig.querySelector('svg[role="img"]');
      expect(svg.getAttribute('aria-label').length).toBeGreaterThan(40);
      const betaDots = [...fig.querySelectorAll('[data-row="beta"] circle')].map((c) => Number(c.getAttribute('data-r')));
      const expected = tissue('pancreas').genes.map((g) => (mode === 'real' ? sqrtR(SNAP.cellTypes.beta.genes[g.id].detectionPct) : sqrtR(tissue('pancreas').cells[0].evidence[g.id]))).filter((r) => r > 0);
      expect(betaDots).toEqual(expected);
      expect(fig.querySelector('table')).not.toBeNull();
    }
  });

  it('compare: bar lengths equal value/100 of the track, labeled, and n/a (not 0) for a cell missing from the snapshot', () => {
    const html = render({ view: 'compare', tissue: 'pancreas', compareA: 'beta', compareB: 'ductal' });
    const fig = dom(html).querySelector('[data-cal-fig="compare"]');
    expect(fig.textContent).toContain('Curated teaching model');
    const beta = tissue('pancreas').cells.find((c) => c.id === 'beta');
    const ductal = tissue('pancreas').cells.find((c) => c.id === 'ductal');
    for (const gene of tissue('pancreas').genes) {
      const row = fig.querySelector(`[data-gene="${gene.id}"]`);
      expect(Number(row.getAttribute('data-wa'))).toBeCloseTo(beta.evidence[gene.id] / 100 * 102, 1);
      expect(Number(row.getAttribute('data-wb'))).toBeCloseTo(ductal.evidence[gene.id] / 100 * 102, 1);
    }
    const realHtml = render({ view: 'compare', tissue: 'pancreas', evidenceMode: 'real', compareA: 'beta', compareB: 'immune' });
    const doc = dom(realHtml);
    expect(doc.querySelector('[data-cal-fig="compare"]').textContent).toContain('Real data');
    expect([...doc.querySelectorAll('[data-cal-fig="compare"] [data-gene]')].every((g) => g.getAttribute('data-wb') === '0')).toBe(true);
    const tableRows = [...doc.querySelectorAll('.cal-table tbody tr')];
    expect(tableRows).toHaveLength(8);
    expect(tableRows.every((tr) => tr.children[2].textContent === 'n/a' && tr.children[3].textContent === 'Not in this snapshot')).toBe(true);
  });

  it('mystery before an answer: no highlight, no ranking, no shortcut to the answer', () => {
    for (const t of P.TISSUES) {
      t.challenges.forEach((ch, idx) => {
        const html = render({ view: 'mystery', tissue: t.id, challengeIndex: idx });
        const doc = dom(html);
        const fig = doc.querySelector('[data-cal-fig="mystery"]');
        expect(fig.getAttribute('data-committed')).toBe('false');
        expect(fig.textContent).toContain('Curated teaching model');
        expect(doc.querySelector('[data-mark="best"]')).toBeNull();
        expect(doc.querySelector('[data-mark="chosen"]')).toBeNull();
        expect(doc.querySelector('[data-cal-fig="mystery-similarity"]')).toBeNull();
        expect(fig.querySelector('svg').getAttribute('aria-label')).not.toContain('Closest reference');
        // the old "Compare evidence" button opened Compare with the matcher's top result (the answer) as cell A
        expect([...doc.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Compare evidence')).toBe(false);
        // the mystery row shows the evidence numbers
        expect([...doc.querySelectorAll('[data-row="mystery"] text')].map((n) => n.textContent).slice(-t.genes.length)).toEqual(t.genes.map((g) => String(ch.profile[g.id])));
      });
    }
  });

  it('mystery after an answer: the matcher result appears and Compare evidence comes back', () => {
    const html = render({ view: 'mystery', tissue: 'pancreas', challengeIndex: 0, mysteryAnswer: 'alpha' });
    const doc = dom(html);
    expect(doc.querySelector('[data-row="beta"]').getAttribute('data-mark')).toBe('best');
    expect(doc.querySelector('[data-row="alpha"]').getAttribute('data-mark')).toBe('chosen');
    const sims = [...doc.querySelectorAll('[data-sim]')].map((g) => [g.getAttribute('data-sim'), Number(g.getAttribute('data-pct'))]);
    const ranking = P.classifyExpression(tissue('pancreas').challenges[0].profile, 'pancreas').map((r) => [r.id, Math.round(r.score * 100)]);
    expect(sims).toEqual(ranking);
    expect([...doc.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Compare evidence')).toBe(true);
  });

  it('hostile saved mystery answers count as no answer (no feedback, no reveal)', () => {
    for (const bad of ['zzz', 'immune ', 42, { id: 'beta' }, ['beta']]) {
      const html = render({ view: 'mystery', tissue: 'lung', challengeIndex: 1, mysteryAnswer: bad });
      const doc = dom(html);
      expect(doc.querySelector('.cal-feedback')).toBeNull();
      expect(doc.querySelector('[data-mark="best"]')).toBeNull();
    }
  });

  it('across tissues: aligned bars equal the curated profile on one scale and are labeled curated', () => {
    const html = render({ view: 'cross', systemLens: 'support' });
    const fig = dom(html).querySelector('[data-cal-fig="cross"]');
    expect(fig.textContent).toContain('Curated teaching model');
    const lens = P.CROSS_TISSUE_LENSES.find((l) => l.id === 'support');
    for (const member of lens.members) {
      const panel = fig.querySelector(`[data-tissue="${member.tissueId}"]`);
      const t = tissue(member.tissueId);
      const cell = t.cells.find((c) => c.id === member.cellId);
      for (const gene of t.genes) {
        expect(Number(panel.querySelector(`[data-gene="${gene.id}"]`).getAttribute('data-w'))).toBeCloseTo(cell.evidence[gene.id] / 100 * 180, 1);
      }
      expect(panel.querySelector('svg').getAttribute('aria-label')).toContain(cell.marker + ' 100 (marker)');
    }
  });

  it('design: the schematic draws the chosen donors in the chosen batches and is labeled a schematic', () => {
    const html = render({ view: 'design', studyDesign: { donors: '30', batchPlan: 'confounded', regions: '20' } });
    const fig = dom(html).querySelector('[data-cal-fig="design"]');
    expect(fig.getAttribute('data-mode')).toBe('schematic');
    expect(fig.textContent).toContain('Schematic of your choices');
    const batches = [...fig.querySelectorAll('[data-batch]')].map((g) => [Number(g.getAttribute('data-a')), Number(g.getAttribute('data-b')), g.querySelectorAll('circle').length, g.querySelectorAll('rect').length - 1]);
    expect(batches).toEqual([[15, 0, 15, 0], [0, 15, 0, 15]]);
    expect(fig.textContent).toContain('Each batch holds only one group');
  });

  it('hostile saved state renders without throwing and without writing progress or XP', () => {
    const setToolData = vi.fn();
    const awardXP = vi.fn();
    const states = [
      { view: 'map', tissue: 'xyz', selectedGene: 'NOPE', selectedCell: '__proto__', evidenceMode: 'real', realMetric: {} },
      { view: 'map', tissue: 'lung', evidenceMode: 'real', selectedGene: 7 },
      { view: 'compare', compareA: 'nope', compareB: null, evidenceMode: 'real' },
      { view: 'mystery', challengeIndex: 1e9, mysteryAnswer: null },
      { view: 'cross', systemLens: ['x'] },
      { view: 'design', studyDesign: { donors: -1, regions: 'NaN', batchPlan: null, depth: 3 } },
      { view: 'source' },
    ];
    for (const state of states) {
      const html = render(state, { setToolData, awardXP });
      expect(html).toContain('cal-shell');
    }
    expect(setToolData).not.toHaveBeenCalled();
    expect(awardXP).not.toHaveBeenCalled();
  });

  it('keeps the tool hook-free and its new pictures out of the generated high-contrast block', () => {
    const src = fs.readFileSync(sourcePath, 'utf8');
    expect(src.match(/\b(?:React\.)?use(?:State|Effect|LayoutEffect|Memo|Callback|Ref|Id|Context)\b/g)).toBeNull();
    const hc = /st\.id = 'allo-cellatlas-hc-css';\s*st\.textContent = ("(?:[^"\\]|\\.)*");/.exec(src);
    expect(hc).not.toBeNull();
    expect(JSON.parse(hc[1])).not.toContain('cal-fig');
  });
});
