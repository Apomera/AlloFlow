// The circuit, clinic, crossing, stimulation and messenger views: every part, route, label and practice case sits on real anatomy.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadTool, makeCtx, newStore, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const source = readFileSync('stem_lab/stem_tool_brainatlas.js', 'utf8').replace(/\r\n/g, '\n');
const flags = { strokeTerritories: 'isStrokeTerritory', cerebellumClinic: 'isCerebellumClinic', brainstemCrossSection: 'isBrainstemCross', csfHydrocephalus: 'isCsfHydro', homunculus: 'isHomunculus', visualPathway: 'isVisualPathway', languageNetwork: 'isLanguageNetwork', basalGangliaLoop: 'isBasalGanglia', limbicPapezLoop: 'isLimbicPapez', cranialNervesWillis: 'isCranialWillis', crossLateral: 'isCrossLateral' };
const views = Object.keys(flags);
const chemicals = ['dopamine', 'serotonin', 'norepinephrine', 'acetylcholine', 'gaba', 'glutamate', 'glycine', 'histamine', 'endorphins', 'substance_p', 'oxytocin', 'vasopressin', 'melatonin', 'nitric_oxide', 'anandamide', 'atp_adenosine', 'neuropeptide_y', 'epinephrine'];
const { make, contains, items, spline, guides, folds, fetalLength, groove, plans, spikeState, growth: density } = new Function(sliceBetween(source, 'var BRAIN_ATLAS_MODEL_NAME_FIXES', '\nvar BA_ANATOMY_LANDMARKS') + sliceBetween(source, 'var BA_SPIKE_SAMPLES', '\nfunction __alloBrainAtlasVoltageLabel(') + `
  function make(flag, d, regions) {
    var currentView = { regions: regions || [] }, upd = function () {}, t = function (key, fallback, values) { return Object.keys(values || {}).reduce(function (text, name) { return text.replace('{' + name + '}', values[name]); }, fallback); }; currentView[flag] = true;
    ${sliceBetween(source, 'function brainAtlasScene() {', '\n          var scene = brainAtlasScene();')}
    ${sliceBetween(source, 'function brainAtlasMythShort()', '\n          function brainAtlasMythPanel()')}
    return { scene: brainAtlasScene(), sites: brainAtlasStimSites, chems: brainAtlasChems, say: brainAtlasChemSay, split: function (test) { return brainAtlasSplitResult(test); },
      night: brainAtlasNight, nightWave: brainAtlasNightWave, electrodes: brainAtlasEegSites, eeg: brainAtlasEegState, growth: brainAtlasGrowth, syn: brainAtlasSyn, synParts: brainAtlasSynParts, synAllowed: brainAtlasSynAllowed, synSay: brainAtlasSynStepSay,
      cellTests: brainAtlasNeuronTests, cellPart: brainAtlasNeuronPart, growAge: brainAtlasGrowAge, growSay: brainAtlasGrowSay, ageName: brainAtlasAgeName, mythPicture: brainAtlasMythPicture, trip: brainAtlasJourney, stopTime: brainAtlasStopTime };
  }
  return { make: make, contains: __alloBrainPlateContains, items: __alloBrainPlateItems, spline: __alloBrainSpline, guides: BA_BASE_GUIDES, folds: BA_FETAL_FOLDS, fetalLength: __alloFetalLength, groove: __alloFetalGroove, plans: BA_SPIKE_PLANS, spikeState: __alloBrainAtlasSpikeState, growth: __alloGrowthAt };`)();
// A page's own list of parts, read from the tool.
const regionsOf = view => new Function('t', `return ({${sliceBetween(source, `            ${view}: {`, '\n            },')}}}).${view}.regions`)((key, fallback) => fallback);
const scenes = Object.fromEntries(views.map(view => [view, make(flags[view], {}).scene]));
const messenger = id => make('isNT', { ntMap: true, selectedRegion: id }, chemicals.map(name => ({ id: name, name })));

const lit = (scene, entry) => items((entry[2] || {}).from || scene.panels[entry[0]].key).filter(item => new RegExp(entry[1]).test(item.name) && !/white_matter/.test(item.name) && (!entry[2]?.side || item.side === entry[2].side));
const place = (scene, panel, x, y) => [scene.panels[panel].x + x * scene.panels[panel].s, scene.panels[panel].y + y * scene.panels[panel].s];
const routePoints = (scene, route) => route.pts.map(p => p.length > 2 ? place(scene, ...p) : place(scene, route.p, ...p));
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// Shortest canvas distance from a point to anything drawn for a part: 0 when the point is on it.
function reach(scene, id, at, skipRoutes) {
  let best = Infinity;
  for (const entry of scene.lit[id] || []) for (const item of lit(scene, entry)) {
    const panel = scene.panels[entry[0]], dy = entry[2]?.dy || 0, local = [(at[0] - panel.x) / panel.s, (at[1] - panel.y) / panel.s - dy];
    if (contains(item, ...local)) return 0;
    for (const ring of item.rings) for (const p of ring) best = Math.min(best, gap(p, local) * panel.s);
  }
  for (const spot of (scene.spots || []).filter(entry => entry[0] === id)) for (const x of spot[7] ? [spot[2], 1000 - spot[2]] : [spot[2]]) {
    const s = scene.panels[spot[1]].s, centre = place(scene, spot[1], x, spot[3]);
    best = Math.min(best, Math.max(0, gap(centre, at) - Math.max(spot[4], spot[5]) * s));
  }
  if (!skipRoutes) for (const route of scene.routes.filter(entry => entry.ids?.includes(id))) for (const p of spline(routePoints(scene, route))) best = Math.min(best, gap(p, at));
  return best;
}

const flatten = node => !node || typeof node !== 'object' ? [] : (Array.isArray(node) ? node.flatMap(flatten) : [node, ...flatten(node.props?.children)]);
const text = node => node == null || typeof node === 'boolean' ? '' : (Array.isArray(node) ? node.map(text).join('') : (typeof node === 'object' ? text(node.props?.children) : String(node)));
function context2d() {
  const stack = [], state = { font: '10px sans-serif', texts: [] };
  state.fillText = (value, x, y) => state.texts.push({ value, x, y, size: parseFloat(/([\d.]+)px/.exec(state.font)[1]) });
  state.clearRect = () => { state.texts = []; };
  state.save = () => stack.push(state.font); state.restore = () => { state.font = stack.pop() || state.font; };
  state.measureText = value => ({ width: String(value).length * (parseFloat(/([\d.]+)px/.exec(state.font)?.[1]) || 10) * 0.56 });
  state.createLinearGradient = state.createRadialGradient = () => ({ addColorStop() {} });
  return new Proxy(state, { get: (target, key) => key in target ? target[key] : () => {} });
}
function setup(view, width = 1160, state = {}) {
  const tool = loadTool('stem_lab/stem_tool_brainatlas.js', 'brainAtlas'), store = newStore({ brainAtlas: { view, ...state } }), canvas = document.createElement('canvas'), ctx = context2d(), announceToSR = vi.fn();
  let nodes, node;
  canvas.getContext = () => ctx;
  Object.defineProperties(canvas, { clientWidth: { get: () => width }, clientHeight: { get: () => width * canvas.height / canvas.width }, clientLeft: { value: 0 }, clientTop: { value: 0 }, offsetWidth: { get: () => width }, offsetHeight: { get: () => canvas.clientHeight } });
  canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width, height: canvas.clientHeight });
  document.body.appendChild(canvas);
  const render = () => {
    nodes = flatten(tool.render(makeCtx({ announceToSR }, store))); node = nodes.find(el => el.props?.['data-brainatlas-canvas'] === 'true');
    canvas.width = node.props.width; canvas.height = node.props.height; node.ref(canvas);
  };
  render();
  const all = attribute => nodes.filter(el => el.props?.[attribute] !== undefined);
  return { store, canvas, ctx, render, all, data: () => store.toolData.brainAtlas, get: (attribute, value) => all(attribute).find(el => value === undefined || el.props[attribute] === value),
    press(attribute, value) { this.get(attribute, value).props.onClick(); render(); },
    // tap only chooses; click also redraws, which is far slower.
    tap(x, y) { node.props.onClick({ currentTarget: canvas, target: canvas, clientX: x / canvas.width * width, clientY: y / canvas.height * canvas.clientHeight }); },
    click(x, y) { this.tap(x, y); render(); } };
}
vi.setConfig({ testTimeout: 60000 });
beforeEach(() => {
  resetStemLab(); vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({ matches: true })); vi.stubGlobal('requestAnimationFrame', vi.fn(() => 1)); vi.stubGlobal('cancelAnimationFrame', vi.fn());
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
});
afterEach(() => {
  window.__alloBrainAtlasCanvasCleanup?.(); document.querySelectorAll('canvas, #allo-live-brainatlas').forEach(el => el.remove());
  vi.clearAllTimers(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals();
});

describe('anatomy behind the circuit and clinic views', () => {
  it.each(views)('%s: every colored part is found in the model', view => {
    const scene = scenes[view];
    for (const [id, entries] of Object.entries(scene.lit)) for (const entry of entries) expect(lit(scene, entry).length, `${id} ${entry[1]}`).toBeGreaterThan(0);
    for (const id of [...Object.keys(scene.lit), ...(scene.spots || []).map(spot => spot[0]), ...scene.marks.map(mark => mark[0])]) expect(scene.colors[id], id).toMatch(/^#[0-9a-f]{6}$/);
  });

  it.each(views.filter(view => view !== 'homunculus' && view !== 'cranialNervesWillis'))('%s: every name points at its own part', view => {
    const scene = scenes[view], onCutLine = view === 'brainstemCrossSection' ? ['midbrain_cross_section', 'pons_cross_section', 'medulla_cross_section'] : [], drawnIn = { strokeTerritories: ['watershed_stroke'], languageNetwork: ['arcuate_language'], visualPathway: ['retina_visual'] }[view] || [];
    for (const mark of scene.marks.filter(entry => entry[1] !== null && !onCutLine.includes(entry[0]) && !drawnIn.includes(entry[0]))) expect(reach(scene, mark[0], place(scene, mark[1], mark[2], mark[3])), mark[0]).toBeLessThan(9);
  });

  it('cranialNervesWillis: every nerve and artery name points at its drawn guide', () => {
    const scene = scenes.cranialNervesWillis;
    for (const mark of scene.marks.filter(entry => !scene.lit[entry[0]])) {
      const kind = /_cn_|cranial/.test(mark[0]) ? 'nerves' : 'willis';
      const near = Math.min(...guides[kind].flatMap(path => spline(path[1]).flatMap(p => [gap(p, [mark[2], mark[3]]), gap([1000 - p[0], p[1]], [mark[2], mark[3]])])));
      expect(near, mark[0]).toBeLessThan(12);
    }
  });

  it.each(views)('%s: routes start and end at the parts they join', view => {
    const scene = scenes[view];
    for (const route of scene.routes.filter(entry => entry.ids && !entry.plain)) {
      const points = routePoints(scene, route);
      if (view === 'crossLateral') {
        // These paths run on to a hand or an eye, so the path itself must pass every place it is named for.
        for (const id of route.ids.filter(id => id !== 'fixation_task_cross')) expect(Math.min(...points.map(point => reach(scene, id, point, true))), `${route.id} ${id}`).toBeLessThan(24);
        continue;
      }
      const ends = [points[0], points[points.length - 1]].map(end => Math.min(...route.ids.map(id => reach(scene, id, end, true))));
      // The eyes, hands and the outer fluid space are drawn, not modelled, so one end may be free there.
      const free = view === 'visualPathway' || view === 'csfHydrocephalus';
      expect(free ? Math.min(...ends) : Math.max(...ends), route.id).toBeLessThan(24);
    }
  });

  it.each(views)('%s: cases refer to parts, routes and tissue that exist', view => {
    const scene = scenes[view], named = scene.marks.map(mark => mark[0]), routes = scene.routes.map(route => route.id);
    expect(new Set(named).size).toBe(named.length);
    expect(new Set(routes).size).toBe(routes.length);
    expect(scene.cases.length).toBeGreaterThanOrEqual(4);
    expect(new Set(scene.cases.map(entry => entry.id)).size).toBe(scene.cases.length);
    for (const entry of scene.cases) {
      for (const id of [...entry.answer, ...(entry.accept || [])]) expect(named, entry.id).toContain(id);
      for (const effect of [entry.effect, entry.after].filter(Boolean)) {
        for (const id of Object.keys(effect.weights || {})) expect(routes, entry.id).toContain(id);
        for (const id of effect.swell || []) expect(Object.keys(scene.lit), entry.id).toContain(id);
        for (const cut of effect.cuts || []) expect(reach(scene, entry.answer[0], place(scene, ...cut)), entry.id).toBeLessThan(26);
      }
    }
  });

  it('keeps the visual fields and fibers consistent: an injury on the left loses the right side of the view', () => {
    const scene = scenes.visualPathway, start = id => scene.routes.find(route => route.id === id).pts[0][0], end = id => scene.routes.find(route => route.id === id).pts.at(-1)[0];
    expect(start('nearL')).toBeLessThan(500); expect(end('nearL')).toBeLessThan(500);
    expect(start('farL')).toBeGreaterThan(500); expect(end('farL')).toBeLessThan(500);
    const field = id => scene.cases.find(entry => entry.id === id).field;
    expect(field('sides')).toEqual(['left', 'right']);
    for (const entry of scene.cases.filter(item => item.effect.cuts[0][1] < 460 && item.id !== 'oneeye')) expect(entry.field.every(part => /right/i.test(part)), entry.id).toBe(true);
    const meyer = scene.routes.find(route => route.id === 'lowL').pts, upper = scene.routes.find(route => route.id === 'upL').pts;
    expect(Math.min(...meyer.map(p => p[1]))).toBeLessThan(meyer[0][1]);
    expect(Math.min(...upper.map(p => p[1]))).toBe(upper[0][1]);
  });
});

describe('drawing and choosing parts', () => {
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  it.each(views.flatMap(view => [[view, 1160, 'medium'], [view, 900, 'large'], [view, 700, 'large'], [view, 330, 'medium']]))('%s at %ipx with %s labels: names stay on the canvas, apart, and selectable', (view, width, diagramLabelSize) => {
    const s = setup(view, width, { diagramLabelSize }), targets = [...s.canvas._brainDiagramTargets];
    expect(targets.map(target => target.id).sort()).toEqual(scenes[view].marks.map(mark => mark[0]).sort());
    targets.forEach((a, index) => {
      expect(a.x, a.id).toBeGreaterThanOrEqual(0); expect(a.y, a.id).toBeGreaterThan(0.12); expect(a.x + a.w, a.id).toBeLessThanOrEqual(1); expect(a.y + a.h, a.id).toBeLessThanOrEqual(1);
      if (!s.canvas._brainSceneNumbers) targets.slice(index + 1).forEach(b => expect(overlap(a, b), `${a.id} ${b.id}`).toBe(false));
      // Numbered dots are round, so compare centres instead of boxes.
      else targets.slice(index + 1).forEach(b => expect(Math.hypot((a.x + a.w / 2 - b.x - b.w / 2) * s.canvas.width, (a.y + a.h / 2 - b.y - b.h / 2) * s.canvas.height), `${a.id} ${b.id}`).toBeGreaterThan(a.w * s.canvas.width * 0.93));
    });
    for (const target of targets) { s.tap((target.x + target.w / 2) * s.canvas.width, (target.y + target.h / 2) * s.canvas.height); expect(s.data().selectedRegion).toBe(target.id); }
    expect(s.canvas._brainSceneNumbers).toBe(width < 720);
    for (const record of s.ctx.texts) expect(record.value).not.toContain('\u2026');
  });

  it.each(views)('%s: numbers on a phone match the list below the picture', view => {
    const s = setup(view, 330), numbers = s.ctx.texts.filter(record => /^\d+$/.test(record.value));
    const buttons = s.all('data-brainatlas-scene-name');
    expect(s.get('data-brainatlas-fit').props['data-brainatlas-fit']).toBe('overview');
    expect(numbers.map(record => record.value)).toEqual(buttons.map((_, index) => String(index + 1)));
    expect(numbers.every(record => record.size * 330 / s.canvas.width >= 11)).toBe(true);
    buttons.forEach((button, index) => expect(s.canvas._brainDiagramTargets[index].id).toBe(button.props['data-brainatlas-scene-name']));
    s.press('data-brainatlas-scene-name', scenes[view].marks[1][0]);
    expect(s.get('data-brainatlas-scene-name', scenes[view].marks[1][0]).props['aria-pressed']).toBe('true');
  });

  it.each([['strokeTerritories', 'pca_stroke_territory', 0], ['cerebellumClinic', 'deep_nuclei_cerebellum', 0], ['csfHydrocephalus', 'cerebral_aqueduct_csf', 0], ['languageNetwork', 'angular_language', 0], ['basalGangliaLoop', 'gpe_bg', 0], ['limbicPapezLoop', 'cingulate_limbic', 0]])('%s: selecting the tissue itself chooses %s', (view, id, index) => {
    const scene = scenes[view], entry = scene.lit[id][index], item = lit(scene, entry)[0], s = setup(view);
    s.click(...place(scene, entry[0], item.c[0], item.c[1] + (entry[2]?.dy || 0)));
    expect(s.data().selectedRegion).toBe(id);
  });

  it('keeps every name readable, plain and selected', () => {
    const inks = new Function(sliceBetween(source, 'var BA_SCENE_INKS', '\n') + ';return BA_SCENE_INKS;')(), semantic = new Function(sliceBetween(source, 'function brainAtlasSemanticInk(', '\n            if (!canvas._neurons)') + ';return brainAtlasSemanticInk;')();
    const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), light = c => c.map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    expect(source).toContain("ctx.fillStyle = color + '26'");
    for (const color of new Set(views.flatMap(view => Object.values(scenes[view].colors)))) {
      const ink = inks[color] || semantic(color), tinted = rgb(color).map(v => v * 0x26 / 255 + 255 * (1 - 0x26 / 255));
      expect((light(tinted) + 0.05) / (light(rgb(ink)) + 0.05), color).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('lets the colored band and an empty place be chosen in the homunculus', () => {
    const s = setup('homunculus');
    s.click(160 + 489 * 0.64, 196 + 200 * 0.64); expect(s.data().selectedRegion).toBe('leg_foot_hom');
    s.click(480, 700); expect(s.data().selectedRegion).toBeNull();
  });
});

describe('practice cases', () => {
  it.each(views)('%s: every case can be tried, retried and solved on the picture', view => {
    const s = setup(view), scene = scenes[view];
    expect(s.get('data-brainatlas-case-state')).toBeUndefined();
    scene.cases.forEach((entry, index) => {
      if (index) s.press('data-brainatlas-case-next'); else s.press('data-brainatlas-case', entry.id);
      expect(s.data().selectedRegion).toBeNull();
      expect(s.get('data-brainatlas-case-state').props['data-brainatlas-case-state']).toBe('ask');
      expect(text(s.get('data-brainatlas-case-state'))).toContain(entry.clue);
      expect(text(s.get('data-brainatlas-case-state'))).not.toContain(entry.why);
      const spot = id => { const target = s.canvas._brainDiagramTargets.find(item => item.id === id); return [(target.x + target.w / 2) * s.canvas.width, (target.y + target.h / 2) * s.canvas.height]; };
      const wrong = scene.marks.map(mark => mark[0]).find(id => ![...entry.answer, ...(entry.accept || [])].includes(id));
      s.click(...spot(wrong));
      expect(s.get('data-brainatlas-case-state').props['data-brainatlas-case-state']).toBe('retry');
      expect(s.data().selectedRegion).toBeNull();
      s.click(...spot(entry.answer[0]));
      expect(s.get('data-brainatlas-case-state').props['data-brainatlas-case-state']).toBe('solved');
      expect(text(s.get('data-brainatlas-case-state'))).toContain(entry.why);
      expect(s.data().selectedRegion).toBe(entry.answer[0]);
    });
    expect(text(s.get('data-brainatlas-case-panel'))).toContain(`${scene.cases.length} of ${scene.cases.length} solved`);
  });

  it('keeps the answer out of the picture until a case is solved', () => {
    for (const view of views) for (const entry of scenes[view].cases.filter(item => item.now)) expect(Object.keys(entry.effect), `${view} ${entry.id}`).toEqual(['swell']);
  });

  it('shows an answer on request without counting it as solved, and keeps cases to their own view', () => {
    const s = setup('visualPathway'), entry = scenes.visualPathway.cases[1];
    s.press('data-brainatlas-case', entry.id);
    expect(s.all('data-brainatlas-case-option').length).toBeGreaterThan(3);
    s.press('data-brainatlas-case-show');
    expect(text(s.get('data-brainatlas-case-state'))).toContain('Answer: Chiasm.');
    expect(text(s.get('data-brainatlas-case-panel'))).toContain('0 of 6 solved');
    s.store.toolData.brainAtlas.view = 'homunculus'; s.render();
    expect(s.get('data-brainatlas-case-state')).toBeUndefined();
    s.store.toolData.brainAtlas.view = 'visualPathway'; s.render(); s.press('data-brainatlas-case-close');
    expect(s.get('data-brainatlas-case-state')).toBeUndefined();
  });

  it('says that cases cannot diagnose and when to get emergency help', () => {
    for (const view of views) expect(text(setup(view).get('data-brainatlas-case-note'))).toMatch(/cannot diagnose anyone.*emergency help/);
  });
});

const apart = (s, count) => {
  const targets = [...s.canvas._brainDiagramTargets];
  expect(targets).toHaveLength(count);
  targets.forEach((a, index) => {
    expect(a.x, a.id).toBeGreaterThanOrEqual(0); expect(a.y, a.id).toBeGreaterThan(0.1); expect(a.x + a.w, a.id).toBeLessThanOrEqual(1); expect(a.y + a.h, a.id).toBeLessThanOrEqual(1);
    if (!s.canvas._brainSceneNumbers) targets.slice(index + 1).forEach(b => expect(a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y, `${a.id} ${b.id}`).toBe(false));
  });
  for (const record of s.ctx.texts) expect(record.value).not.toContain('\u2026');
};
const painted = s => s.ctx.texts.map(record => record.value).join(' ');
const middle = (s, id) => { const target = s.canvas._brainDiagramTargets.find(item => item.id === id); return [(target.x + target.w / 2) * s.canvas.width, (target.y + target.h / 2) * s.canvas.height]; };

describe('Stimulation Lab on the real brain', () => {
  const { scene, sites } = make('isStim', {});
  it('keeps every electrode place and name on its own area, in the order of the questions', () => {
    for (const site of sites()) expect(reach(scene, site[0], place(scene, site[1], site[2], site[3])), site[4]).toBe(0);
    for (const mark of scene.marks) expect(reach(scene, mark[0], place(scene, mark[1], mark[2], mark[3])), mark[0]).toBeLessThan(9);
    const targets = [...sliceBetween(source, 'var STIM_SCENARIOS = [', '\n          ];').matchAll(/target: '([^']+)'/g)].map(match => match[1]);
    const clues = [/motor/, /somatosensory/, /visual/, /auditory/, /Broca/, /Wernicke/, /temporal-lobe/, /amygdala/, /hypothalamus/, /prefrontal/], names = [/Motor/, /Sensory/, /Visual/, /Hearing/, /Broca/, /Wernicke/, /Temporal/, /Amygdala/, /Hypothalamus/, /Front/];
    expect(targets).toHaveLength(10);
    targets.forEach((target, index) => { expect(target).toMatch(clues[index]); expect(sites()[index][4]).toMatch(names[index]); });
  });

  it.each([[1160, 'medium'], [900, 'large'], [330, 'medium']])('at %ipx with %s labels: names stay apart and move the electrode', (width, diagramLabelSize) => {
    const s = setup('stimulate', width, { diagramLabelSize }); apart(s, 7);
    s.click(...middle(s, 'stim_visual_map')); expect(s.data().stimIdx).toBe(2);
    s.click(...middle(s, 'stim_language_map')); expect(s.data().stimIdx).toBe(4);
    s.click(...middle(s, 'stim_language_map')); expect(s.data().stimIdx).toBe(5);
    s.click(...middle(s, 'stim_language_map')); expect(s.data().stimIdx).toBe(4);
  });

  it('tells what the person says only after a guess', () => {
    const s = setup('stimulate');
    sites().forEach((site, index) => {
      s.press('data-brainatlas-stim-site', String(index));
      expect(s.get('data-brainatlas-stim-site', String(index)).props['aria-pressed']).toBe('true');
      expect(painted(s)).not.toContain(site[5]); expect(painted(s)).toContain('Make a guess below');
      s.all('role').filter(node => node.props.role === 'radio')[0].props.onClick(); s.render();
      expect(painted(s)).toContain(site[5]);
    });
    expect(s.data().stimIdx).toBe(9);
    s.all('aria-label').find(node => node.props['aria-label'] === 'Next stimulation').props.onClick(); s.render();
    expect(s.data().stimIdx).toBe(0); expect(s.data().stimFeedback).toBeNull();
  });

  it.each([['x'], [-3], [1e9], [{}], [4.7]])('survives a damaged saved electrode place: %o', stimIdx => {
    const s = setup('stimulate', 1160, { stimIdx });
    expect(s.all('data-brainatlas-stim-site').filter(node => node.props['aria-pressed'] === 'true')).toHaveLength(1);
    apart(s, 7);
  });
});

describe('split-brain test', () => {
  const outcomes = [[false, 'left', 'key', /key/, /key/], [false, 'right', 'ring', /ring/, /ring/], [false, 'both', 'both', /both/, /both/], [true, 'left', 'none', /key/, /guess/], [true, 'right', 'ring', /guess/, /ring/], [true, 'both', 'ring', /key/, /ring/]];
  it.each(outcomes)('bridge cut %s, word on the %s: speech reports %s', (cut, flash, answer, left, right) => {
    const s = setup('crossLateral');
    s.press('data-brainatlas-split-bridge', cut ? 'cut' : 'joined'); s.press('data-brainatlas-split-flash', flash);
    expect(s.get('data-brainatlas-split-result').props['data-brainatlas-split-result']).toBe(''); expect(painted(s)).toContain('?');
    const wrong = ['key', 'ring', 'both', 'none'].find(id => id !== answer);
    s.press('data-brainatlas-split-guess', wrong); expect(s.get('data-brainatlas-split-result').props['data-brainatlas-split-result']).toBe('retry');
    s.press('data-brainatlas-split-guess', answer); expect(s.get('data-brainatlas-split-result').props['data-brainatlas-split-result']).toBe('right');
    const said = text(s.get('data-brainatlas-split-result'));
    expect(/The left hand ([^.]+)\./.exec(said)[1]).toMatch(left); expect(/The right hand ([^.]+)\./.exec(said)[1]).toMatch(right);
    expect(painted(s)).not.toContain('?');
    s.press('data-brainatlas-split-flash', flash); expect(s.data().splitTask.guess).toBe('');
  });

  it('sends each word to the opposite half and marks the cut', () => {
    const at = (splitTask, id) => make('isCrossLateral', { splitTask }).scene.routes.find(route => route.id === id);
    const key = at({ flash: 'both' }, 'seeKey').pts, ring = at({ flash: 'both' }, 'seeRing').pts;
    expect(key[0][0]).toBeLessThan(500); expect(key.at(-1)[0]).toBeGreaterThan(500);
    expect(ring[0][0]).toBeGreaterThan(500); expect(ring.at(-1)[0]).toBeLessThan(500);
    expect(at({ flash: 'right' }, 'seeKey')).toBeUndefined(); expect(at({ flash: 'left' }, 'seeRing')).toBeUndefined();
    expect(make('isCrossLateral', { splitTask: { cut: true } }).scene.state.cuts).toHaveLength(1);
    expect(make('isCrossLateral', { splitTask: { cut: false } }).scene.state.cuts).toHaveLength(0);
    for (const id of ['moveR', 'moveL', 'touchL', 'touchR']) { const pts = at({}, id).pts; expect((pts[0][0] - 500) * (pts.at(-1)[0] - 500), id).toBeLessThan(0); }
  });

  it.each([['text'], [null], [[]], [{ flash: 'up', guess: 7, cut: 'no' }]])('survives a damaged saved test: %o', splitTask => {
    const s = setup('crossLateral', 1160, { splitTask });
    expect(s.all('data-brainatlas-split-flash').filter(node => node.props['aria-pressed'] === 'true')).toHaveLength(1);
    apart(s, 8);
  });
});

describe('chemical messengers through the brain', () => {
  it.each([[''], ...chemicals.map(id => [id])])('%s: sources, names and routes sit on their real parts', id => {
    const { scene, say, chems } = messenger(id);
    for (const [part, entries] of Object.entries(scene.lit)) for (const entry of entries) expect(lit(scene, entry).length, `${part} ${entry[1]}`).toBeGreaterThan(0);
    expect(new Set(scene.marks.map(mark => mark[0])).size).toBe(scene.marks.length);
    for (const mark of scene.marks) { expect(scene.colors[mark[0]], mark[0]).toMatch(/^#[0-9a-f]{6}$/); if (mark[1] !== null) expect(reach(scene, mark[0], place(scene, mark[1], mark[2], mark[3])), mark[0]).toBeLessThan(9); }
    for (const route of scene.routes) { const points = routePoints(scene, route); for (const end of [points[0], points.at(-1)]) expect(Math.min(...route.ids.map(part => reach(scene, part, end, true))), route.id).toBeLessThan(24); }
    for (const entry of scene.cases) expect(scene.names[entry.answer[0]], entry.id).toBeTruthy();
    if (id) for (const mark of scene.marks) expect(say(mark[0]), mark[0]).toMatch(/\.$/);
    else { expect(Object.keys(chems()).sort()).toEqual([...chemicals].sort()); expect(scene.marks.map(mark => mark[0]).sort()).toEqual(chemicals.filter(name => chems()[name].from.length).sort()); }
  });

  it.each([[1160, 'medium'], [900, 'large'], [330, 'medium']])('all sources at %ipx with %s labels: names stay apart and open their messenger', (width, diagramLabelSize) => {
    const s = setup('neurotransmitters', width, { ntMap: true, diagramLabelSize }); apart(s, 12);
    s.click(...middle(s, 'histamine')); expect(s.data().selectedRegion).toBe('histamine');
    expect(s.get('data-brainatlas-chem-guide').props['data-brainatlas-chem-guide']).toBe('histamine');
  });

  it.each(chemicals)('%s: names stay apart, and each place can be chosen in the picture or from the list', id => {
    const count = messenger(id).scene.marks.length;
    const s = setup('neurotransmitters', 1160, { ntMap: true, selectedRegion: id }); apart(s, count);
    const last = s.all('data-brainatlas-chem-route').at(-1).props['data-brainatlas-chem-route'];
    s.click(...middle(s, last)); expect(s.data().chemRoute).toBe(`${id}:${last}`); expect(s.data().selectedRegion).toBe(id);
    expect(s.get('data-brainatlas-chem-route', last).props['aria-pressed']).toBe('true');
    s.press('data-brainatlas-chem-route', last); expect(s.data().chemRoute).toBe('');
    apart(setup('neurotransmitters', 900, { ntMap: true, selectedRegion: id, diagramLabelSize: 'large' }), count);
  });

  it('switches between the synapse and the brain, and steps back from an empty place', () => {
    const s = setup('neurotransmitters'), modes = () => s.all('type').filter(node => node.props.type === 'button').length;
    expect(s.canvas.height).toBe(780); const before = modes();
    s.press('data-brainatlas-chem-view', 'map'); expect(s.canvas.height).toBe(780); expect(modes()).not.toBe(before);
    s.press('data-brainatlas-chem', 'dopamine'); s.press('data-brainatlas-chem-route', 'want');
    expect(text(s.get('data-brainatlas-chem-guide'))).toMatch(/more to do with wanting/);
    s.press('data-brainatlas-chem', 'serotonin'); expect(s.all('data-brainatlas-chem-route').every(node => node.props['aria-pressed'] === 'false')).toBe(true);
    s.press('data-brainatlas-chem-route', 'mood'); s.click(520, 770); expect(s.data().chemRoute).toBe(''); expect(s.data().selectedRegion).toBe('serotonin');
    s.click(520, 770); expect(s.data().selectedRegion).toBeNull();
    s.press('data-brainatlas-chem-view', 'synapse'); expect(s.canvas.height).toBe(780);
  });

  it('solves every case from the picture and then shows the routes of the answer', () => {
    const s = setup('neurotransmitters', 1160, { ntMap: true }), { scene } = messenger('');
    scene.cases.forEach((entry, index) => {
      if (index) s.press('data-brainatlas-case-next'); else s.press('data-brainatlas-case', entry.id);
      expect(s.data().selectedRegion).toBeNull(); expect(s.canvas._brainDiagramTargets).toHaveLength(12);
      s.click(...middle(s, entry.answer[0] === 'oxytocin' ? 'dopamine' : 'oxytocin')); expect(s.get('data-brainatlas-case-state').props['data-brainatlas-case-state']).toBe('retry');
      s.click(...middle(s, entry.answer[0])); expect(s.get('data-brainatlas-case-state').props['data-brainatlas-case-state']).toBe('solved');
      expect(text(s.get('data-brainatlas-case-state'))).toContain(entry.why); expect(s.data().selectedRegion).toBe(entry.answer[0]);
      expect(s.all('data-brainatlas-chem-route').length).toBeGreaterThan(1);
    });
  });

  it.each([['dopamine:nowhere'], ['serotonin:mood'], [42], [{}]])('ignores a saved route that does not fit: %o', chemRoute => {
    const s = setup('neurotransmitters', 1160, { ntMap: true, selectedRegion: 'dopamine', chemRoute });
    expect(s.all('data-brainatlas-chem-route').every(node => node.props['aria-pressed'] === 'false')).toBe(true);
  });
});

const plain = scene => { for (const mark of scene.marks) { expect(scene.colors[mark[0]], mark[0]).toMatch(/^#[0-9a-f]{6}$/); expect(scene.names[mark[0]], mark[0]).toBeTruthy(); } expect(new Set(scene.marks.map(mark => mark[0])).size).toBe(scene.marks.length); };
const solve = (s, scene) => scene.cases.forEach((entry, index) => {
  if (index) s.press('data-brainatlas-case-next'); else s.press('data-brainatlas-case', entry.id);
  expect(text(s.get('data-brainatlas-case-state'))).toContain(entry.clue); expect(text(s.get('data-brainatlas-case-state'))).not.toContain(entry.why);
  const other = s.all('data-brainatlas-case-option').map(node => node.props['data-brainatlas-case-option']).find(id => ![...entry.answer, ...(entry.accept || [])].includes(id));
  s.press('data-brainatlas-case-option', other); expect(s.get('data-brainatlas-case-state').props['data-brainatlas-case-state'], entry.id).toBe('retry');
  s.press('data-brainatlas-case-option', entry.answer[0]); expect(s.get('data-brainatlas-case-state').props['data-brainatlas-case-state'], entry.id).toBe('solved');
  expect(text(s.get('data-brainatlas-case-state'))).toContain(entry.why);
});

describe('the note under each picture', () => {
  it.each(['neuron', 'synapses', 'neuromyths', 'signalJourney'])('%s: mentions cases only where there are some', view => {
    const s = setup(view), note = text(s.get('data-brainatlas-case-note')), cases = ['neuron', 'synapses'].includes(view);
    expect(/its cases/.test(note)).toBe(cases); expect(s.get('data-brainatlas-case-panel') !== undefined).toBe(cases); expect(note).toMatch(/simplified for learning/);
  });
  it.each([...views, 'stimulate', 'sleepStages', 'eegWaves', 'neurotransmitters', 'prenatalDevelopment'])('%s: talks only about what the picture has', view => {
    const note = text(setup(view).get('data-brainatlas-case-note')), scene = make({ ...flags, stimulate: 'isStim', sleepStages: 'isSleep', eegWaves: 'isEEG', neurotransmitters: 'isNT', prenatalDevelopment: 'isPrenatal' }[view], {}).scene;
    expect(/Dashed outlines/.test(note)).toBe(view !== 'prenatalDevelopment' && ((scene.spots || []).length > 0 || view === 'cranialNervesWillis'));
    expect(/every baby/.test(note)).toBe(view === 'prenatalDevelopment'); expect(/emergency help/.test(note)).toBe(view !== 'prenatalDevelopment');
  });
});

describe('one night of sleep', () => {
  const at = (sleepHour, sleepNight) => make('isSleep', { sleepHour, sleepNight }), level = (scene, id) => ({ '#c2410c': 1, '#64748b': 0, '#2563eb': -1 })[scene.colors[id]];
  it('keeps every part on its own tissue in every stage', () => {
    for (const stage of ['awake', 'n1_stage', 'n2_stage', 'n3_sws', 'rem_stage']) {
      const night = at(0).night(), { scene } = at(night.first(stage)); expect(at(night.first(stage)).night().stage).toBe(stage); plain(scene);
      for (const [id, entries] of Object.entries(scene.lit)) for (const entry of entries) expect(lit(scene, entry).length, id).toBeGreaterThan(0);
      for (const mark of scene.marks) { expect(reach(scene, mark[0], place(scene, mark[1], mark[2], mark[3])), mark[0]).toBeLessThan(9); expect(mark[6], mark[0]).toBeTruthy(); }
    }
  });
  it('shows what really changes between waking, deep sleep and REM', () => {
    const awake = at(0).scene, deep = at(0.9).scene, rem = at(7.5).scene, parts = (id, ...levels) => expect([awake, deep, rem].map(scene => level(scene, id)), id).toEqual(levels);
    parts('night_wake', 1, -1, -1); parts('night_switch', -1, 1, 1); parts('night_dream', -1, -1, 1); parts('night_front', 1, -1, -1); parts('night_feeling', 0, -1, 1);
    const height = stage => Math.max(...Array.from({ length: 1200 }, (_, i) => Math.abs(at(0).nightWave(stage, i / 100))));
    expect(height('n3_sws')).toBeGreaterThan(height('awake') * 2); expect(height('n3_sws')).toBeGreaterThan(height('rem_stage') * 2); expect(height('n3_sws')).toBeLessThanOrEqual(1);
  });
  it('gives nights of eight hours, with deep sleep early and REM late, and shows what a short night costs', () => {
    const full = at(0, 'full').night(), short = at(0, 'short').night(), broken = at(0, 'broken').night();
    for (const night of [full, short, broken]) { expect(Object.values(night.spent).reduce((sum, h) => sum + h, 0)).toBeCloseTo(8, 5); night.parts.slice(1).forEach((part, i) => { expect(part[0]).toBeGreaterThan(night.parts[i][0]); expect(part[1]).not.toBe(night.parts[i][1]); }); }
    const half = (night, stage) => { let early = 0, late = 0; for (let h = 0.005; h < 8; h += 0.01) if (night.at(h) === stage) h < 4 ? early++ : late++; return early - late; };
    expect(half(full, 'n3_sws')).toBeGreaterThan(0); expect(half(full, 'rem_stage')).toBeLessThan(0);
    expect(full.spent.n2_stage / 7.75).toBeGreaterThan(0.4); expect(full.spent.n2_stage / 7.75).toBeLessThan(0.6);
    expect(short.spent.n3_sws).toBeCloseTo(full.spent.n3_sws, 5); expect(short.spent.rem_stage).toBeLessThan(full.spent.rem_stage / 2);
    expect(broken.spent.n3_sws).toBeLessThan(full.spent.n3_sws * 0.7); expect(broken.spent.rem_stage).toBeLessThan(full.spent.rem_stage * 0.7);
  });
  it.each([[1160, 'medium'], [900, 'large'], [330, 'medium']])('at %ipx with %s labels: names stay apart and explain themselves', (width, diagramLabelSize) => {
    const s = setup('sleepStages', width, { diagramLabelSize, sleepHour: 3.1 }); apart(s, 8);
    s.click(...middle(s, 'night_dream')); expect(s.data().sleepPart).toBe('night_dream'); expect(text(s.get('data-brainatlas-sleep-panel'))).toMatch(/do not act out their dreams/);
    s.click(...middle(s, 'night_dream')); expect(s.data().sleepPart).toBe('');
  });
  it('moves through the night from the chart, the chips and the slider, and never takes the chart for an answer', () => {
    const s = setup('sleepStages'), x = hour => 236 + hour / 8 * 620;
    s.click(x(0.9), 640); expect(s.data().sleepHour).toBeCloseTo(0.9, 1); expect(s.data().selectedRegion).toBe('n3_sws'); expect(painted(s)).toContain('One night in the brain: N3');
    s.press('data-brainatlas-sleep-stage', 'rem_stage'); expect(painted(s)).toContain('One night in the brain: REM');
    s.press('data-brainatlas-sleep-night', 'short'); expect(text(s.get('data-brainatlas-sleep-total'))).toMatch(/REM sleep 0 h/);
    s.press('data-brainatlas-case', 'fear'); s.click(x(3.1), 640);
    expect(s.get('data-brainatlas-case-state').props['data-brainatlas-case-state']).toBe('ask'); expect(s.data().sleepHour).toBeCloseTo(3.1, 1);
  });
  it('solves every case', () => { const s = setup('sleepStages'); solve(s, at(0).scene); expect(text(s.get('data-brainatlas-case-panel'))).toContain('6 of 6 solved'); });
  it.each([[{ sleepHour: 'x', sleepNight: 7, sleepPart: {} }], [{ sleepHour: 1e9, sleepNight: 'constructor', sleepPart: 'gone' }], [{ sleepHour: null, sleepNight: null }]])('survives damaged saved data: %o', state => { apart(setup('sleepStages', 1160, state), 8); });
});

describe('EEG on the real brain', () => {
  const eeg = (d = {}) => make('isEEG', d).eeg(), bands = ['delta', 'theta', 'alpha', 'beta', 'gamma'];
  it('places 19 electrodes as in the 10-20 layout: odd on the left, even on the right, z in the middle', () => {
    const { scene, electrodes } = make('isEEG', {}), sites = electrodes(); plain(scene);
    expect(sites.map(site => site[0]).sort()).toEqual('C3 C4 Cz F3 F4 F7 F8 Fp1 Fp2 Fz O1 O2 P3 P4 P7 P8 Pz T7 T8'.split(' '));
    for (const [name, x] of sites) expect(Math.sign(x - 500), name).toBe(/z$/.test(name) ? 0 : (Number(name.slice(-1)) % 2 ? -1 : 1));
    const y = name => sites.find(site => site[0] === name)[2]; expect([y('Fp1'), y('Fz'), y('Cz'), y('Pz'), y('O1')]).toEqual([y('Fp1'), y('Fz'), y('Cz'), y('Pz'), y('O1')].sort((a, b) => a - b));
    for (const name of ['C3', 'C4']) { const site = sites.find(entry => entry[0] === name), found = items('superior').filter(item => contains(item, site[1], site[2])).map(item => item.name).join(); expect(found, name).toMatch(/central|frontal|parietal/); }
  });
  it('draws each rhythm at its real speed in the one-second window', () => {
    const range = [[0.5, 4], [4, 8], [8, 13], [13, 30], [30, 100]];
    for (const eegActivity of ['resting', 'sleeping', 'studying']) bands.forEach((name, band) => {
      const state = eeg({ eegActivity }); let turns = 0; for (let i = 1; i <= 40000; i++) if ((state.wave('Cz', band, i / 2000) > 0) !== (state.wave('Cz', band, (i - 1) / 2000) > 0)) turns++;
      expect(turns / 40, `${eegActivity} ${name}`).toBeGreaterThanOrEqual(range[band][0]); expect(turns / 40, `${eegActivity} ${name}`).toBeLessThanOrEqual(range[band][1]);
    });
  });
  it('puts alpha at the back with closed eyes, slow waves in sleep, and false signals where they arise', () => {
    const rest = eeg(), open = eeg({ eegEyes: 'open' }), sleep = eeg({ eegActivity: 'sleeping' }), blink = eeg({ eegNoise: 'blink' }), jaw = eeg({ eegNoise: 'jaw' });
    expect(rest.level('O1', 2)).toBeGreaterThan(rest.level('Fp1', 2) * 1.8); expect(open.level('O1', 2)).toBeLessThan(rest.level('O1', 2) * 0.6);
    expect(sleep.level('Fz', 0)).toBeGreaterThan(rest.level('Fz', 0) * 3);
    const top = (state, site, band) => Math.max(...Array.from({ length: 4000 }, (_, i) => Math.abs(state.wave(site, band, i / 1000))));
    expect(top(blink, 'Fp1', 0)).toBeGreaterThan(top(blink, 'O1', 0) * 2); expect(top(blink, 'Fp1', 0)).toBeGreaterThan(top(rest, 'Fp1', 0) * 2);
    expect(top(jaw, 'T7', 4)).toBeGreaterThan(top(jaw, 'Cz', 4) * 2); expect(top(jaw, 'T8', 4)).toBeGreaterThan(top(rest, 'T8', 4) * 2);
  });
  it('colors the head by the line where a false signal lands, unless a rhythm is chosen', () => {
    expect(eeg().map).toBe(2); expect(eeg({ eegNoise: 'blink' }).map).toBe(0); expect(eeg({ eegNoise: 'jaw' }).map).toBe(3);
    expect(make('isEEG', { eegNoise: 'jaw', selectedRegion: 'alpha_wave' }, bands.map(name => ({ id: name + '_wave', name }))).eeg().map).toBe(2);
  });
  it('keeps every trace inside its row', () => {
    const gain = JSON.parse(/eegGain = (\[[^\]]+\])/.exec(source)[1]);
    for (const eegActivity of ['resting', 'sleeping', 'studying', 'exercise', 'meditating']) for (const eegNoise of ['', 'blink', 'jaw']) { const state = eeg({ eegActivity, eegNoise }); for (const site of ['Fp1', 'Fz', 'T7', 'O1']) for (let band = 0; band < 5; band++) { let top = 0; for (let i = 0; i < 12000; i++) top = Math.max(top, Math.abs(state.wave(site, band, i * 0.005))); expect(top * gain[band], [eegActivity, eegNoise, site, bands[band]].join(' ')).toBeLessThan(34); } }
  });
  it.each([[1160, 'medium'], [900, 'large'], [330, 'medium']])('at %ipx with %s labels: names stay apart, electrodes and rhythms can be chosen', (width, diagramLabelSize) => {
    const s = setup('eegWaves', width, { diagramLabelSize }), { electrodes } = make('isEEG', {}); apart(s, 5);
    for (const [name, x, y] of electrodes()) { s.tap(84 + x * 0.31, 170 + y * 0.31); expect(s.data().eegSite).toBe(name); }
    s.click(600, 236 + 84 * 2.5); expect(s.data().selectedRegion).toBe('alpha_wave');
  });
  it('lets nobody blink with closed eyes or in sleep', () => {
    expect(eeg({ eegNoise: 'blink' }).open).toBe(true); expect(eeg({ eegNoise: 'blink', eegActivity: 'sleeping' }).noise).toBe('');
    const s = setup('eegWaves', 1160, { eegNoise: 'blink', eegEyes: 'open' }); s.press('data-brainatlas-eeg-eyes', 'closed'); expect(s.data().eegNoise).toBe('');
    expect(setup('eegWaves', 1160, { eegActivity: 'sleeping' }).all('data-brainatlas-eeg-noise').map(node => node.props['data-brainatlas-eeg-noise'])).toEqual(['none', 'jaw']);
  });
  it('offers open and closed eyes only while resting or meditating, and names the source of a false signal', () => {
    const s = setup('eegWaves'); expect(s.all('data-brainatlas-eeg-eyes')).toHaveLength(2);
    s.press('data-brainatlas-eeg-noise', 'blink'); s.press('data-brainatlas-eeg-site', 'Fp2'); expect(text(s.get('data-brainatlas-eeg-panel-tools'))).toMatch(/come from the eyes, not from the brain/);
    expect(setup('eegWaves', 1160, { eegActivity: 'studying' }).all('data-brainatlas-eeg-eyes')).toHaveLength(0);
  });
  it('solves every case', () => { const s = setup('eegWaves'); solve(s, make('isEEG', {}).scene); expect(text(s.get('data-brainatlas-case-panel'))).toContain('5 of 5 solved'); });
  it.each([[{ eegSite: 'Q9', eegNoise: 5, eegEyes: {}, eegActivity: 'dancing' }], [{ eegSite: null, eegNoise: null }]])('survives damaged saved data: %o', state => { apart(setup('eegWaves', 1160, state), 5); });
});

describe('the brain before birth', () => {
  const at = prenatalWeek => make('isPrenatal', { prenatalWeek }), weeks = Array.from({ length: 38 }, (_, i) => i + 3);
  it('has named, colored parts and an explanation in every week', () => {
    for (const week of weeks) { const { scene, growth } = at(week); plain(scene); expect(scene.marks.length, week).toBeGreaterThanOrEqual(2); for (const part of growth(week).parts) expect(part.say, part.id).toMatch(/\.$/); for (const [id, entries] of Object.entries(scene.lit)) for (const entry of entries) expect(lit(scene, entry).length, id).toBeGreaterThan(0); }
  });
  it('grows without shrinking, and shows no groove before its week', () => {
    for (const week of weeks.slice(6)) expect(fetalLength(week), week).toBeGreaterThanOrEqual(fetalLength(week - 1));
    expect(fetalLength(40)).toBeGreaterThan(10); expect(fetalLength(40)).toBeLessThan(13); expect(fetalLength(20)).toBeLessThan(fetalLength(40) / 1.8);
    for (const [id, start] of folds) { expect(groove(start - 1, id).line.length, id).toBeLessThan(6); expect(groove(40, id).line.length, id).toBeGreaterThan(20); for (const week of weeks) if (week < start) expect(at(week).scene.names['fold_' + id], `${id} ${week}`).toBeUndefined(); }
  });
  it('speaks of brain cells only once there are some', () => {
    for (const week of [3, 4]) { expect(at(week).scene.sub).toMatch(/There is no brain yet/); expect(at(week).scene.marks.map(mark => mark[0]).join()).toMatch(/^start_/); }
    expect(at(5).scene.marks.map(mark => mark[5])).toContain('Neural groove'); expect(at(6).scene.marks.map(mark => mark[5])).toContain('Neural tube');
  });
  it.each([3, 4, 5, 6, 8, 10, 11, 16, 20, 21, 24, 27, 28, 33, 40])('week %i: names stay apart at every size', week => {
    const count = at(week).scene.marks.length; apart(setup('prenatalDevelopment', 1160, { prenatalWeek: week }), count); apart(setup('prenatalDevelopment', 900, { prenatalWeek: week, diagramLabelSize: 'large' }), count);
    if (week % 8 === 0) apart(setup('prenatalDevelopment', 330, { prenatalWeek: week }), count);
  });
  it('moves to the week that is touched in the bottom row and explains a chosen part', () => {
    const s = setup('prenatalDevelopment', 1160, { prenatalWeek: 10 }), x = week => 90 + (week - 4) / 36 * 872;
    for (const week of [4, 16, 24, 40]) { s.click(x(week), 640); expect(s.data().prenatalWeek).toBe(week); expect(painted(s)).toContain(`Week ${week}:`); }
    s.click(...middle(s, 'fold_central')); expect(s.data().growPart).toBe('fold_central'); expect(s.get('data-brainatlas-growth-part', 'fold_central').props['aria-pressed']).toBe('true');
    s.click(x(8), 640); expect(s.data().prenatalWeek).toBe(8); expect(s.all('data-brainatlas-growth-part').every(node => node.props['aria-pressed'] === 'false')).toBe(true);
    expect(text(s.get('data-brainatlas-case-note'))).toMatch(/every baby is different/);
  });
  it.each([['x'], [-4], [999], [{}], [12.6]])('survives a damaged saved week: %o', prenatalWeek => { const s = setup('prenatalDevelopment', 1160, { prenatalWeek }); expect(s.canvas._brainDiagramTargets.length).toBeGreaterThan(1); });
});

describe('inside a synapse', () => {
  const regions = chemicals.map(name => ({ id: name, name })), at = (d = {}) => make('isNT', d, regions), kinds = ['glutamate', 'gaba', 'dopamine', 'serotonin', 'norepinephrine', 'acetylcholine'];
  const sub = (scene, id) => scene.marks.find(mark => mark[0] === id)[6];
  it.each(kinds)('%s: has its own receptors, pump and cleanup, with an explanation for each part', kind => {
    const { scene, synParts, syn, synSay } = at({ selectedRegion: kind }); plain(scene); expect(syn().kind).toBe(kind); expect(scene.marks).toHaveLength(11);
    for (const part of synParts()) expect(part.say, part.id).toMatch(/\.$/); for (let step = 0; step < 5; step++) expect(synSay(step), step).toMatch(/\.$/);
    expect(scene.names.syn_locks).toMatch({ glutamate: /AMPA/, gaba: /GABA-A/, dopamine: /D1/, serotonin: /5-HT/, norepinephrine: /Beta/, acetylcholine: /Nicotinic/ }[kind]);
    expect(sub(scene, 'syn_answer')).toMatch(kind === 'gaba' ? /held back/ : (['glutamate', 'acetylcholine'].includes(kind) ? /toward firing/ : /more or less/));
  });
  it('lets each medicine change only the part where it acts', () => {
    const normal = Object.fromEntries(kinds.map(kind => [kind, at({ selectedRegion: kind }).scene])), changed = simScenario => { const { scene, syn } = at({ simScenario }), before = normal[syn().kind]; return [syn().kind, scene.marks.filter((mark, i) => mark[5] !== before.marks[i][5] || mark[6] !== before.marks[i][6]).map(mark => mark[0])]; };
    expect(changed('ssri')).toEqual(['serotonin', ['syn_pump']]); expect(changed('snri')).toEqual(['serotonin', ['syn_pump']]); expect(changed('cocaine')).toEqual(['dopamine', ['syn_pump']]);
    expect(changed('benzo')).toEqual(['gaba', ['syn_locks']]); expect(changed('alcohol')).toEqual(['gaba', ['syn_locks']]); expect(changed('opioid')).toEqual(['gaba', ['syn_gates', 'syn_brake']]);
    expect(at({ simScenario: 'snri', selectedRegion: 'norepinephrine' }).syn().kind).toBe('norepinephrine'); expect(at({ simScenario: 'ssri', selectedRegion: 'dopamine' }).syn().kind).toBe('serotonin'); expect(at({ simScenario: 'alcohol', selectedRegion: 'glutamate' }).syn().weak).toBe(true);
  });
  it.each([[1160, 'medium'], [900, 'large'], [330, 'medium']])('at %ipx with %s labels: names stay apart and explain themselves', (width, diagramLabelSize) => {
    for (const state of [{ selectedRegion: 'glutamate' }, { selectedRegion: 'acetylcholine' }, { simScenario: 'opioid' }]) { const s = setup('neurotransmitters', width, { diagramLabelSize, ...state }); apart(s, 11); s.click(...middle(s, 'syn_pump')); expect(s.data().synPart).toBe('syn_pump'); expect(text(s.get('data-brainatlas-syn-panel'))).toMatch(/pump/i); }
  });
  it('goes through the steps, and switches between messengers and medicines without contradiction', () => {
    const s = setup('neurotransmitters'), button = name => s.all('type').find(node => node.props.type === 'button' && text(node).endsWith(name)).props.onClick();
    for (let step = 0; step < 5; step++) { s.click(258 + step * 132, 698); expect(s.data().synStep).toBe(step); }
    s.press('data-brainatlas-syn-step', 'all'); expect(text(s.get('data-brainatlas-syn-panel'))).toMatch(/runs down the axon.*recycle it/s);
    s.press('data-brainatlas-syn-kind', 'dopamine'); expect(painted(s)).toContain('Inside a synapse: '); expect(s.data().selectedRegion).toBe('dopamine');
    button(' SSRI'); s.render(); expect(s.data().selectedRegion).toBeNull(); expect(s.get('data-brainatlas-syn-panel').props['data-brainatlas-syn-panel']).toBe('serotonin');
    expect(s.get('data-brainatlas-sim-note')).toBeTruthy(); expect(s.all('className').some(node => /Tolerance/.test(text(node)))).toBe(false);
    s.press('data-brainatlas-syn-kind', 'gaba'); expect(s.data().simScenario).toBe('normal');
    s.press('data-brainatlas-case', 'locks'); s.click(258, 698); expect(s.get('data-brainatlas-case-state').props['data-brainatlas-case-state']).toBe('ask');
  });
  it('solves every case', () => { const s = setup('neurotransmitters', 1160, { simScenario: 'cocaine' }); solve(s, at().scene); expect(text(s.get('data-brainatlas-case-panel'))).toContain('7 of 7 solved'); });
  it.each([[{ simScenario: 'x', synStep: 9, synPart: {} }], [{ simScenario: 'constructor', synStep: {}, selectedRegion: 'gone' }], [{ simScenario: 4, synStep: '2' }]])('survives damaged saved data: %o', state => { apart(setup('neurotransmitters', 1160, state), 11); });
});

describe('how a nerve cell fires', () => {
  const at = (d = {}) => make('isNeuron', d, regionsOf('neuron')), volts = id => plans[id].samples.map(point => point[1]), above = id => plans[id].samples.filter(point => point[1] > -20).length;
  it('fires fully or not at all, whatever the experiment', () => {
    for (const id of ['normal', 'slowk', 'bare']) expect(Math.max(...volts(id)), id).toBeGreaterThan(15);
    for (const id of ['weak', 'numb']) expect(Math.max(...volts(id)), id).toBeLessThan(-45);
    expect(Math.max(...volts('weak'))).toBeLessThan(-55); expect(above('slowk')).toBeGreaterThan(above('normal'));
    const peak = id => plans[id].samples.reduce((best, point) => point[1] > best[1] ? point : best)[0]; expect(peak('bare')).toBeGreaterThan(peak('normal'));
    for (const id of Object.keys(plans)) { expect(Math.min(...volts(id)), id).toBeGreaterThanOrEqual(-81); expect(Math.max(...volts(id)), id).toBeLessThanOrEqual(30); plans[id].samples.slice(1).forEach((point, i) => expect(point[0]).toBeGreaterThan(plans[id].samples[i][0])); }
  });
  it('keeps the moving dot on the curve in every experiment', () => {
    for (const id of Object.keys(plans)) for (let position = 0; position < 6; position += 0.13) {
      const { x, voltage } = spikeState(position, plans[id]), k = plans[id].samples.findIndex(point => point[0] >= x), [a, b] = [plans[id].samples[Math.max(0, k - 1)], plans[id].samples[k]];
      expect(voltage).toBeGreaterThanOrEqual(Math.min(a[1], b[1]) - 1e-6); expect(voltage).toBeLessThanOrEqual(Math.max(a[1], b[1]) + 1e-6);
    }
  });
  it('explains each experiment and shows it in the picture', () => {
    const s = setup('neuron'), tests = at().cellTests(); plain(at().scene); expect(tests).toHaveLength(5);
    for (const [id, , say] of tests) {
      s.press('data-brainatlas-neuron-test', id); expect(text(s.get('data-brainatlas-neuron-panel'))).toContain(say);
      s.canvas._brainNeuronControl('phase', 3); expect(painted(s).includes('No spike')).toBe(['weak', 'numb'].includes(id)); expect(painted(s).includes('Dashed gray line')).toBe(id !== 'normal');
    }
    s.press('data-brainatlas-neuron-test', 'numb'); expect(painted(s)).toContain('plugged by the medicine');
  });
  it('lets the parts of the membrane be chosen in the picture and in the list', () => {
    const s = setup('neuron');
    for (const [x, id] of [[144, 'ch_na'], [334, 'ch_k'], [528, 'ch_pump']]) { s.click(x, 640); expect(s.data().neuronPart).toBe(id); expect(s.data().selectedRegion).toBeFalsy(); expect(s.get('data-brainatlas-neuron-part', id).props['aria-pressed']).toBeTruthy(); }
    expect(text(s.get('data-brainatlas-neuron-panel'))).toContain('3 sodium out and 2 potassium in');
    s.click(306, 252); expect(s.data().selectedRegion).toBe('soma'); expect(s.data().neuronPart).toBe('');
    s.click(840, 600); expect(s.data().selectedRegion).toBe('spike_cycle_decoder_neuron');
  });
  it.each([[1160, 'medium', 6], [900, 'large', 6], [330, 'medium', 10]])('at %ipx with %s labels: names stay apart', (width, diagramLabelSize, count) => { const s = setup('neuron', width, { diagramLabelSize }); apart(s, count); expect(s.canvas._brainSceneNumbers).toBe(count === 10); });
  it('solves every case', () => { const s = setup('neuron'); solve(s, at().scene); expect(text(s.get('data-brainatlas-case-panel'))).toContain('6 of 6 solved'); });
  it.each([[{ neuronTest: 'constructor', neuronPart: 'constructor' }], [{ neuronTest: {}, neuronPart: 7, selectedRegion: 'gone' }]])('survives damaged saved data: %o', state => { const s = setup('neuron', 1160, state); apart(s, 6); expect(s.get('data-brainatlas-neuron-panel').props['data-brainatlas-neuron-panel']).toBe('normal'); expect(text(s.get('data-brainatlas-neuron-panel'))).not.toMatch(/undefined|native code/); });
});

describe('connections through life', () => {
  const at = (d = {}) => make('isSynapse', d, regionsOf('synapses')), ages = [0, 0.5, 1, 3, 5, 9, 12, 16, 22, 30, 45, 70];
  it('peaks early in the sight area and later in the planning area, then settles without falling to nothing', () => {
    const peak = area => ages.reduce((best, age) => density(area, age) > density(area, best) ? age : best, 0); expect(peak('sight')).toBe(1); expect(peak('planning')).toBe(5);
    for (const area of ['sight', 'planning']) { for (let age = peak(area); age < 70; age += 0.5) expect(density(area, age + 0.5)).toBeLessThanOrEqual(density(area, age) + 1e-9); expect(density(area, 70)).toBeGreaterThan(0.5); }
  });
  it('names and explains every age', () => {
    for (const synAge of ages) { const now = at({ synAge }); plain(now.scene); expect(now.growAge()).toBe(synAge); expect(now.growSay(synAge)).toMatch(/\.$/); expect(now.scene.title).toContain(now.ageName(synAge)); }
    expect(at({ synAge: 0 }).ageName(0)).toBe('Birth'); expect(at().growAge()).toBe(5);
  });
  it('moves through life from the chart and the slider, and never takes the chart for an answer', () => {
    const s = setup('synapses'); s.press('data-brainatlas-case', 'lens');
    s.click(220, 600); const young = s.data().synAge; s.click(760, 600); expect(young).toBeLessThan(3); expect(s.data().synAge).toBeGreaterThan(30);
    expect(s.get('data-brainatlas-case-state').props['data-brainatlas-case-state']).toBe('ask');
    s.get('data-brainatlas-grow-age').props.onChange({ target: { value: '0' } }); s.render(); expect(s.data().synAge).toBe(0); expect(painted(s)).toContain('Connections through life: Birth');
  });
  it('shows what use and rest do to one connection', () => {
    const s = setup('synapses'), said = new Set();
    for (const use of ['often', 'some', 'never']) { s.press('data-brainatlas-grow-use', use); expect(s.data().synUse).toBe(use); said.add(text(s.get('data-brainatlas-grow-panel'))); }
    expect(said.size).toBe(3); s.press('data-brainatlas-grow-area', 'sight'); expect(s.get('data-brainatlas-grow-panel').props['data-brainatlas-grow-panel']).toBe('sight');
  });
  it.each([[1160, 'medium'], [900, 'large'], [330, 'medium']])('at %ipx with %s labels: names stay apart', (width, diagramLabelSize) => { for (const synAge of [0, 5, 70]) apart(setup('synapses', width, { diagramLabelSize, synAge }), 6); });
  it('solves every case', () => { const s = setup('synapses'); solve(s, at().scene); expect(text(s.get('data-brainatlas-case-panel'))).toContain('6 of 6 solved'); });
  it.each([[{ synAge: 'old', synArea: 'constructor', synUse: 4 }], [{ synAge: 900, synUse: {} }], [{ synAge: -3, selectedRegion: 'gone' }]])('survives damaged saved data: %o', state => { apart(setup('synapses', 1160, state), 6); });
});

describe('popular ideas, checked', () => {
  const cards = regionsOf('neuromyths'), at = id => make('isNeuromyths', { selectedRegion: id }, cards);
  it('shows the survey numbers that the cards give', () => {
    const s = setup('neuromyths'), words = painted(s); plain(at(null).scene);
    for (const card of cards.filter(item => item.belief)) { expect(words).toContain(`${card.belief} of 100`); expect(text(s.get('data-brainatlas-myth-picture'))).toContain(String(card.belief)); }
    expect(s.get('data-brainatlas-myth-picture').props['data-brainatlas-myth-picture']).toBe('survey');
  });
  it('has a picture, a verdict and an explanation for every idea', () => {
    const says = cards.map(card => at(card.id).mythPicture(card.id)); expect(new Set(says).size).toBe(cards.length); says.forEach(say => expect(say).toMatch(/\.$/));
    const s = setup('neuromyths');
    for (const card of cards) {
      s.click(...middle(s, card.id)); expect(s.data().selectedRegion).toBe(card.id); expect(text(s.get('data-brainatlas-myth-picture'))).toContain(at(card.id).mythPicture(card.id));
      const words = painted(s); expect(words).toContain({ debunked: 'Debunked', oversimplified: 'Oversimplified', real_small: 'Real, but small', promising: 'Not proven yet' }[card.verdict]); expect(words.replace(/\s+/g, ' ')).toContain(at(card.id).mythPicture(card.id).split(' ').slice(0, 5).join(' '));
    }
    s.press('data-brainatlas-myth-choice', 'survey'); expect(s.data().selectedRegion).toBeNull();
  });
  it('gives work to nearly the whole brain in the 10% picture', () => {
    const { scene } = at('myth_ten_percent'), all = ['lateral', 'medial'].flatMap(key => items(key).filter(item => !/white_matter|ventricle|callosum|fornix|commissure/.test(item.name)));
    for (const entries of Object.values(scene.lit)) for (const entry of entries) expect(lit(scene, entry).length, entry[1]).toBeGreaterThan(0);
    const colored = new Set(Object.values(scene.lit).flat().flatMap(entry => lit(scene, entry))); expect(all.filter(item => colored.has(item)).length / all.length).toBeGreaterThan(0.6);
  });
  it.each([[1160, 'medium'], [900, 'large'], [330, 'medium']])('at %ipx with %s labels: names stay apart in every picture', (width, diagramLabelSize) => { const s = setup('neuromyths', width, { diagramLabelSize }); for (const id of [null, ...cards.map(card => card.id)]) { s.store.toolData.brainAtlas.selectedRegion = id; s.render(); apart(s, cards.length); } });
});

describe('follow one signal', () => {
  const trips = regionsOf('signalJourney'), at = (id, more = {}) => make('isJourney', { selectedRegion: id, ...more }, trips);
  it.each(trips.map(trip => trip.id))('%s: every stop lies on its own tissue, in the order of time', id => {
    const { scene, trip } = at(id), { stops, names, last } = trip(); plain(scene); expect(last).toBeGreaterThanOrEqual(5);
    stops.forEach((stop, k) => {
      expect(names[stop[0]], stop[0]).toBeTruthy(); expect(stop[5], stop[0]).toBeLessThan(k || 0); expect(stop[6]).toMatch(/[.?!]"?$/); expect(stop[7]).toMatch(/\.$/);
      if (stop[8]) { expect(lit(scene, [stop[1], stop[8]]).length, stop[8]).toBeGreaterThan(0); expect(reach(scene, `stop_${k}`, place(scene, stop[1], stop[2], stop[3]), true), stop[0]).toBeLessThan(9); }
      if (k && stop[4] !== null) { expect(stop[4], stop[0]).toBeGreaterThanOrEqual(stops[k - 1][4]); expect(stop[4], stop[0]).toBeGreaterThan(stops[stop[5]][4]); }
    });
    expect(stops.every(stop => stop[4] === null) || stops.every(stop => stop[4] !== null)).toBe(true);
  });
  it('draws every arrow clear of the stops it does not belong to', () => {
    for (const { id } of trips) {
      const { scene, trip } = at(id, { journeyStep: 99 }), { stops } = trip(), spots = stops.map(stop => place(scene, stop[1], stop[2], stop[3]));
      for (const route of scene.routes) { const k = Number(route.id.slice(3)); for (const p of spline(routePoints(scene, route))) spots.forEach((spot, n) => { if (n !== k && n !== stops[k][5]) expect(gap(spot, p), `${id} ${route.id} over stop ${n + 1}`).toBeGreaterThan(7); }); }
    }
  });
  it('lets the hand move before the brain feels pain, and the body jump before the sound is judged', () => {
    const time = (id, part) => at(id).trip().stops.find(stop => stop[0] === part)[4];
    expect(time('journey_hot', 'arm')).toBeLessThan(time('journey_hot', 'touch')); expect(time('journey_bang', 'neck')).toBeLessThan(time('journey_bang', 'front'));
    expect(at('journey_smell').trip().stops.map(stop => stop[0])).not.toContain('relay');
  });
  it('walks from stop to stop with the buttons, the picture and the strip', () => {
    const s = setup('signalJourney'), step = () => s.data().journeyStep || 0, total = at('journey_catch').trip().stops.length;
    for (let k = 1; k < total; k++) { s.press('data-brainatlas-journey-go', 'next'); expect(step()).toBe(k); expect(text(s.get('data-brainatlas-journey-step'))).toContain(`Stop ${k + 1} of ${total}`); }
    expect(s.get('data-brainatlas-journey-go', 'next').props.disabled).toBe(true);
    s.press('data-brainatlas-journey-go', 'back'); expect(step()).toBe(total - 2);
    s.click(...middle(s, 'stop_2')); expect(step()).toBe(2); s.click(170 + 700 / total * 4.5, 728); expect(step()).toBe(4); s.press('data-brainatlas-journey-go', 'start'); expect(step()).toBe(0);
    s.press('data-brainatlas-journey', 'journey_hot'); expect(s.data().selectedRegion).toBe('journey_hot'); expect(painted(s)).toContain('Follow one signal: Touch a hot pan');
  });
  it('hides the order while guessing, accepts only the next stop, and says so', () => {
    const s = setup('signalJourney', 1160, { selectedRegion: 'journey_hot' }); s.press('data-brainatlas-journey-mode', 'guess');
    expect(painted(s)).not.toMatch(/stop [2-9]/); expect(s.get('data-brainatlas-journey-go', 'next')).toBeUndefined(); expect(s.get('data-brainatlas-journey-cut')).toBeUndefined();
    s.click(...middle(s, 'stop_4')); expect(s.data().journeyStep || 0).toBe(0); expect(text(s.get('data-brainatlas-journey-miss'))).toMatch(/^Not .+ yet\./);
    s.click(...middle(s, 'stop_1')); expect(s.data().journeyStep).toBe(1); expect(s.get('data-brainatlas-journey-miss')).toBeUndefined();
    s.press('data-brainatlas-journey-option', '2'); expect(s.data().journeyStep).toBe(2);
  });
  it('shows which later stops a failure takes away, and which it spares', () => {
    const dashed = (id, step) => at(id, { journeyStep: step, journeyCut: true }).scene.routes.filter(route => route.dash).map(route => Number(route.id.slice(3))), hot = at('journey_hot').trip().stops.map(stop => stop[0]);
    expect(dashed('journey_hot', hot.indexOf('arm'))).toEqual([]); expect(dashed('journey_hot', hot.indexOf('relay'))).not.toContain(hot.indexOf('arm')); expect(dashed('journey_hot', hot.indexOf('relay'))).toContain(hot.indexOf('touch'));
    const s = setup('signalJourney', 1160, { journeyStep: 3 }); s.press('data-brainatlas-journey-cut', 'true'); expect(text(s.get('data-brainatlas-journey-loss'))).toContain(at('journey_catch').trip().stops[3][7]);
    s.press('data-brainatlas-journey-go', 'next'); expect(s.get('data-brainatlas-journey-loss')).toBeUndefined();
  });
  it('opens a closer look at a part that exists there', () => {
    for (const { id } of trips) at(id).trip().stops.forEach((stop, step) => {
      if (!stop[9]) return;
      const s = setup('signalJourney', 1160, { selectedRegion: id, journeyStep: step }); s.get('data-brainatlas-journey-open').props.onClick();
      expect(s.data().view).toBe(stop[9]); if (stop[10]) expect(regionsOf(stop[9]).map(region => region.id), `${stop[0]} ${stop[9]}`).toContain(stop[10]);
    });
  });
  it.each([[1160, 'medium'], [900, 'large'], [330, 'medium']])('at %ipx with %s labels: names stay apart on every journey', (width, diagramLabelSize) => { for (const { id } of trips) for (const journeyGuess of [false, true]) apart(setup('signalJourney', width, { diagramLabelSize, selectedRegion: id, journeyStep: 2, journeyGuess }), at(id).trip().stops.length); });
  it('uses letters instead of numbers on a phone while guessing', () => { const s = setup('signalJourney', 330, { journeyGuess: true }); expect(s.ctx.texts.map(record => record.value).filter(value => /^[A-H]$/.test(value))).toHaveLength(8); });
  it.each([[{ selectedRegion: 'constructor', journeyStep: 'x', journeyMiss: {} }], [{ selectedRegion: 'gone', journeyStep: 99, journeyMiss: '77', journeyGuess: true }], [{ journeyStep: -4, journeyCut: 'yes' }]])('survives damaged saved data: %o', state => { apart(setup('signalJourney', 1160, state), 8); });
});
