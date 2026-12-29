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
const flow = new Function(library + '\nreturn { DISSECTION_WHATIF, dissectionWhatIf, DISSECTION_FLOWS, DISSECTION_FLOW_COMPARE, DISSECTION_FLOW_ROLES, DISSECTION_FLOW_KINDS, DISSECTION_FLOW_SYSTEMS, DISSECTION_FLOW_ANIMALS, DISSECTION_LOOK, dissectionFlow, dissectionLookFlow, dissectionFlowShuffle, dissectionFlowRoute, dissectionFlowBadges, paintDissectionFlow };')();
const catalogStart = source.indexOf('var SPECIMENS = {');
const catalog = new Function(source.slice(catalogStart, source.indexOf('\n          };', catalogStart) + 13) + '\nreturn SPECIMENS;')();
const everyFlow = Object.entries(flow.DISSECTION_FLOWS).flatMap(([id, set]) => Object.entries(set).map(([system, entry]) => [id, system, entry]));

let root, host, current, patchState;
const settle = () => new Promise(resolve => setTimeout(resolve, 20));
const flush = async run => { await act(async () => run()); await act(async () => { await settle(); }); };
async function mount(patch = {}) {
  const config = loadTool('stem_lab/stem_tool_dissection.js', 'dissection'), token = {};
  const initial = { specimen: 'frog', _dissLoadedSpec: 'frog', activeLayer: 'organs', anatomicalView: 'ventral', reducedMotion: true, revealedLayers: { skin: true, muscle: true, organs: true } };
  function Lab() {
    const [data, setter] = React.useState({ dissection: { ...initial, ...patch } });
    current = data.dissection;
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

describe('flow and close-look content', () => {
  it('gives every specimen at least two paths, each tied to a real layer and real structures', () => {
    expect(Object.keys(flow.DISSECTION_FLOWS).sort()).toEqual(Object.keys(catalog).sort());
    for (const [id, system, entry] of everyFlow) {
      const label = id + '/' + system, ids = (catalog[id].organs[entry.layer] || []).map(organ => organ.id);
      expect(catalog[id].layers.map(layer => layer.id), label).toContain(entry.layer);
      expect(flow.DISSECTION_FLOW_SYSTEMS[system], label).toHaveLength(2);
      expect(flow.DISSECTION_FLOW_COMPARE[system], label).toBeTruthy();
      expect(entry.stops.length, label).toBeGreaterThanOrEqual(3);
      expect(new Set(entry.stops.map(stop => stop[0])).size, label + ' repeats a stop name').toBe(entry.stops.length);
      expect(entry.ask, label).toMatch(/\?$/); expect(entry.q, label).toMatch(/\?$/); expect(entry.a.length, label).toBeGreaterThan(30);
      for (const [name, place, text, kind] of entry.stops) {
        expect(flow.DISSECTION_FLOW_KINDS[kind], label + '/' + name).toBeTruthy(); expect(text, label + '/' + name).toMatch(/[.]$/);
        if (typeof place === 'string') expect(ids, label + '/' + name).toContain(place);
      }
    }
    for (const id of Object.keys(catalog)) expect(Object.keys(flow.DISSECTION_FLOWS[id]).length, id).toBeGreaterThanOrEqual(2);
  });

  it('gives every path one fault with a right prediction and two answered misconceptions', () => {
    for (const [id, system, entry] of everyFlow) {
      const label = id + '/' + system, fault = flow.dissectionWhatIf(id, system);
      expect(fault, label).toBeTruthy(); expect(entry.stops[fault.at], label + ' names a real stop').toBeTruthy(); expect(fault.ask, label).toMatch(/[.]$/);
      expect(fault.options.map(option => option.right), label).toEqual([true, false, false]); expect(new Set(fault.options.map(option => option.text)).size, label).toBe(3);
      for (const option of fault.options) { expect(option.text, label).toMatch(/[.]$/); expect(option.reply.length, label + ': ' + option.text).toBeGreaterThan(20); }
    }
    expect(Object.values(flow.DISSECTION_WHATIF).flatMap(Object.keys)).toHaveLength(everyFlow.length); expect(flow.dissectionWhatIf('frog', 'missing')).toBeNull();
  });

  it('keeps the physiology that the paths exist to teach', () => {
    const kinds = (id, system) => flow.dissectionFlow(id, system).stops.map(stop => stop[3]);
    const names = (id, system) => flow.dissectionFlow(id, system).stops.map(stop => stop[0]);
    // The umbilical vein is the oxygen-rich vessel; the arteries return poor blood.
    expect(kinds('pig', 'blood')[0]).toBe('high'); expect(kinds('pig', 'blood').at(-1)).toBe('low');
    // One loop in a fish: oxygen is gained at the gills and blood does not return to the heart first.
    expect(names('perch', 'blood')).toEqual(['Body veins', 'Atrium', 'Ventricle', 'Gills', 'Dorsal aorta', 'Muscles and organs']);
    // An open system: the heart sends out blood that has already been through the gills.
    expect(kinds('crayfish', 'blood')).toEqual(['high', 'high', 'mix', 'low', 'high']);
    // Right side poor, left side rich, with the lungs between them.
    expect(kinds('sheepHeart', 'blood')).toEqual(['low', 'low', 'low', 'low', 'high', 'high', 'high']);
    expect(names('earthworm', 'food').slice(1, 6)).toEqual(['Pharynx', 'Esophagus', 'Crop', 'Gizzard', 'Intestine']);
    expect(names('sheepHeart', 'beat')).toEqual(['SA node', 'Across the atria', 'AV node', 'Bundle branches', 'Purkinje fibers']);
  });

  it('compares each system across animals with known roles and one sample answer', () => {
    for (const [system, set] of Object.entries(flow.DISSECTION_FLOW_COMPARE)) {
      expect(set.rows.length, system).toBeGreaterThanOrEqual(5); expect(set.rows.at(-1)[0], system).toBe('human');
      expect(set.q).toMatch(/\?$/); expect(set.a.length).toBeGreaterThan(40);
      for (const [animal, steps, note] of set.rows) {
        expect(flow.DISSECTION_FLOW_ANIMALS[animal], animal).toHaveLength(2); expect(note).toMatch(/[.]$/);
        for (const [text, role] of steps) { expect(text).toMatch(/\S/); expect(flow.DISSECTION_FLOW_ROLES[role], system + '/' + animal + '/' + role).toBeTruthy(); }
      }
    }
  });

  it('has three details for all 26 layers, each on a real structure or a finite point', () => {
    let count = 0;
    for (const [id, specimen] of Object.entries(catalog)) for (const layer of specimen.layers) {
      const look = flow.dissectionLookFlow(id, layer.id), ids = specimen.organs[layer.id].map(organ => organ.id); count++;
      expect(look.stops, id + '/' + layer.id).toHaveLength(3);
      for (const [title, place, text] of look.stops) {
        if (typeof place === 'string') expect(ids, title).toContain(place); else expect(place.every(Number.isFinite), title).toBe(true);
        expect(text.length, title).toBeGreaterThan(60);
      }
    }
    expect(count).toBe(26);
    expect(flow.dissectionLookFlow('frog', 'missing')).toBeNull(); expect(flow.dissectionFlow('frog', 'constructor')).toBeNull(); expect(flow.dissectionFlow('nobody', 'blood')).toBeNull();
  });
});

describe('route geometry and drawing', () => {
  const place = where => typeof where === 'string' ? { x: 20, y: 30 } : (Array.isArray(where) ? { x: where[0] * 500, y: where[1] * 600 } : { x: 0, y: where * 400 });
  function pen() {
    const calls = { text: [], arcs: 0, moves: [] };
    let depth = 0;
    return { calls, get depth() { return depth; }, save() { depth++; }, restore() { if (!depth) throw Error('Unbalanced restore'); depth--; }, beginPath() {}, closePath() {}, fill() {}, stroke() {}, setLineDash() {}, translate(x, y) { calls.moves.push([x, y]); }, rotate() {}, rect() {}, roundRect() {},
      moveTo(x, y) { if (!Number.isFinite(x + y)) throw Error('Non-finite point'); }, lineTo(x, y) { if (!Number.isFinite(x + y)) throw Error('Non-finite point'); }, arc(x, y) { if (!Number.isFinite(x + y)) throw Error('Non-finite point'); calls.arcs++; },
      fillText(text) { calls.text.push(text); }, measureText: text => ({ width: text.length * 7 }) };
  }

  it('passes through every stop in order and never joins blood that has left the picture', () => {
    for (const [id, system, entry] of everyFlow) {
      const route = flow.dissectionFlowRoute(entry, place), label = id + '/' + system;
      expect(route.stops.map(stop => stop.name), label).toEqual(entry.stops.map(stop => stop[0]));
      route.stops.forEach((stop, index) => {
        const own = route.legs.filter(leg => leg.leg === index && !leg.back);
        if (index > 0) expect(own, label + '/' + stop.name).toHaveLength(1);
        if (own.length) { const end = own[0].points.at(-1); expect(Math.hypot(end.x - stop.x, end.y - stop.y), label + '/' + stop.name).toBeLessThan(0.001); }
      });
    }
    const heart = flow.dissectionFlowRoute(flow.dissectionFlow('sheepHeart', 'blood'), place), trunk = heart.stops[3], atrial = heart.legs.find(leg => leg.leg === 4);
    expect(Math.hypot(atrial.points[0].x - trunk.x, atrial.points[0].y - trunk.y)).toBeGreaterThan(60);
    expect(flow.dissectionFlowRoute(flow.dissectionFlow('frog', 'food'), () => null)).toBeNull(); expect(flow.dissectionFlowRoute(null, place)).toBeNull();
  });

  it('keeps number badges apart from one another for every path', () => {
    for (const [id, system, entry] of everyFlow) {
      const spread = entry.stops.map((stop, index) => [stop[0], [index * 0.06, (index % 2) * 0.05], stop[2], stop[3]]);
      const badges = flow.dissectionFlowBadges(flow.dissectionFlowRoute({ ...entry, stops: spread, loop: null }, place));
      badges.forEach((a, i) => badges.slice(i + 1).forEach(b => expect(Math.hypot(a.x - b.x, a.y - b.y), id + '/' + system).toBeGreaterThan(20)));
    }
  });

  it('numbers only the stops a learner has placed and holds arrows still for reduced motion', () => {
    const route = flow.dissectionFlowRoute(flow.dissectionFlow('frog', 'food'), place);
    const full = pen(); flow.paintDissectionFlow(full, route, { step: 2, tick: 40, still: false }); expect(full.depth).toBe(0);
    expect(full.calls.text.filter(text => /^\d$/.test(text))).toEqual(['1', '2', '3', '4', '5', '6', '7']); expect(full.calls.text).toContain('Stomach');
    const partial = pen(); flow.paintDissectionFlow(partial, route, { step: 1, upTo: 1, tick: 0, still: true });
    expect(partial.calls.text).toEqual(['1', '2', 'Esophagus']);
    // Past a broken stop there are no direction arrows, because nothing is moving there.
    const whole = pen(), cut = pen(); flow.paintDissectionFlow(whole, route, { step: 2, tick: 0, still: true }); flow.paintDissectionFlow(cut, route, { step: 2, broken: 2, tick: 0, still: true });
    expect(cut.depth).toBe(0); expect(cut.calls.moves.length).toBeGreaterThan(0); expect(cut.calls.moves.length).toBeLessThan(whole.calls.moves.length); expect(cut.calls.text).toEqual(whole.calls.text);
    const at = (tick, still) => { const ctx = pen(); flow.paintDissectionFlow(ctx, route, { step: 0, tick, still }); return JSON.stringify(ctx.calls.moves); };
    expect(at(0, true)).toBe(at(500, true)); expect(at(0, false)).not.toBe(at(20, false));
  });

  it('shuffles the choices the same way each time and never hands over the answer order', () => {
    for (let count = 3; count <= 8; count++) for (let seed = 1; seed < 40; seed++) {
      const order = flow.dissectionFlowShuffle(count, seed);
      expect([...order].sort((a, b) => a - b)).toEqual([...Array(count).keys()]); expect(order).toEqual(flow.dissectionFlowShuffle(count, seed)); expect(order).not.toEqual([...Array(count).keys()]);
    }
  });
});

describe('following a path in the lab', () => {
  it('repeats the current stop beside the specimen, with its own previous and next buttons', async () => {
    await mount(); expect($('[data-flow-caption]')).toBeNull();
    await click('[data-flow-system="food"]'); const food = flow.dissectionFlow('frog', 'food');
    expect($('[data-diss-fullscreen-stage] [data-flow-caption="path"]').textContent).toContain(food.stops[0][2]); expect($('[data-flow-caption-previous]').disabled).toBe(true);
    await click('[data-flow-caption-next]'); expect($('[data-flow-caption]').textContent).toContain(food.stops[1][0]); expect($('[data-flow-stop="1"]').getAttribute('aria-current')).toBe('step');
    await click('[data-flow-caption-previous]'); expect($('[data-flow-stop="0"]').getAttribute('aria-current')).toBe('step');
    await click('[data-flow-view-button="order"]'); expect($('[data-flow-caption="order"]').textContent).toContain('What comes after ' + food.stops[0][0] + '?'); expect($('[data-flow-caption]').textContent).not.toContain(food.stops[1][0]);
    await click('[data-flow-view-button="whatif"]'); const fault = flow.dissectionWhatIf('frog', 'food');
    expect($('[data-flow-caption="whatif"]').textContent).toContain(fault.ask); expect($('[data-flow-caption]').textContent).not.toContain(fault.options[0].text); expect($('[data-flow-caption-jump]')).not.toBeNull();
    await click('[data-whatif-choice="0"]'); expect($('[data-flow-caption]').textContent).toContain(fault.options[0].reply); expect($('[data-flow-caption-jump]')).toBeNull();
    await click('[data-flow-view-button="compare"]'); expect($('[data-flow-caption]')).toBeNull();
    await click('[data-flow-close]'); expect($('[data-flow-caption]')).toBeNull();
  });

  it('walks the stops, reveals the answer at the end and closes', async () => {
    await mount();
    expect($('#diss-flow-card')).toBeNull(); expect([...host.querySelectorAll('[data-flow-system]')].map(button => button.dataset.flowSystem)).toEqual(['blood', 'food', 'breath', 'waste']);
    expect($('#diss-flow-launcher-help').textContent).toContain('Nerve signal');
    await click('[data-flow-system="food"]');
    expect($('#diss-flow-title').textContent).toBe(flow.dissectionFlow('frog', 'food').ask); expect($('[data-flow-previous]').disabled).toBe(true); expect($('[data-flow-answer]')).toBeNull();
    for (let i = 0; i < 6; i++) await click('[data-flow-next]');
    expect($('[data-flow-stop="6"]').getAttribute('aria-current')).toBe('step'); expect($('.diss-guide__answer')).toBeNull();
    await click('[data-flow-answer]'); expect($('.diss-guide__answer').textContent).toContain('small intestine');
    await click('[data-flow-next]'); expect($('[data-flow-stop="0"]').getAttribute('aria-current')).toBe('step'); expect($('[data-flow-answer]')).toBeNull();
    await click('[data-flow-close]'); expect($('#diss-flow-card')).toBeNull();
  });

  it('checks the order one stop at a time and does not record a wrong choice', async () => {
    await mount({ _flowGuide: { specimen: 'frog', system: 'waste', view: 'order', placed: [0] } });
    await click('[data-flow-choice="3"]'); expect(current._flowGuide.placed).toEqual([0]); expect($('[data-flow-hint]').textContent).toContain('Bladder comes later'); expect($('[data-missed="true"]')).toBeTruthy();
    for (const index of [1, 2, 3]) await click('[data-flow-choice="' + index + '"]');
    expect($('[data-flow-order-done]')).toBeTruthy(); expect($('[data-flow-hint]')).toBeNull();
    await click('[data-flow-order-reset]'); expect(current._flowGuide.placed).toEqual([0]);
  });

  it('asks for a prediction, answers a wrong idea without giving the result away, then confirms the right one', async () => {
    await mount({ _flowGuide: { specimen: 'pig', system: 'blood', view: 'path', step: 0 }, specimen: 'pig', _dissLoadedSpec: 'pig', anatomicalView: 'lateral' });
    await click('[data-flow-view-button="whatif"]'); const fault = flow.dissectionWhatIf('pig', 'blood');
    expect($('#diss-flow-title').textContent).toBe('What if one stop goes wrong?'); expect($('[data-whatif-at]').textContent).toContain(fault.ask); expect(host.querySelectorAll('[data-whatif-choice]')).toHaveLength(3); expect($('[data-whatif-reply]')).toBeNull();
    await click('[data-whatif-choice="1"]'); expect($('[data-whatif-reply="retry"]').textContent).toContain(fault.options[1].reply); expect($('#diss-flow-card').textContent).not.toContain(fault.options[0].reply);
    await click('[data-whatif-choice="0"]'); expect($('[data-whatif-reply="right"]').textContent).toContain(fault.options[0].reply); expect($('[data-whatif-choice="2"]').disabled).toBe(true);
    await click('[data-whatif-reset]'); expect($('[data-whatif-reply]')).toBeNull(); expect(current._flowGuide.guess).toBeNull();
  });

  it('compares animals before any deep layer is open, and marks the current specimen', async () => {
    await mount({ activeLayer: 'skin', anatomicalView: 'dorsal', revealedLayers: {} });
    expect($('[data-flow-system]')).toBeNull(); await click('[data-flow-compare]');
    expect(host.querySelectorAll('[data-flow-animal]')).toHaveLength(6); expect($('[data-own="true"]').dataset.flowAnimal).toBe('frog');
    await click('[data-flow-compare-system="signal"]'); expect($('#diss-flow-title').textContent).toContain('Nerve signal');
  });

  it('steps through close-look details for whichever layer is showing', async () => {
    await mount(); await click('[data-flow-look]');
    expect($('#diss-flow-card').textContent).toContain('One heart, three chambers'); expect($('[data-flow-view-button]')).toBeNull();
    await click('[data-flow-next]'); expect($('#diss-flow-card').textContent).toContain('Lungs like small balloons');
    await flush(() => patchState({ activeLayer: 'muscle' })); expect($('#diss-flow-card').textContent).toContain('Size tells the story');
  });

  it.each([['quizMode'], ['practicalMode'], ['guidedMode'], ['flashcardMode'], ['compareMode']])('hides an open path during %s', async mode => {
    await mount({ _flowGuide: { specimen: 'frog', system: 'blood', view: 'path', step: 1 }, [mode]: true, practicalTimer: 75, practicalEndsAt: Date.now() + 75000 });
    expect($('#diss-flow-card')).toBeNull();
  });

  it('ignores a saved path that belongs to another specimen or no longer exists', async () => {
    await mount({ _flowGuide: { specimen: 'perch', system: 'blood', step: 2 } }); expect($('#diss-flow-card')).toBeNull();
    await flush(() => patchState({ _flowGuide: { specimen: 'frog', system: 'gone', step: 99 } })); expect($('#diss-flow-card')).toBeNull();
    await flush(() => patchState({ _flowGuide: { specimen: 'frog', system: 'blood', step: 99 } })); expect($('[data-flow-stop="6"]').getAttribute('aria-current')).toBe('step');
  });

  it('leaves fullscreen before it moves to the panel below, and goes straight there otherwise', async () => {
    const body = between('          function openFlowCardFromCaption(event, message) {', '          // The current stop in words, right above the specimen');
    vi.useFakeTimers();
    try {
      const run = full => {
        const log = [], stage = { __alloFsOn: full, getAttribute: () => null }, page = { querySelector: () => stage };
        const open = new Function('activeDissectionFullscreenElement', 'exitDissectionFullscreen', 'focusDissectionTarget', body + '\nreturn openFlowCardFromCaption;')(
          () => null, () => { log.push('exit'); setTimeout(() => { stage.__alloFsOn = false; }, 150); }, id => log.push(id + (stage.__alloFsOn ? ' while full' : '')));
        open({ currentTarget: { closest: () => page } }, 'message'); vi.advanceTimersByTime(3000); return log;
      };
      expect(run(true)).toEqual(['exit', 'diss-flow-title']); expect(run(false)).toEqual(['diss-flow-title']);
    } finally { vi.useRealTimers(); }
  });

  it('suits the veil and the ray caption to a light or a dark tray', () => {
    const judge = new Function('_p', between('              var trayHex = ', '\n\n', 0) + '\nreturn lightTray;');
    for (const [canvas, light] of [['#ffffff', true], ['#f8fafc', true], ['#0f172a', false], ['#000000', false], [undefined, false]]) expect(judge({ canvas }), String(canvas)).toBe(light);
    const veil = between("ctx.fillStyle = lightTray ? (flowState.contrast", ' ctx.fillRect(-4000'), paint = (lightTray, contrast) => { const ctx = {}; new Function('ctx', 'lightTray', 'flowState', veil)(ctx, lightTray, { contrast }); return ctx.fillStyle; };
    for (const contrast of [true, false]) { expect(paint(true, contrast)).toMatch(/^rgba\(2[45]\d,/); expect(paint(false, contrast)).toMatch(/^rgba\([08],/); }
    expect(source).toContain("color: lightTray ? '#7c2d12' : '#fbbf24'");
  });
});
