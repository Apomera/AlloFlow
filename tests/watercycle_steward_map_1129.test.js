// Round 3 (2026-11-29): the Steward campaign's watershed map. Every colour, symbol count and
// badge must be a reading of the campaign's own scores and logs, so these tests run the map's
// model on fixtures and check the rendered SVG against it, phase by phase.
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const FILE = 'stem_lab/stem_tool_watercycle.js';
const source = readFileSync(FILE, 'utf8');
const IDS = ['headwaterStreams', 'riverMainstem', 'floodplainWetlands', 'forestBuffer', 'agriculturalWatershed', 'suburbanEdges'];
const DEFAULTS = {
  headwaterStreams: { quality: 62, connectivity: 78, support: 60 },
  riverMainstem: { quality: 48, connectivity: 25, support: 65 },
  floodplainWetlands: { quality: 55, connectivity: 60, support: 50 },
  forestBuffer: { quality: 58, connectivity: 50, support: 60 },
  agriculturalWatershed: { quality: 45, connectivity: 55, support: 55 },
  suburbanEdges: { quality: 50, connectivity: 60, support: 50 },
};
let W;
let M;

beforeAll(() => {
  const element = () => ({ style: {}, appendChild() {}, setAttribute() {} });
  W = { StemLab: { registerTool() {} } };
  vm.runInNewContext(source, {
    window: W,
    document: { head: element(), body: element(), createElement: element, getElementById: () => null },
    console, Math, Date, Object, Array, Number, String, Boolean, JSON, isFinite,
    setTimeout, clearTimeout, setInterval, clearInterval,
  }, { filename: FILE });
  M = W.WaterCycleStewardMap;
});

const comps = (patch = {}) => IDS.map((id) => ({ id, ...DEFAULTS[id], ...(patch[id] || {}) }));
function steward(extra) {
  return { phase: 'year', year: 1, maxYears: 10, difficulty: 'coordinator', hoursPerYear: 18, hoursLeft: 18, components: comps(),
    yearActions: [], yearStart: comps(), decisionPreview: null, yearLog: [], lastEvent: null, cascadesFiredThisYear: [], finalOutcome: null,
    connectivityBoosts: 0, fundingBonusNextYear: 0, deepDiveComponent: null, firstTipDismissed: true, seed: 'map-fixture', ...extra };
}
function render(waterCycle, overrides) {
  resetStemLab();
  loadTool(FILE, 'waterCycle');
  return renderTool('waterCycle', { waterCycle: { wcMode: 'steward', ...waterCycle } }, overrides);
}
const countSym = (html, sym) => (html.match(new RegExp('data-swmap-sym="' + sym + '"', 'g')) || []).length;
function mapOf(html, suffix) {
  const block = sliceBetween(html, '<figure class="wc-swmap"', '</figure>', { file: FILE, label: 'steward map' });
  if (suffix) expect(block).toContain('wc-swmap-title-' + suffix);
  return block;
}

describe('Steward map model', () => {
  it('counts every symbol from the scores with the stated scales', () => {
    expect(M.scale).toEqual({ fish: 20, tree: 10, pond: 25, runoff: 20 });
    const map = M.describe(comps(), { actions: [] });
    expect(map.ok).toBe(true);
    expect(map.fish.headwaters).toBe(Math.round(78 / 20));
    expect(map.fish.mainstem).toBe(Math.round(25 / 20));
    expect(map.trees).toBe(Math.round(58 / 10));
    expect(map.ponds).toBe(Math.round(55 / 25));
    expect(map.farmRunoff).toBe(Math.round((100 - 45) / 20));
    expect(map.townRunoff).toBe(Math.round((100 - 50) / 20));
    // Both ends of the scale.
    const zero = M.describe(comps(Object.fromEntries(IDS.map((id) => [id, { quality: 0, connectivity: 0, support: 0 }]))), {});
    expect([zero.fish.headwaters, zero.fish.mainstem, zero.trees, zero.ponds, zero.farmRunoff, zero.townRunoff]).toEqual([0, 0, 0, 0, 5, 5]);
    const full = M.describe(comps(Object.fromEntries(IDS.map((id) => [id, { quality: 100, connectivity: 100, support: 100 }]))), {});
    expect([full.fish.headwaters, full.fish.mainstem, full.trees, full.ponds, full.farmRunoff, full.townRunoff]).toEqual([5, 5, 10, 4, 0, 0]);
  });

  it('colours water from quality, muddy at 0 and clear at 100, in every theme', () => {
    for (const theme of ['light', 'dark', 'contrast']) {
      const low = M.waterColor(0, theme), high = M.waterColor(100, theme), mid = M.waterColor(50, theme);
      expect(low).not.toBe(high);
      expect(new Set([low, mid, high]).size).toBe(3);
      expect(M.describe(comps({ riverMainstem: { quality: 0 } }), { theme }).places.riverMainstem.water).toBe(low);
    }
    expect(M.waterColor(null, 'light')).toBe(M.waterColor('x', 'light'));
  });

  it('keeps the dam until Dam removal is logged and shows fish passage beside it', () => {
    expect(M.describe(comps(), { actions: [] }).dam).toEqual({ present: true, passage: false });
    expect(M.describe(comps(), { actions: [{ techId: 'fishPassage' }] }).dam).toEqual({ present: true, passage: true });
    expect(M.describe(comps(), { actions: [{ techId: 'fishPassage' }, { techId: 'damRemoval' }] }).dam).toEqual({ present: false, passage: false });
    // Older saves carry only the untranslated technique name.
    expect(M.describe(comps(), { actions: [{ tech: 'Dam removal' }] }).dam.present).toBe(false);
    // Unknown or hostile records count for nothing.
    expect(M.techCounts([{ techId: 'teleport' }, { tech: 'Dam removal!' }, null, 7, [], { techId: { x: 1 } }])).toEqual({});
    expect(M.describe(comps(), { actions: [{ techId: 'stormwater' }, { techId: 'stormwater' }, { techId: 'beaverDamAnalog' }] })).toMatchObject({ rainGardens: 2, beaverDamAnalogs: 1 });
    // Fish reach the reach above the dam only once it is open; the total stays the model count.
    const open = M.describe(comps({ riverMainstem: { connectivity: 80 } }), { actions: [{ techId: 'damRemoval' }] });
    const shut = M.describe(comps({ riverMainstem: { connectivity: 80 } }), { actions: [] });
    expect(open.fish.mainstem).toBe(4); expect(shut.fish.mainstem).toBe(4);
    expect(open.fish.aboveDam).toBeGreaterThan(0); expect(shut.fish.aboveDam).toBe(0);
  });

  it('refuses hostile or incomplete campaign scores instead of drawing a guess', () => {
    expect(M.describe(null).ok).toBe(false);
    expect(M.describe('x').ok).toBe(false);
    expect(M.describe(comps().slice(0, 5)).ok).toBe(false);
    expect(M.describe(comps().concat([{ id: 'riverMainstem', quality: 1 }])).ok).toBe(false);
    const odd = M.describe(comps({ riverMainstem: { quality: 140, connectivity: -3, support: 'high' } }));
    expect(odd.places.riverMainstem).toMatchObject({ quality: null, connectivity: null, support: null });
    expect(odd.fish.mainstem).toBe(0);
  });

  it('measures what changed and where an event landed from the saved stages', () => {
    const a = comps(), b = comps({ riverMainstem: { quality: 55.04 }, forestBuffer: { support: 62 } });
    const diff = M.changes(a, b);
    expect(diff.riverMainstem.changed).toBe(true);
    expect(diff.riverMainstem.quality).toEqual({ before: 48, after: 55.04, delta: 7 });
    expect(diff.forestBuffer.changed).toBe(true);
    expect(diff.headwaterStreams.changed).toBe(false);
    const snap = { stages: [{ id: 'actions', components: a }, { id: 'drift', components: a }, { id: 'event', components: comps({ floodplainWetlands: { quality: 58 } }) }] };
    expect(M.eventLanding(snap)).toEqual(['floodplainWetlands']);
    expect(M.eventLanding({})).toBeNull();
    // Rings only mark drawn scores: a support-only change is listed but not ringed.
    const supportOnly = { stages: [{ id: 'drift', components: a }, { id: 'event', components: comps({ riverMainstem: { support: 70 }, suburbanEdges: { quality: 40 } }) }] };
    expect(M.eventLanding(supportOnly)).toEqual(['riverMainstem', 'suburbanEdges']);
    expect(M.eventLanding(supportOnly, true)).toEqual(['suburbanEdges']);
    expect(M.eventLanding({ stages: [{ id: 'drift', components: a }, { id: 'drift', components: a }, { id: 'event', components: a }] })).toBeNull();
  });

  it('draws every yearly event the campaign can roll', () => {
    const block = sliceBetween(source, '  var STEWARD_EVENTS = [', '  // Hydrological cascade rules.', { file: FILE, label: 'STEWARD_EVENTS' });
    const ids = [...block.matchAll(/\{ id: '(\w+)', icon:/g)].map((m) => m[1]);
    expect(ids.length).toBe(10);
    const drawn = sliceBetween(source, 'function renderStewardMap(cfg)', 'function renderStewardMapPlace()', { file: FILE, label: 'renderStewardMap' });
    for (const id of ids) expect(drawn, id).toMatch(new RegExp("ev === '" + id + "'|var drought = ev === '" + id + "'"));
  });
});

describe('Steward map in each campaign phase', () => {
  it('setup: the map is the hero above the intro, and the long place cards sit behind one closed disclosure', () => {
    const html = render({});
    const map = mapOf(html, 'setup');
    expect(html.indexOf('<figure class="wc-swmap"')).toBeLessThan(html.indexOf('class="wc-steward-intro"'));
    for (const id of IDS) expect(map).toContain('data-wc-swmap-place="' + id + '"');
    expect(html).toMatch(/<details class="wc-steward-places-more">/);
    expect(render({ wcStewardPlacesOpen: true })).toMatch(/<details class="wc-steward-places-more" open="">/);
    // Deep-dive buttons are still there for every place.
    expect((html.match(/Open deep-dive for /g) || []).length).toBe(6);
  });

  it('year: symbol counts in the SVG equal the model counts, and the text alternative states them', () => {
    const s = steward({ components: comps({ riverMainstem: { connectivity: 61 }, forestBuffer: { quality: 83 } }), yearLog: [{ year: 1, actions: [{ techId: 'fishPassage', tech: 'Fish passage installation' }] }], year: 2 });
    const html = render({ steward: s });
    const map = mapOf(html, 'year');
    const model = M.describe(s.components, { actions: s.yearLog[0].actions });
    expect(countSym(map, 'head-fish')).toBe(model.fish.headwaters);
    expect(countSym(map, 'river-fish')).toBe(model.fish.mainstem);
    expect(countSym(map, 'tree')).toBe(model.trees);
    expect(countSym(map, 'bare')).toBe(10 - model.trees);
    expect(countSym(map, 'pond')).toBe(model.ponds);
    expect(countSym(map, 'farm-runoff')).toBe(model.farmRunoff);
    expect(countSym(map, 'town-runoff')).toBe(model.townRunoff);
    expect(countSym(map, 'dam')).toBe(1);
    expect(countSym(map, 'ladder')).toBe(1);
    expect(map).toContain(model.fish.mainstem + ' fish in the river');
    expect(map).toContain(model.trees + ' of 10 buffer trees');
    expect(map).toContain('stroke="' + model.places.riverMainstem.water + '"');
    // Every place is a keyboard button with its scores in its name.
    expect((map.match(/role="button" tabindex="0"/g) || []).length).toBe(6);
    expect(map).toContain('River Mainstem: water quality 48, habitat connection 61, community support 65.');
  });

  it('year: picking a place shows that place’s own actions, wired to the existing decision preview', () => {
    const html = render({ steward: steward({ mapPlace: 'riverMainstem' }) });
    expect(html).toContain('id="wc-swmap-place-title"');
    expect(html).toContain('id="wc-steward-map-action-damRemoval-riverMainstem"');
    expect(html).toContain('id="wc-steward-map-action-fishPassage-riverMainstem"');
    expect(html).not.toContain('id="wc-steward-map-action-bufferPlant-riverMainstem"');
    // The original cards and their buttons are all still there.
    expect(html).toContain('id="wc-steward-action-damRemoval-riverMainstem"');
    expect(html).toContain('id="wc-steward-action-easement-all"');
    const block = sliceBetween(source, 'function renderStewardMapPlace()', 'function pickStewardMapPlace(', { file: FILE, label: 'renderStewardMapPlace' });
    expect(block).toContain('onClick: function() { openStewardDecision(tech.id, id); }');
    // A hostile saved place id shows the hint instead.
    expect(render({ steward: steward({ mapPlace: '__proto__' }) })).toContain('Tap a place on the map to see its scores');
  });

  it('review: the event lands on the places the saved stages changed, with a before/after toggle', () => {
    const start = comps();
    const drift = comps();
    const event = comps({ floodplainWetlands: { quality: 58 }, forestBuffer: { quality: 51 } });
    const post = comps({ floodplainWetlands: { quality: 58 }, forestBuffer: { quality: 51 }, riverMainstem: { quality: 48 } });
    const snap = { year: 1, eventId: 'majorFlood', event: 'Major flood', pre: start, post, yearStart: start, actions: [], cascades: [],
      stages: [{ id: 'actions', label: 'After your actions', components: start }, { id: 'drift', label: 'Routine', components: drift }, { id: 'event', label: 'Major flood', components: event }, { id: 'difficulty', label: 'Difficulty', components: post }, { id: 'cascade', label: 'Connected', components: post }] };
    const s = steward({ phase: 'review', components: post, yearLog: [snap], lastEvent: { id: 'majorFlood', name: 'Major flood' } });
    const end = render({ steward: s });
    const map = mapOf(end, 'review');
    expect(map).toContain('data-swmap-event="majorFlood"');
    expect(map).toContain('It changed: Floodplain Wetlands, Forested Buffer Zones.');
    expect(map).toContain('aria-pressed="true">End of year');
    expect(end).toContain('What changed this year');
    expect(end).toMatch(/Forested Buffer Zones: <\/strong>Water quality 58 → 51 \(-7\)/);
    expect(map).toContain('▼7');
    const before = render({ steward: { ...s, mapView: 'start' } });
    const startMap = mapOf(before, 'review');
    expect(startMap).not.toContain('data-swmap-event=');
    expect(startMap).toContain('aria-pressed="true">Start of year');
    expect(startMap).toContain('Forest buffer 58');
    // An old save without stages still draws, but claims no landing.
    const legacy = render({ steward: { ...s, yearLog: [{ ...snap, stages: undefined }] } });
    expect(mapOf(legacy, 'review')).not.toContain('It changed:');
  });

  it('debrief: the final watershed is drawn from the final scores', () => {
    const s = steward({ phase: 'debrief', year: 10, components: comps({ riverMainstem: { connectivity: 100 } }), finalOutcome: { tier: 'mixed', label: 'Mixed Recovery', color: '#f59e0b', icon: '', desc: 'x' },
      yearLog: [{ year: 3, actions: [{ techId: 'damRemoval' }] }] });
    const map = mapOf(render({ steward: s }), 'debrief');
    expect(countSym(map, 'river-fish')).toBe(5);
    expect(countSym(map, 'dam')).toBe(0);
    expect(map).toContain('The dam has been removed.');
  });

  it('hostile saved campaign scores skip the map rather than throwing', () => {
    const html = render({ steward: steward({ components: comps().slice(0, 4), yearLog: 'x' }) });
    expect(html).not.toContain('<figure class="wc-swmap"');
  });

  it('animations stop under reduced motion, and the final picture needs no animation', () => {
    const style = sliceBetween(source, 'var WC_STEWARD_MAP_STYLE', 'var WCStewardMap', { file: FILE, label: 'WC_STEWARD_MAP_STYLE' });
    expect(style).toContain('@media(prefers-reduced-motion:reduce){.wc-swmap *{animation:none!important}}');
    // The event fades IN (from opacity 0), so with no animation it is fully drawn.
    expect(style).toContain('@keyframes wcSwEvent{from{opacity:0}to{opacity:1}}');
  });
});

describe('Steward "About this model"', () => {
  it('holds the caveats verbatim in one disclosure and removes the inline copies', () => {
    const html = render({ steward: steward({ decisionPreview: { techId: 'bmpOutreach', componentId: 'agriculturalWatershed' }, yearLog: [{ year: 1, pre: comps(), post: comps(), stages: [{ id: 'actions', components: comps() }], yearStart: comps(), actions: [] }] }) });
    const about = sliceBetween(html, 'id="wcStewardAboutModel"', null, { file: FILE, label: 'wcStewardAboutModel' });
    expect(about).toContain('Outcomes are hand-authored teaching indices, not field measurements, forecasts, or project guarantees.');
    expect(about).toContain('These are immediate changes to 0–100 game scores, capped at 100.');
    expect(about).toContain('These are rules of the teaching campaign and use 0–100 game scores.');
    expect(about).toContain('They describe this simplified strategy game; they do not measure real rivers.');
    expect(html.split('These are immediate changes to 0–100 game scores').length - 1).toBe(1);
    expect(html.split('These are rules of the teaching campaign').length - 1).toBe(1);
    expect(render({}).split('Outcomes are hand-authored teaching indices').length - 1).toBe(1);
  });

  it('the Steward shell owns its dark surface without a .dark ancestor', () => {
    expect(render({}, { isDark: true })).toMatch(/class="wc-mode-shell wc-steward-experience" data-contrast="false" data-dark="true"/);
    expect(source).toContain('.wc-steward-experience[data-dark=true]{--sw-paper:#112a29');
  });
});
