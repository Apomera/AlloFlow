import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const source = readFileSync('stem_lab/stem_tool_dissection.js', 'utf8');
const slice = (start, end) => source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start)));
const guide = new Function(slice('  var DISSECTION_GUIDE = {', '  function dissectionStructureCue(organ, kind) {') + '\nreturn { DISSECTION_GUIDE, dissectionGuideLayer, dissectionGuidePart, dissectionGuideOrder };')();
const catalogStart = source.indexOf('var SPECIMENS = {');
const catalog = new Function(source.slice(catalogStart, source.indexOf('\n          };', catalogStart) + 13) + '\nreturn SPECIMENS;')();

let root, host, current, patchState, awardXP;
const settle = () => new Promise(resolve => setTimeout(resolve, 20));
const flush = async run => { await act(async () => run()); await act(async () => { await settle(); }); };
async function mount(patch = {}) {
  const config = loadTool('stem_lab/stem_tool_dissection.js', 'dissection'), token = {};
  const initial = { specimen: 'frog', _dissLoadedSpec: 'frog', activeLayer: 'skin', anatomicalView: 'dorsal', reducedMotion: true, revealedLayers: {} };
  function Lab() {
    const [data, setter] = React.useState({ dissection: { ...initial, ...patch } });
    current = data.dissection;
    patchState = value => setter(prev => ({ dissection: { ...prev.dissection, ...value } }));
    return config.render(makeCtx({ toolData: data, setToolData: setter, pluginInstanceToken: token, awardXP }));
  }
  host = document.createElement('div'); document.body.appendChild(host); root = ReactDOMClient.createRoot(host);
  await flush(() => root.render(React.createElement(Lab)));
}
const $ = selector => host.querySelector(selector);
const click = selector => flush(() => $(selector).click());
const option = id => [...host.querySelectorAll('[data-guided-observation] .diss-learning-check__option')].find(button => button.textContent.includes(guide.dissectionGuidePart('frog', id).notice));
async function confirm(id) { await flush(() => patchState({ guidedObservationPending: id, guidedObservationFeedback: null })); await flush(() => option(id).click()); }

beforeEach(() => { localStorage.clear(); resetStemLab(); awardXP = vi.fn(); vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null); });
afterEach(async () => { if (root) await act(async () => root.unmount()); host?.remove(); root = null; vi.restoreAllMocks(); localStorage.clear(); });

describe('guided exploration content', () => {
  it('has a question, order and wrap-up for all 26 layers and an entry for all 147 structures', () => {
    let layers = 0, parts = 0;
    for (const [id, specimen] of Object.entries(catalog)) {
      const ids = Object.values(specimen.organs).flat().map(organ => organ.id);
      expect(Object.keys(guide.DISSECTION_GUIDE[id].parts).sort()).toEqual([...ids].sort());
      for (const layer of specimen.layers) {
        const entry = guide.dissectionGuideLayer(id, layer.id); layers++;
        expect([...entry.order].sort(), id + '/' + layer.id).toEqual(specimen.organs[layer.id].map(organ => organ.id).sort());
        for (const field of ['ask', 'wrap', 'answer']) expect(entry[field].length, field).toBeGreaterThan(30);
        expect(entry.ask).toMatch(/\?$/);
      }
      for (const organId of ids) { const part = guide.dissectionGuidePart(id, organId); parts++; for (const field of ['where', 'notice', 'why']) expect(part[field], organId + ' ' + field).toMatch(/\S.{12,}[.’”]$/); }
    }
    expect([layers, parts]).toEqual([26, 147]);
  });

  it('never gives the answer away by naming the structure in its own observation', () => {
    const generic = new Set(['pairs', 'types', 'chamber', 'lobes', 'bones', 'muscle', 'muscles', 'abdominal', 'small', 'large', 'left', 'right', 'body']);
    const seen = new Set();
    for (const [id, specimen] of Object.entries(catalog)) for (const organ of Object.values(specimen.organs).flat()) {
      const notice = guide.dissectionGuidePart(id, organ.id).notice.toLowerCase();
      for (const word of organ.name.toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/)) if (word.length > 3 && !generic.has(word)) expect(new RegExp('\\b' + word.replace(/s$/, '')).test(notice), organ.id + ' names ' + word).toBe(false);
      expect(seen.has(notice), organ.id + ' repeats another description').toBe(false); seen.add(notice);
    }
  });

  it('orders visible structures for teaching and keeps unknown ones last', () => {
    const organs = ['cloaca', 'mystery', 'heart', 'liver'].map(id => ({ id })), before = structuredClone(organs);
    expect(guide.dissectionGuideOrder('frog', 'organs', organs).map(o => o.id)).toEqual(['heart', 'liver', 'cloaca', 'mystery']);
    expect(guide.dissectionGuideOrder('unknown', 'organs', organs).map(o => o.id)).toEqual(organs.map(o => o.id)); expect(organs).toEqual(before);
    expect(guide.dissectionGuidePart('unknown', 'heart')).toBeNull(); expect(guide.dissectionGuideLayer('frog', 'unknown')).toBeNull();
  });
});

describe('guided exploration in the lab', () => {
  it('starts with a layer question, the first target, where to look, and visible progress', async () => {
    await mount(); expect($('#diss-guide-card')).toBeNull();
    await click('#diss-route-guided');
    const order = current.guidedTargetIds; expect(order[0]).toBe('dorsal_skin'); expect(order).toEqual(guide.DISSECTION_GUIDE.frog.layers.skin.order.filter(id => order.includes(id)));
    const card = $('#diss-guide-card');
    expect(card.querySelector('h3').textContent).toBe(guide.DISSECTION_GUIDE.frog.layers.skin.ask);
    expect(card.textContent).toContain('Step 1 of ' + order.length); expect(card.textContent).toContain('Find: Dorsal Skin');
    expect(card.textContent).toContain(guide.dissectionGuidePart('frog', 'dorsal_skin').where);
    expect(card.textContent, 'the observation is the question, so it is not shown yet').not.toContain(guide.dissectionGuidePart('frog', 'dorsal_skin').notice);
    expect(card.querySelectorAll('.diss-guide__dots i')).toHaveLength(order.length);
    expect(card.querySelector('[data-guide-zoom]').textContent).toBe('Zoom to this area');
  });

  it('points back to the place after a miss, then explains what was confirmed', async () => {
    await mount(); await click('#diss-route-guided');
    await flush(() => patchState({ guidedObservationPending: 'dorsal_skin' }));
    expect($('#diss-guide-card'), 'one prompt at a time').toBeNull(); expect($('[data-guided-look-again]')).toBeNull();
    const wrong = [...host.querySelectorAll('[data-guided-observation] .diss-learning-check__option')].find(button => button !== option('dorsal_skin'));
    await flush(() => wrong.click());
    expect($('[data-guided-look-again]').textContent).toContain(guide.dissectionGuidePart('frog', 'dorsal_skin').where); expect(awardXP).not.toHaveBeenCalled();
    await flush(() => option('dorsal_skin').click());
    const confirmed = $('[data-guide-confirmed="dorsal_skin"]'), part = guide.dissectionGuidePart('frog', 'dorsal_skin');
    expect(confirmed.textContent).toContain('You confirmed: Dorsal Skin'); expect(confirmed.textContent).toContain(part.notice); expect(confirmed.textContent).toContain(part.why);
    expect($('#diss-guide-card').textContent).toContain('Step 2 of');
  });

  it('closes a full route with a question whose sample answer stays hidden until asked for', async () => {
    await mount({ guidedMode: true, guidedStep: 1, guidedTargetIds: ['dorsal_skin', 'tympanum'], verifiedIdentifications: { 'frog|dorsal_skin': { status: 'verified' } } });
    await confirm('tympanum');
    const layer = guide.DISSECTION_GUIDE.frog.layers.skin, wrap = $('#diss-guide-wrap'), toggle = $('[data-guide-answer-toggle]');
    expect(current.guidedMode).toBe(false); expect(wrap.querySelector('h3').textContent).toBe(layer.wrap);
    expect(wrap.textContent).not.toContain(layer.answer); expect(toggle.getAttribute('aria-expanded')).toBe('false');
    await click('[data-guide-answer-toggle]');
    expect($('#diss-guide-answer').textContent).toContain(layer.answer); expect($('[data-guide-answer-toggle]').getAttribute('aria-expanded')).toBe('true'); expect($('[data-guide-answer-toggle]').getAttribute('aria-controls')).toBe('diss-guide-answer');
    await flush(() => patchState({ quizMode: true })); expect($('#diss-guide-wrap'), 'hidden in assessment').toBeNull();
    await flush(() => patchState({ quizMode: false })); await click('[data-guide-wrap-close]');
    expect($('#diss-guide-wrap')).toBeNull(); expect(current._guidedWrap).toBeNull(); expect(document.activeElement.id).toBe('diss-canvas');
  });

  it('does not open the wrap-up after a single focused check or once the evidence is reset', async () => {
    await mount({ guidedMode: true, guidedTargetIds: ['dorsal_skin'], _guidedCheckOnly: true, _guidedCheckOrigin: 'observations' });
    expect($('#diss-guide-title').textContent).toBe('Check one identification');
    await confirm('dorsal_skin'); expect($('#diss-guide-wrap')).toBeNull();
    await flush(() => patchState({ _guidedWrap: { specimen: 'frog', layer: 'skin', ids: ['dorsal_skin'], open: false } })); expect($('#diss-guide-wrap')).not.toBeNull();
    await flush(() => patchState({ verifiedIdentifications: {} })); expect($('#diss-guide-wrap')).toBeNull();
  });
});

describe('see-through layer control', () => {
  const revealed = { skin: true, muscle: true, organs: true };
  it('appears only when another revealed layer can be compared', async () => {
    await mount(); expect($('[data-see-through]')).toBeNull();
    await flush(() => patchState({ activeLayer: 'organs', revealedLayers: revealed }));
    expect([...host.querySelectorAll('[data-see-through]')].map(button => button.dataset.seeThrough)).toEqual(['muscle']);
  });

  it('turns on, changes strength, and turns off without touching learner evidence', async () => {
    await mount({ activeLayer: 'organs', revealedLayers: revealed });
    expect($('#diss-see-through-range')).toBeNull(); await click('[data-see-through="muscle"]');
    expect($('[data-see-through="muscle"]').getAttribute('aria-pressed')).toBe('true'); expect(current._seeThrough).toEqual({ specimen: 'frog', layer: 'muscle', opacity: 0.6 });
    const range = $('#diss-see-through-range'); expect(range.getAttribute('aria-valuetext')).toBe('60 percent');
    await flush(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(range, '30'); range.dispatchEvent(new Event('input', { bubbles: true })); });
    expect(current._seeThrough.opacity).toBe(0.3);
    await click('[data-see-through="muscle"]'); expect(current._seeThrough).toBeNull(); expect(awardXP).not.toHaveBeenCalled();
  });

  it('is unavailable during assessment and for another specimen’s setting', async () => {
    await mount({ activeLayer: 'organs', revealedLayers: revealed, _seeThrough: { specimen: 'pig', layer: 'muscle', opacity: 0.6 } });
    expect($('[data-see-through="muscle"]').getAttribute('aria-pressed')).toBe('false');
    await flush(() => patchState({ quizMode: true })); expect($('.diss-see-through')).toBeNull();
    expect(source).toMatch(/if \(!d\.quizMode && !d\.practicalMode && seeThrough && seeThrough\.specimen === specimen/);
  });
});
