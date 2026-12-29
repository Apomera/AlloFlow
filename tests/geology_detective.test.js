// Underground detective of stem_tool_geologyexplorer.js: every case must be solvable from boreholes
// alone, and the picture must not give the answer away before it is solved.
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; P.setScene('formations'); P.setGrid('standard'); });
afterEach(() => { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; });

const solid = (kase, site) => P.detectiveColumn(kase, P.detectiveSiteX(site)).filter((r) => r[0] !== 'void');
const top = (runs, k) => { const r = runs.find((x) => x[0] === k); return r ? r[1] : null; };

describe('cases', () => {
  it('uses all six structures once in every round, and the same case number is always the same case', () => {
    for (let round = 0; round < 5; round++) expect(new Set([1, 2, 3, 4, 5, 6].map((i) => P.detectiveCase(round * 6 + i).id)).size).toBe(6);
    expect(P.detectiveCase(9)).toEqual(P.detectiveCase(9));
  });

  it('leaves the evidence for its own structure in the boreholes, for 36 cases', () => {
    for (let n = 1; n <= 36; n++) {
      const kase = P.detectiveCase(n), logs = Array.from({ length: 13 }, (_, i) => solid(kase, i)), has = (k) => logs.some((l) => l.some((r) => r[0] === k)), where = `case ${n} ${kase.id}`;
      const twice = logs.some((l) => P.boreholeReading(l).repeated.length > 0);
      expect(has('dolerite') && has('bakedRock'), where).toBe(kase.id === 'intrusions');
      expect(has('rockSalt'), where).toBe(kase.id === 'saltDome');
      expect(twice && has('faultRock'), where).toBe(kase.id === 'thrust');
      if (kase.id === 'rift') { const d = logs.map((l) => top(l, 'crystalline')).filter((v) => v != null); expect(has('faultRock'), where).toBe(true); expect(Math.max(...d) - Math.min(...d), where).toBeGreaterThan(1); }
      if (kase.id === 'folds') { const d = logs.map((l) => top(l, 'crystalline') == null ? 12 : top(l, 'crystalline')); expect(has('faultRock'), where).toBe(false); expect(Math.max(...d) - Math.min(...d), where).toBeGreaterThan(1); }
      if (kase.id === 'unconformity') expect(logs.every((l) => l.some((r) => r[0] === 'conglomerate')), where).toBe(true);
    }
  });

  it('gives three stars for few boreholes and no wrong guess, never fewer than one', () => {
    expect([P.detectiveStars(3, 0), P.detectiveStars(5, 0), P.detectiveStars(3, 1), P.detectiveStars(6, 4)]).toEqual([3, 2, 2, 1]);
  });
});

describe('playing a case', () => {
  it('needs a borehole first, explains a wrong guess, then opens the whole section and saves the win', () => {
    data = { geologyExplorer: { scene: 'formations' } };
    const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb) => fb, addToast() {}, setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
    box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
    const $ = (sel) => box.querySelector(sel), click = (sel) => act(() => $(sel).dispatchEvent(new window.MouseEvent('click', { bubbles: true })));
    const id = P.detectiveCase(1).id, wrong = ['folds', 'rift'].find((x) => x !== id);
    expect($(`[data-geology-detective-answer="${id}"]`).disabled).toBe(true);
    expect($('[data-geology-detective-picture]').getAttribute('aria-label')).not.toContain(P.FORMATIONS[id].label);
    [2, 6, 10].forEach((s) => click(`[data-geology-detective-site="${s}"]`));
    click(`[data-geology-detective-answer="${wrong}"]`);
    expect($('[data-geology-detective]').textContent).toContain('Not this one'); expect($(`[data-geology-detective-answer="${wrong}"]`).disabled).toBe(true);
    click(`[data-geology-detective-answer="${id}"]`);
    expect($('[data-geology-detective-picture]').getAttribute('data-geology-detective-picture')).toBe('solved');
    expect(data.geologyExplorer.detective).toMatchObject({ n: 2, solved: 1 });
    expect($('[data-geology-detective-result]').textContent).toContain('2 of 3');
    click('[data-geology-detective-next]'); expect($('[data-geology-detective-picture]').getAttribute('data-geology-detective-picture')).toBe('hidden');
  });
});
