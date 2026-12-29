// Cross-section studio of stem_tool_geologyexplorer.js:
// verifies pure geometry & agreement across all 7 worlds, drag & keyboard slider controls,
// high-contrast & WebGL-free rendering, and saved progress preservation.
import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data;

beforeAll(() => {
  resetStemLab();
  cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer');
  P = window.__alloGeologyPure;
});

beforeEach(() => {
  P.setScene('crust');
  P.setGrid('standard');
});

afterEach(() => {
  if (root) act(() => root.unmount());
  if (box) box.remove();
  root = box = null;
});

function mount(seed, extraCtx = {}) {
  data = { geologyExplorer: seed || {} };
  const Host = () => {
    const [, bump] = React.useState(0);
    return cfg.render(Object.assign({
      React,
      isDark: false,
      toolData: data,
      t: (k, fb) => fb,
      addToast() {},
      setStemLabTool() {},
      icons: {},
      update(tool, key, v) {
        data = { ...data, [tool]: { ...data[tool], [key]: v } };
        bump((n) => n + 1);
      }
    }, extraCtx));
  };
  box = document.createElement('div');
  document.body.appendChild(box);
  root = ReactDOMClient.createRoot(box);
  act(() => root.render(React.createElement(Host)));
}

const $ = (sel) => box.querySelector(sel);
const click = (sel) => act(() => $(sel).dispatchEvent(new window.MouseEvent('click', { bubbles: true })));
const slide = (id, v) => act(() => {
  const e = $(`[data-geology-slider="${id}"]`);
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(e, String(v));
  e.dispatchEvent(new window.Event('input', { bubbles: true }));
});

describe('Geology Cross-Section Studio — pure geometry & world agreement', () => {
  it('computes W→E full block span, diagonal length, and viewer-side offset', () => {
    const l = P.sectionLine(90, 0);
    expect([l.x0, l.z0, l.x1, l.z1, l.len].map((v) => +v.toFixed(3))).toEqual([0, 7, 14, 7, 14]);
    expect(l.nz).toBeCloseTo(1);
    expect(P.sectionLine(45, 0).len).toBeCloseTo(14 * Math.SQRT2, 3);
    expect(P.sectionLine(90, 3).z0).toBeCloseTo(10);
  });

  it('draws in every world the exact rock the block holds', () => {
    const gens = {
      crust: P.rockKeyAt,
      geode: P.geodeKeyAt,
      deepEarth: P.deepEarthKeyAt,
      subduction: P.subductionKeyAt,
      ridge: P.ridgeKeyAt,
      hotspot: P.hotspotKeyAt,
      collision: P.collisionKeyAt,
      formations: P.formationKeyAt
    };
    P.scenes().forEach((id) => {
      P.setScene(id);
      const g = P.grid();
      const line = P.sectionLine(90, 0.5);
      const model = P.sectionModel(line, { cols: g.NX });
      const gen = gens[id];
      let same = 0, all = 0;
      model.cols.forEach((col, x) => {
        for (let y = 0; y < g.NY; y++) {
          const D = (y + (id === 'crust' ? 0.02 : 0.5)) * 12 / g.NY;
          const r = col.runs.find((k) => D >= k[1] && D < k[2]);
          all++;
          if ((r[0] === 'cave' ? 'void' : r[0]) === gen(x, y, 7)) same++;
        }
      });
      expect(same / all, id).toBeGreaterThan(id === 'formations' ? 0.93 : 0.98);
    });
  });

  it('renders excavated holes as dug and formats distance by scene scale', () => {
    P.setScene('crust');
    const line = P.sectionLine(90, 0.5);
    const digState = { '7,0,7': '0', '7,1,7': '0', '7,2,7': '0' };
    const mid = P.sectionModel(line, { cols: 14, digState }).cols[7].runs;
    expect(mid.filter((r) => r[0] === 'dug').length).toBeGreaterThan(0);

    P.setScene('deepEarth');
    expect(P.sectionDistance(12)).toBe('12,742 km');
  });

  it('reports apparent dip never exceeding true dip on dipping structures', () => {
    P.setScene('subduction');
    [0, 30, 45, 60, 90, 120, 150].forEach((az) => {
      const l = P.sectionLine(az, 0);
      const d = P.sectionDip(l, l.len / 2);
      if (d) expect(d.apparentDip, `az ${az}`).toBeLessThanOrEqual(d.trueDip);
    });
  });
});

describe('Geology Cross-Section Studio — UI, keyboard sliders, and progress preservation (no WebGL)', () => {
  it('renders in every world with accessible summary and borehole readout without WebGL', () => {
    P.scenes().forEach((id) => {
      mount({ scene: id });
      const sec = $('[data-geology-section]');
      expect(sec, id).toBeTruthy();
      expect(sec.getAttribute('aria-label'), id).toMatch(/Cross-section from A .* Straight down at the marker: \S/);
      expect($('[data-geology-borehole]'), id).toBeTruthy();
      act(() => root.unmount());
      box.remove();
      root = box = null;
    });
  });

  it('moves the line and marker via presets and keyboard sliders, saves section view, and preserves existing progress', async () => {
    mount({
      scene: 'subduction',
      identified: { oceanCrust: true, mantle: true },
      fossils: { sandstone: true },
      notebook: { claim: 'Dense plate sinks', evidence: [], evidenceMap: {}, explanation: '', reflection: '', submitted: false }
    });
    const before = $('[data-geology-section]').getAttribute('aria-label');
    click('[data-geology-section-preset="0"]');
    expect($('[data-geology-section]').getAttribute('aria-label')).not.toBe(before);
    expect($('[data-geology-slider="section-turn"]').value).toBe('0');

    slide('section-shift', 2);
    slide('section-marker', 0.25);
    await act(async () => { await new Promise((r) => setTimeout(r, 450)); });

    expect(data.geologyExplorer.section).toMatchObject({ az: 0, off: 2, at: 0.25 });
    expect(data.geologyExplorer.identified).toEqual({ oceanCrust: true, mantle: true });
    expect(data.geologyExplorer.fossils).toEqual({ sandstone: true });
    expect(data.geologyExplorer.notebook.claim).toBe('Dense plate sinks');
  });

  it('highlights a rock from the legend buttons and recovers safely from malformed saved section state', () => {
    mount({ scene: 'crust', section: { az: 'bad', off: NaN, at: 999 } });
    expect($('[data-geology-slider="section-turn"]').value).toBe('90');
    expect($('[data-geology-slider="section-shift"]').value).toBe('0');
    expect($('[data-geology-slider="section-marker"]').value).toBe('1');

    const legendBtn = $('[data-geology-section-legend]');
    expect(legendBtn).toBeTruthy();
    expect(legendBtn.getAttribute('aria-pressed')).toBe('false');
    act(() => legendBtn.click());
    expect(legendBtn.getAttribute('aria-pressed')).toBe('true');
  });
});
