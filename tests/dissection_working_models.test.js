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
const lab = new Function(library + '\nreturn { DISSECTION_WORK, dissectionWorkFlow, dissectionWorkChart, dissectionArtPen, dissectionBeat, dissectionCrawl, dissectionGill, dissectionFocus };')();
const catalogStart = source.indexOf('var SPECIMENS = {');
const catalog = new Function(source.slice(catalogStart, source.indexOf('\n          };', catalogStart) + 13) + '\nreturn SPECIMENS;')();
const models = Object.entries(lab.DISSECTION_WORK);
const settings = model => (model.picks || []).reduce((all, pick) => all.flatMap(set => pick.options.map(option => ({ ...set, [pick.id]: option[0] }))), [{}]);
const range = model => { const min = model.slider.min || 0, max = model.slider.max || 100; return Array.from({ length: max - min + 1 }, (_, i) => min + i); };

let root, host, patchState, saved;
const settle = () => new Promise(resolve => setTimeout(resolve, 20));
const flush = async run => { await act(async () => run()); await act(async () => { await settle(); }); };
async function mount(patch = {}) {
  const config = loadTool('stem_lab/stem_tool_dissection.js', 'dissection'), token = {};
  const initial = { specimen: 'frog', _dissLoadedSpec: 'frog', activeLayer: 'organs', anatomicalView: 'ventral', reducedMotion: true, revealedLayers: { skin: true, muscle: true, organs: true } };
  function Lab() {
    const [data, setter] = React.useState({ dissection: { ...initial, ...patch } });
    saved = data.dissection;
    patchState = value => setter(prev => ({ dissection: { ...prev.dissection, ...value } }));
    return config.render(makeCtx({ toolData: data, setToolData: setter, pluginInstanceToken: token }));
  }
  host = document.createElement('div'); document.body.appendChild(host); root = ReactDOMClient.createRoot(host);
  await flush(() => root.render(React.createElement(Lab)));
}
const $ = selector => host.querySelector(selector);
const click = selector => flush(() => $(selector).click());
const slide = value => flush(() => { const input = $('[data-work-slider]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, String(value)); input.dispatchEvent(new Event('input', { bubbles: true })); });
beforeEach(() => { localStorage.clear(); resetStemLab(); vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null); });
afterEach(async () => { if (root) await act(async () => root.unmount()); host?.remove(); root = null; vi.restoreAllMocks(); localStorage.clear(); });

describe('working model content', () => {
  it('gives every specimen one model tied to a real layer and place', () => {
    expect(models.map(([id]) => id).sort()).toEqual(Object.keys(catalog).sort());
    for (const [id, model] of models) {
      expect(catalog[id].layers.map(layer => layer.id), id).toContain(model.layer);
      if (typeof model.place === 'string') expect(catalog[id].organs[model.layer].map(organ => organ.id), id).toContain(model.place); else expect(model.place.every(Number.isFinite), id).toBe(true);
      expect(model.ask, id).toMatch(/\?$/); expect(model.q, id).toMatch(/\?$/); expect(model.a.length, id).toBeGreaterThan(60); expect(model.limits, id).toMatch(/^Simplified: .*[.]$/);
      expect(!!model.chart !== !!model.second, id + ' has a graph or a second picture').toBe(true); expect(!!model.play, id).toBe(!!model.stops);
    }
    expect(lab.dissectionWorkFlow('missing')).toBeNull(); expect(lab.dissectionWorkFlow('constructor')).toBeNull();
  });

  it('starts with every challenge open, gives each a hint, and makes each one reachable', () => {
    for (const [id, model] of models) {
      const first = Object.fromEntries((model.picks || []).map(pick => [pick.id, pick.options[0][0]]));
      model.goals.forEach((goal, index) => {
        expect(goal.done(model.at(model.slider.start, first), model.slider.start), id + ' challenge ' + index + ' is already done').toBe(false);
        expect(goal.hint, id + ' challenge ' + index).toMatch(/[.]$/); expect(goal.why, id + ' challenge ' + index).toMatch(/[.]$/);
        const hits = settings(model).reduce((sum, set) => sum + range(model).filter(value => goal.done(model.at(value, set), value)).length, 0);
        expect(hits, id + ' challenge ' + index + ' can be met').toBeGreaterThan(1);
      });
    }
  });

  it('draws finite pictures with labels inside the frame at every setting', () => {
    for (const [id, model] of models) for (const set of settings(model)) for (const value of range(model).filter((_, i) => i % 4 === 0)) {
      const labels = [], h = (tag, props, ...children) => { if (tag === 'text') labels.push([props.x, props.y, String(children[0])]); return { tag, props, children }; };
      const state = model.at(value, set), where = id + ' ' + JSON.stringify(set) + ' ' + value;
      const pen = lab.dissectionArtPen(h); model.draw(pen, state); expect(JSON.stringify([pen.defs, pen.list]), where).not.toMatch(/NaN|Infinity|undefined/); expect(pen.list.length, where).toBeLessThan(400);
      for (const [x, y, text] of labels) expect(Number(x) >= 0 && Number(x) <= 480 && Number(y) >= 10 && Number(y) <= 298, where + ' label ' + text).toBe(true);
      const side = lab.dissectionArtPen(h); if (model.second) model.second(side, state, h); else lab.dissectionWorkChart(side, model.chart(set, value), model.chartCursor ? model.chartCursor(value) : value / 100);
      expect(JSON.stringify([side.defs, side.list]), where).not.toMatch(/NaN|Infinity|undefined/);
      expect(model.picture(state), where).not.toMatch(/NaN|undefined/); expect(state.say, where).toMatch(/[.]$/); expect(state.readouts.every(item => item[0] && String(item[1]).length), where).toBe(true);
    }
  });
});

describe('the rules the models teach', () => {
  it('opens a heart valve only when the pressure behind it is higher, and moves blood only through open valves', () => {
    const order = [];
    for (let i = 0; i < 1000; i++) {
      const now = lab.dissectionBeat(i / 1000), next = lab.dissectionBeat((i + 1) / 1000), key = (now.inlet ? 'fill' : '') + (now.outlet ? 'eject' : '') || 'both shut';
      if (order[order.length - 1] !== key) order.push(key);
      if (now.inlet) expect(now.atrium).toBeGreaterThanOrEqual(now.ventricle); if (now.outlet) expect(now.ventricle).toBeGreaterThanOrEqual(now.aorta);
      if (next.volume > now.volume + 0.02) expect(now.inlet, 'filling at ' + i).toBe(true); if (next.volume < now.volume - 0.02) expect(now.outlet, 'emptying at ' + i).toBe(true);
    }
    expect(order).toEqual(['fill', 'both shut', 'eject', 'both shut', 'fill']);
  });

  it('keeps the frog glottis and nostrils from both sealing the push away from the lungs', () => {
    const frog = lab.DISSECTION_WORK.frog; let normal = 0, stuck = 0;
    for (let v = 0; v < 100; v++) {
      const a = frog.at(v, { nostrils: 'work' }), b = frog.at(v + 1, { nostrils: 'work' });
      if (b.lung > a.lung + 0.002) { normal += b.lung - a.lung; expect(a.glottis || b.glottis, 'lungs fill at ' + v).toBe(true); expect(a.nostril && b.nostril, 'nostrils open while filling at ' + v).toBe(false); }
    }
    const pick = frog.picks[0].id, open = value => frog.at(value, { [pick]: 'stuck' }); for (let v = 40; v < 100; v++) stuck += Math.max(0, open(v + 1).lung - open(v).lung);
    expect(normal).toBeGreaterThan(0.3); expect(stuck).toBeLessThan(normal / 2);
  });

  it('gives the blood exactly the oxygen the water loses, and beats halfway only with opposite flow', () => {
    for (let length = 0.05; length <= 1; length += 0.05) for (const against of [true, false]) {
      const gill = lab.dissectionGill(length, against); expect(gill.bloodOut - 10).toBeCloseTo(100 - gill.waterOut, 6);
      if (!against) expect(gill.bloodOut).toBeLessThanOrEqual(55.001);
    }
    expect(lab.dissectionGill(1, true).bloodOut).toBeGreaterThan(80); expect(lab.dissectionGill(1, false).bloodOut).toBeCloseTo(55, 0);
  });

  it('keeps every worm segment at one volume, never drags a gripping segment, and goes nowhere without grip', () => {
    let before = lab.dissectionCrawl(0, true);
    for (let i = 1; i <= 200; i++) {
      const now = lab.dissectionCrawl(i / 200, true);
      now.segments.forEach((segment, index) => {
        expect(segment.long * segment.wide ** 2).toBeCloseTo(1, 6);
        const old = before.segments[index], moved = (now.head - segment.at - segment.long / 2) - (before.head - old.at - old.long / 2);
        expect(moved, 'segment ' + index + ' slid back').toBeGreaterThan(-0.001); if (old.slip < 0.05) expect(Math.abs(moved), 'gripping segment ' + index).toBeLessThan(0.008);
      });
      before = now;
    }
    expect(before.head).toBeGreaterThan(5); expect(Math.abs(lab.dissectionCrawl(1, false).head)).toBeLessThan(0.01);
  });

  it('trades claw force for movement without making either from nothing', () => {
    const claw = lab.DISSECTION_WORK.crayfish;
    for (const muscle of ['close', 'open']) for (const value of range(claw)) { const st = claw.at(value, { muscle }); expect(st.force * value).toBeCloseTo(st.pull * st.arm, 6); expect(st.force * st.travel).toBeCloseTo(st.pull, 6); }
    expect(claw.at(10, {}).force).toBeCloseTo(2 * claw.at(20, {}).force, 6);
  });

  it('shuts the flap in the newborn heart exactly when the left side pushes harder', () => {
    const pig = lab.DISSECTION_WORK.pig; let shuts = 0;
    for (const duct of ['closes', 'stays']) for (let v = 0; v <= 100; v++) { const st = pig.at(v, { duct }); expect(st.flap).toBe(st.right > st.left); if (v && pig.at(v - 1, { duct }).flap && !st.flap) shuts++; expect(st.lungs).toBeGreaterThanOrEqual(0.1); if (duct === 'stays') expect(st.duct).toBe(1); }
    expect(shuts).toBe(2); expect(pig.at(0, {}).readouts.map(item => item[1])).toEqual(expect.arrayContaining(['Open', '10%', 'The mother, by the cord'])); expect(pig.at(100, {}).duct).toBe(0);
  });

  it('focuses close up only with a lens that can round up, and never claims that for sheep', () => {
    for (let v = 0; v <= 100; v++) {
      const [young, older, sheep] = ['young', 'older', 'sheep'].map(eye => lab.dissectionFocus(v, eye));
      expect(young.sharp).toBe(true); expect(young.need).toBeCloseTo(1 / young.distance, 6); expect(sheep.added).toBe(0); expect(older.added).toBeLessThanOrEqual(1);
      for (const eye of [young, older, sheep]) if (!eye.sharp) expect(eye.focus).toBeGreaterThan(1);
    }
    const lens = catalog.sheepEye.organs.organs.find(organ => organ.id === 'lens'); expect(JSON.stringify(lens)).toContain('In people it changes shape'); expect(JSON.stringify(lens)).not.toContain('Changes shape for focusing');
  });
});

describe('working model panel', () => {
  it('opens from the Explore bar, checks challenges, and answers its question', async () => {
    await mount(); const model = lab.DISSECTION_WORK.frog; expect($('[data-work-model]')).toBeNull(); await click('[data-flow-work]');
    expect($('[data-flow-work]').getAttribute('aria-pressed')).toBe('true'); expect($('[data-work-model="frog"] svg').getAttribute('role')).toBe('img'); expect($('[data-flow-caption]').textContent).toContain(model.intro); expect($('[data-flow-caption-jump]').textContent).toBe('Go to the model');
    const check = $('[data-work-check="0"]'); expect(check.getAttribute('aria-label')).toContain(model.goals[0].ask);
    await click('[data-work-check="0"]'); expect($('[data-result="no"]').textContent).toContain(model.goals[0].hint); expect($('.diss-work').textContent).not.toContain(model.goals[0].why);
    await slide(60); expect($('[data-result]')).toBeNull(); expect($('[data-work-slider]').getAttribute('aria-valuetext')).toContain('Air pushed in'); await click('[data-work-check="0"]');
    expect($('[data-result="yes"]').textContent).toContain(model.goals[0].why); expect($('[data-work-check="0"]')).toBeNull(); expect($('.diss-work__goals h4 span').textContent).toBe('1 / 2');
    await click('[data-flow-answer]'); expect($('.diss-guide__answer').textContent).toContain(model.a); await click('[data-flow-work]'); expect($('#diss-flow-card')).toBeNull();
  });

  it('records nothing in the lab while a student experiments', async () => {
    await mount({ specimen: 'crayfish', _dissLoadedSpec: 'crayfish', anatomicalView: 'dorsal' }); await click('[data-flow-work]'); await act(async () => { await new Promise(resolve => setTimeout(resolve, 60)); }); const before = JSON.stringify(saved);
    await slide(9); await click('[data-work-check="0"]'); await click('[data-work-pick="open"]'); expect($('[data-work-pick="open"]').getAttribute('aria-pressed')).toBe('true'); expect($('[data-work-pick="close"]').getAttribute('aria-pressed')).toBe('false');
    expect($('[data-result="yes"]')).toBeTruthy(); expect(JSON.stringify(saved)).toBe(before);
  });

  it('starts fresh for another specimen', async () => {
    await mount({ specimen: 'crayfish', _dissLoadedSpec: 'crayfish', anatomicalView: 'dorsal' }); await click('[data-flow-work]'); await slide(9); await click('[data-work-check="0"]');
    await flush(() => patchState({ specimen: 'frog', _dissLoadedSpec: 'frog', anatomicalView: 'ventral' })); if (!$('[data-work-model]')) await click('[data-flow-work]');
    expect($('[data-work-model="frog"]')).toBeTruthy(); expect($('[data-result]')).toBeNull(); expect(Number($('[data-work-slider]').value)).toBe(lab.DISSECTION_WORK.frog.slider.start);
  });

  it('plays only on request, pauses, and offers steps instead when motion is reduced', async () => {
    await mount({ reducedMotion: false }); await click('[data-flow-work]'); const start = Number($('[data-work-slider]').value);
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 80)); }); expect(Number($('[data-work-slider]').value)).toBe(start);
    await click('[data-work-play]'); expect($('[data-work-play]').textContent).toBe('Pause'); await act(async () => { await new Promise(resolve => setTimeout(resolve, 400)); }); const later = Number($('[data-work-slider]').value); expect(later).toBeGreaterThan(start);
    await click('[data-work-play]'); expect($('[data-work-play]').textContent).toBe('Play'); const held = $('[data-work-slider]').value; await act(async () => { await new Promise(resolve => setTimeout(resolve, 80)); }); expect($('[data-work-slider]').value).toBe(held);
    await flush(() => patchState({ reducedMotion: true })); expect($('[data-work-play]')).toBeNull(); const at = Number($('[data-work-slider]').value); await click('[data-work-next]'); expect(Number($('[data-work-slider]').value)).toBe(lab.DISSECTION_WORK.frog.stops.find(stop => stop > at) ?? lab.DISSECTION_WORK.frog.stops[0]);
  });

  it('waits for its layer, says so, and stays out of assessments', async () => {
    await mount({ activeLayer: 'skin', revealedLayers: { skin: true } }); expect($('[data-flow-work]')).toBeNull(); expect($('#diss-flow-launcher-help').textContent).toContain('See it work');
    await flush(() => patchState({ activeLayer: 'organs', revealedLayers: { skin: true, muscle: true, organs: true } })); await click('[data-flow-work]'); expect($('[data-work-model]')).toBeTruthy();
    await flush(() => patchState({ quizMode: true })); expect($('[data-work-model]')).toBeNull(); expect($('[data-flow-work]')).toBeNull();
  });
});
