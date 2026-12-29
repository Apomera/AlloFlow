import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const source = readFileSync('stem_lab/stem_tool_dissection.js', 'utf8');
const between = (start, end) => {
  const a = source.indexOf(start), b = source.indexOf(end, a);
  if (a < 0 || b <= a) throw Error('Missing production block: ' + start);
  return source.slice(a, b);
};
const library = between('  // ── Deep anatomy painter ──', '  function dissectionSentenceExcerpt(value, limit) {');
const micro = new Function(library + '\nreturn { DISSECTION_MICRO, DISSECTION_MICRO_ART, dissectionMicroFlow, dissectionMicroFigure };')();
const catalogStart = source.indexOf('var SPECIMENS = {');
const catalog = new Function(source.slice(catalogStart, source.indexOf('\n          };', catalogStart) + 13) + '\nreturn SPECIMENS;')();
const views = Object.entries(micro.DISSECTION_MICRO).flatMap(([id, set]) => set.views.map(view => [id, set.layer, view]));

let root, host, patchState;
const settle = () => new Promise(resolve => setTimeout(resolve, 20));
const flush = async run => { await act(async () => run()); await act(async () => { await settle(); }); };
async function mount(patch = {}) {
  const config = loadTool('stem_lab/stem_tool_dissection.js', 'dissection'), token = {};
  const initial = { specimen: 'frog', _dissLoadedSpec: 'frog', activeLayer: 'organs', anatomicalView: 'ventral', reducedMotion: true, revealedLayers: { skin: true, muscle: true, organs: true } };
  function Lab() {
    const [data, setter] = React.useState({ dissection: { ...initial, ...patch } });
    patchState = value => setter(prev => ({ dissection: { ...prev.dissection, ...value } }));
    return config.render(makeCtx({ toolData: data, setToolData: setter, pluginInstanceToken: token }));
  }
  host = document.createElement('div'); document.body.appendChild(host); root = ReactDOMClient.createRoot(host);
  await flush(() => root.render(React.createElement(Lab)));
}
const $ = selector => host.querySelector(selector);
const click = selector => flush(() => $(selector).click());
beforeEach(() => { localStorage.clear(); resetStemLab(); vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null); });
afterEach(async () => { if (root) await act(async () => root.unmount()); host?.remove(); root = null; vi.restoreAllMocks(); localStorage.clear(); });

describe('microscope content', () => {
  it('gives every specimen a tissue drawing taken from a real structure or point', () => {
    expect(Object.keys(micro.DISSECTION_MICRO).sort()).toEqual(Object.keys(catalog).sort());
    expect(new Set(views.map(([, , view]) => view.id)).size).toBe(views.length); expect(Object.keys(micro.DISSECTION_MICRO_ART).sort()).toEqual(views.map(([, , view]) => view.id).sort());
    for (const [id, layer, view] of views) {
      expect(catalog[id].layers.map(item => item.id), view.id).toContain(layer);
      if (typeof view.place === 'string') expect(catalog[id].organs[layer].map(organ => organ.id), view.id).toContain(view.place); else expect(view.place.every(Number.isFinite), view.id).toBe(true);
      expect(view.size, view.id).toMatch(/mm|millimeter|hair/); expect(view.intro, view.id).toMatch(/[.]$/); expect(view.q, view.id).toMatch(/\?$/); expect(view.a.length, view.id).toBeGreaterThan(60);
      expect(view.parts.length, view.id).toBeGreaterThanOrEqual(4); expect(new Set(view.parts.map(part => part[0])).size, view.id).toBe(view.parts.length);
      for (const part of view.parts) expect(part[1], view.id + '/' + part[0]).toMatch(/[.]$/);
    }
    expect(micro.dissectionMicroFlow('missing')).toBeNull(); expect(micro.dissectionMicroFlow('constructor')).toBeNull();
  });

  it('keeps number badges inside the drawing and apart from one another', () => {
    for (const [, , view] of views) {
      view.parts.forEach(([name, , [x, y], [toX, toY]], index) => {
        expect(x > 15 && x < 465 && y > 15 && y < 285, view.id + '/' + name + ' badge').toBe(true); expect(toX > 0 && toX < 480 && toY > 0 && toY < 300, view.id + '/' + name + ' pointer').toBe(true);
        expect(Math.hypot(x - toX, y - toY), view.id + '/' + name + ' covers its own part').toBeGreaterThan(18);
        for (const other of view.parts.slice(index + 1)) expect(Math.hypot(x - other[2][0], y - other[2][1]), view.id + ': ' + name + ' and ' + other[0]).toBeGreaterThan(32);
      });
    }
  });

  it('draws finite, named and repeatable figures', () => {
    for (const [, , view] of views) {
      const count = { all: 0 }, numbers = [];
      const h = (tag, props, ...children) => { count.all++; for (const value of Object.values(props || {})) if (typeof value === 'number') numbers.push(value); return { tag, props, children }; };
      const figure = micro.dissectionMicroFigure(view, h), text = JSON.stringify(figure);
      expect(figure.props.role).toBe('img'); expect(figure.props['aria-label']).toContain(view.title); expect(numbers.every(Number.isFinite), view.id).toBe(true); expect(text, view.id).not.toMatch(/NaN|undefined|Infinity/);
      expect(count.all, view.id + ' element count').toBeLessThan(700); expect(JSON.stringify(micro.dissectionMicroFigure(view, h)), view.id).toBe(text);
    }
  });

  it('shows less oxygen in the blood than in the water at every point of the gill', () => {
    const labels = []; micro.dissectionMicroFigure(micro.DISSECTION_MICRO.perch.views[0], (tag, props, text) => { if (tag === 'text' && /%$/.test(text)) labels.push(parseInt(text, 10)); });
    const water = labels.slice(0, 5), blood = labels.slice(5); expect(water).toEqual([100, 80, 60, 40, 20]); expect(blood).toHaveLength(5); water.forEach((value, i) => expect(value).toBeGreaterThan(blood[i]));
  });
});

describe('microscope view', () => {
  it('opens from the Explore bar, steps between drawings and answers its question', async () => {
    await mount(); const [blood, skin] = micro.DISSECTION_MICRO.frog.views;
    expect($('[data-micro-view]')).toBeNull(); await click('[data-flow-micro]');
    expect($('[data-flow-micro]').getAttribute('aria-pressed')).toBe('true'); expect($('[data-micro-view="frogBlood"] svg').getAttribute('aria-label')).toContain(blood.title); expect(host.querySelectorAll('.diss-micro__key li')).toHaveLength(blood.parts.length);
    expect($('[data-flow-caption]').textContent).toContain(blood.intro); expect($('[data-flow-caption-jump]').textContent).toBe('See the drawing'); expect($('.diss-guide__answer')).toBeNull();
    await click('[data-flow-answer]'); expect($('.diss-guide__answer').textContent).toContain(blood.a);
    await click('[data-flow-next]'); expect($('[data-micro-view="frogSkin"]')).toBeTruthy(); expect($('.diss-guide__answer')).toBeNull(); expect($('#diss-flow-card').textContent).toContain(skin.q);
    await click('[data-flow-micro]'); expect($('#diss-flow-card')).toBeNull();
  });

  it('keeps a specimen with one drawing free of step buttons, and still offers the comparison', async () => {
    await mount({ specimen: 'perch', _dissLoadedSpec: 'perch', anatomicalView: 'lateral' }); await click('[data-flow-micro]');
    expect($('[data-micro-view="gillPlates"]')).toBeTruthy(); expect($('[data-flow-next]')).toBeNull(); expect($('[data-flow-previous]')).toBeNull(); expect($('.diss-flow__stops')).toBeNull();
    await click('[data-flow-compare]'); expect($('#diss-flow-card').dataset.flowView).toBe('compare'); expect($('[data-micro-view]')).toBeNull();
  });

  it('waits for its layer, says so, and stays out of assessments', async () => {
    await mount({ activeLayer: 'skin', revealedLayers: { skin: true } });
    expect($('[data-flow-micro]')).toBeNull(); expect($('#diss-flow-launcher-help').textContent).toContain('Under the microscope');
    await flush(() => patchState({ activeLayer: 'organs', revealedLayers: { skin: true, muscle: true, organs: true } })); await click('[data-flow-micro]'); expect($('[data-micro-view]')).toBeTruthy();
    await flush(() => patchState({ quizMode: true })); expect($('[data-micro-view]')).toBeNull(); expect($('[data-flow-micro]')).toBeNull();
  });
});
