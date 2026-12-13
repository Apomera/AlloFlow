// Round 2 (2026-11-29) game layer for Water Cycle: Be the Water mission board,
// Investigate disclosure, and Storm Lab challenges. Verdicts must come from the
// tool's own models, so these tests run those models rather than restating rules.
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';

const FILE = 'stem_lab/stem_tool_watercycle.js';
const source = readFileSync(FILE, 'utf8');
let W;

beforeAll(() => {
  const element = () => ({ style: {}, appendChild() {}, setAttribute() {} });
  W = { StemLab: { registerTool() {} } };
  vm.runInNewContext(source, {
    window: W,
    document: { head: element(), body: element(), createElement: element, getElementById: () => null },
    console, Math, Date, Object, Array, Number, String, Boolean, JSON, isFinite,
    setTimeout, clearTimeout, setInterval, clearInterval,
  }, { filename: FILE });
});

function render(waterCycle) {
  resetStemLab();
  loadTool(FILE, 'waterCycle');
  return renderTool('waterCycle', { waterCycle });
}

const complete = (K, id, events) => ({ version: 1, id, scenario: 'tropicalOcean', startedAt: 0, status: 'complete', reflection: '', events });

describe('Be the Water mission board (kernel)', () => {
  it('names a start, route and step count for every WC_PILOT_MISSIONS goal', () => {
    const K = W.WaterCyclePilotKernel;
    expect([...K.missionOrder].sort()).toEqual(Object.keys(K.missions).sort());
    for (const id of K.missionOrder) {
      const start = K.missionStarts[id];
      expect(K.practiceState(start, 'tropicalOcean').form).toBe(K.missionStartForm(id));
      const route = K.missionRoute(id);
      // Every required step's canonical transition appears, in order, as adjacent route stops.
      let at = 0;
      K.missions[id].steps.forEach((options) => {
        const [from, to] = options[0].split('>');
        let found = -1;
        for (let i = at; i < route.length - 1; i++) if (route[i] === from && route[i + 1] === to) { found = i; break; }
        expect(found, id + ' ' + options[0]).toBeGreaterThanOrEqual(0);
        at = found + 1;
      });
    }
    expect(K.missionRoute('infiltration')).toEqual(['rain', 'soil', 'groundwater']);
    expect(K.missionStartForm('infiltration')).toBe('liquid');
    expect(K.missionRoute('nope')).toEqual([]);
  });

  it('starts each mission where its brief says', () => {
    const K = W.WaterCyclePilotKernel;
    // "Start in the sea/ocean" missions begin as liquid water at sea; "Fall as rain" as a raindrop; "Land as snow" as a snowflake.
    expect(['condensation', 'runoff', 'infiltration'].map((id) => K.missionStartForm(id))).toEqual(['liquid', 'liquid', 'liquid']);
    expect(K.missionStartForm('plant')).toBe('rain');
    expect(['snowmelt', 'sublimation'].map((id) => K.missionStartForm(id))).toEqual(['snow', 'snow']);
    const sea = K.practiceState('surface', 'tropicalOcean');
    expect(sea.altitudeM).toBe(0);
  });

  it('tells the whole energy story from the live journey, and only when the journey matches', () => {
    const K = W.WaterCyclePilotKernel;
    const mission = { version: 1, id: 'infiltration', scenario: 'tropicalOcean', startedAt: 0, status: 'complete', reflection: '',
      events: [{ from: 'rain', to: 'soil', elapsed: 40 }, { from: 'soil', to: 'groundwater', elapsed: 55 }] };
    let journey = K.missionJourneyStart({ ...mission, status: 'active', events: [] });
    for (const [from, to, t] of [['liquid', 'vapor', 10], ['vapor', 'droplet', 20], ['droplet', 'cloud', 25], ['cloud', 'rain', 30], ['rain', 'soil', 40], ['soil', 'groundwater', 55]]) {
      journey = K.missionJourneyAdd(journey, mission, from, to, t);
    }
    const full = K.missionDebrief(mission, journey);
    expect(full.full).toBe(true);
    expect(full.changes.map((c) => c.from + '>' + c.to)).toEqual(['liquid>vapor', 'vapor>droplet', 'droplet>cloud', 'cloud>rain', 'rain>soil', 'soil>groundwater']);
    expect(full.changes.filter((c) => c.step).map((c) => c.to)).toEqual(['soil', 'groundwater']);
    expect(full.absorbed).toBe(full.changes.filter((c) => K.energyTransfer(c.from, c.to) === 'absorbed').length);
    expect(full.absorbed).toBeGreaterThanOrEqual(1);
    expect(full.released).toBeGreaterThanOrEqual(1);
    // A journey from another attempt, or one missing a recorded step, is ignored.
    expect(K.missionDebrief(mission, { ...journey, startedAt: 9 }).full).toBe(false);
    expect(K.missionDebrief(mission, { ...journey, changes: journey.changes.slice(0, 3) }).full).toBe(false);
    expect(K.missionDebrief(mission, { id: 'infiltration', startedAt: 0, changes: 'x' }).full).toBe(false);
    // Adding is bounded and rejects mismatched attempts and unknown forms.
    expect(K.missionJourneyAdd(journey, { ...mission, startedAt: 3 }, 'rain', 'soil', 60)).toBe(journey);
    expect(K.missionJourneyAdd(journey, mission, 'lava', 'soil', 60)).toBe(journey);
    let long = K.missionJourneyStart(mission);
    for (let i = 0; i < 60; i++) long = K.missionJourneyAdd(long, mission, i % 2 ? 'vapor' : 'liquid', i % 2 ? 'liquid' : 'vapor', i);
    expect(long.changes.length).toBeLessThanOrEqual(40);
    // The journey is logged in receiveSnapshot only for live changes of the active attempt.
    const block = sliceBetween(source, 'function receiveSnapshot(next)', 'var currentRainbowEvidence', { file: FILE, label: 'receiveSnapshot' });
    expect(block).toContain('WCPK.missionJourneyAdd(cur.missionJourney, missionUpdate, prevSnap.form, next.form, next.elapsed)');
    expect(block).toMatch(/WCPK\.isLiveTransition\(prevSnap, next\) && cur\.mission && cur\.mission\.status === 'active'/);
  });

  it('marks only complete, matching results as done and the active attempt as playing', () => {
    const K = W.WaterCyclePilotKernel;
    const results = { condensation: complete(K, 'condensation', []), runoff: { id: 'infiltration', status: 'complete' }, plant: { id: 'plant', status: 'active' }, junk: 5 };
    const board = K.missionBoard(results, { id: 'snowmelt', status: 'active' });
    const byId = Object.fromEntries(board.map((row) => [row.id, row]));
    expect(byId.condensation.done).toBe(true);
    expect(byId.runoff.done).toBe(false);
    expect(byId.plant.done).toBe(false);
    expect(byId.snowmelt.active).toBe(true);
    expect(board.filter((row) => row.active)).toHaveLength(1);
    expect(K.missionBoard(null, null).every((row) => !row.done && !row.active)).toBe(true);
    expect(K.missionBoard('hostile', 42)).toHaveLength(6);
  });

  it('debriefs energy from the recorded events with the kernel energy rule', () => {
    const K = W.WaterCyclePilotKernel;
    const state = { ...K.initialState('tropicalOcean'), form: 'vapor', altitudeM: K.environment('tropicalOcean').lclM + 40 };
    const next = { ...K.step(state, { dt: 0.05, nucleusHit: true }), reason: 'form', surface: 'water', tempC: 20, rh: 100 };
    const won = K.advanceMission(K.startMission('condensation', state), state, next);
    expect(won.status).toBe('complete');
    const debrief = K.missionDebrief(won);
    expect(debrief.changes).toEqual(won.events.map((e) => ({ from: e.from, to: e.to, energy: K.energyTransfer(e.from, e.to), step: true })));
    expect(debrief.full).toBe(false);
    expect(debrief.released).toBe(1);
    expect(debrief.absorbed).toBe(0);
    expect(K.missionDebrief({ ...won, status: 'active' })).toBeNull();
    expect(K.missionDebrief(null)).toBeNull();
    expect(K.missionDebrief({ ...won, events: 'x' }).changes).toEqual([]);
  });

  it('suggests the next unfinished mission and nothing when all are done', () => {
    const K = W.WaterCyclePilotKernel;
    expect(K.missionNext({}, 'condensation')).toBe('runoff');
    expect(K.missionNext({ runoff: complete(K, 'runoff', []) }, 'condensation')).toBe('infiltration');
    const all = Object.fromEntries(K.missionOrder.map((id) => [id, complete(K, id, [])]));
    expect(K.missionNext(all, 'plant')).toBe('');
  });

  it('starts a board mission only on the checkpoint restore frame, with no retroactive credit', () => {
    const block = sliceBetween(source, 'function receiveSnapshot(next)', 'var currentRainbowEvidence', { file: FILE, label: 'receiveSnapshot' });
    expect(block).toContain("next.reason === 'restore'");
    expect(block).toContain('WCPK.startMission(cur.pendingMission, next)');
    // A fresh mission from a restored checkpoint has no events until a live change.
    const K = W.WaterCyclePilotKernel;
    const restored = { ...K.practiceState('surface', 'tropicalOcean'), reason: 'restore' };
    const mission = K.startMission('infiltration', restored);
    expect(mission.events).toEqual([]);
    expect(mission.status).toBe('active');
    expect(K.advanceMission(mission, restored, { ...restored, reason: 'tick' })).toBe(mission);
  });

  it('awards mission XP once per mission and only on a live completion', () => {
    const block = sliceBetween(source, 'function receiveSnapshot(next)', 'var currentRainbowEvidence', { file: FILE, label: 'receiveSnapshot' });
    expect(block).toMatch(/missionUpdate\.status === 'complete' && missionUpdate !== cur\.mission/);
    expect(block).toContain('cur.missionXp[wonMission.id] === true');
    expect(block).toContain("awardStemXP('waterCycle', 10,");
  });
});

describe('Be the Water layout', () => {
  const pilot = (extra) => ({ wcMode: 'pilot', pilot: { onboardingComplete: true, paused: true, ...extra } });

  it('puts the 3D stage first, then the mission board, then setup and reading panels', () => {
    const html = render(pilot());
    const stage = html.indexOf('wc-pilot-stage');
    const board = html.indexOf('id="wcPilotMissionBoard"');
    const setup = html.indexOf('wc-pilot-setup-row');
    const investigate = html.indexOf('id="wcPilotInvestigate"');
    expect(stage).toBeGreaterThan(0);
    expect(board).toBeGreaterThan(stage);
    expect(setup).toBeGreaterThan(board);
    expect(investigate).toBeGreaterThan(setup);
    for (const title of ['Make a cloud', 'Rain to river', 'From sea to aquifer', 'Up through a plant', 'Spring melt', 'Snow to sky']) expect(html).toContain(title);
    expect(html).toContain('Start in the ocean and end up underground.');
    expect(html).toContain('0 of 6 complete');
  });

  it('keeps the comparison lab, sky profile and notebook inside one closed Investigate disclosure', () => {
    const closed = render(pilot());
    const at = indexOfOrThrow(closed, 'id="wcPilotInvestigate"', { file: FILE, label: 'wcPilotInvestigate' });
    const openDetails = closed.lastIndexOf('<details', at);
    expect(openDetails).toBeGreaterThanOrEqual(0);
    const tag = closed.slice(openDetails, indexOfOrThrow(closed, '>', { from: at, file: FILE, label: 'details close' }));
    expect(tag).not.toMatch(/\sopen/);
    const inside = sliceBetween(closed, 'id="wcPilotInvestigate"', 'wc-pilot-alt', { file: FILE, label: 'Investigate body' });
    expect(inside).toContain('Scenario comparison lab');
    expect(inside).toContain('Climate sky profile');
    expect(inside).toContain('Journey notebook');
    const open = render(pilot({ investigateOpen: true }));
    const at2 = indexOfOrThrow(open, 'id="wcPilotInvestigate"', { file: FILE, label: 'wcPilotInvestigate open' });
    const openDetails2 = open.lastIndexOf('<details', at2);
    expect(openDetails2).toBeGreaterThanOrEqual(0);
    expect(open.slice(openDetails2, indexOfOrThrow(open, '>', { from: at2, file: FILE, label: 'details open close' }))).toMatch(/\sopen/);
  });

  it('celebrates a completed mission with its recorded steps and energy, and survives hostile data', () => {
    const events = [{ from: 'vapor', to: 'droplet', elapsed: 12, altitudeM: 800, tempC: 12, rh: 100, surface: 'water' }];
    const mission = { version: 1, id: 'condensation', scenario: 'tropicalOcean', startedAt: 0, status: 'complete', events, reflection: '' };
    const html = render(pilot({ mission, missionCelebrate: 'condensation', missionResults: { condensation: mission } }));
    expect(html).toContain('Mission complete!');
    expect(html).toContain('Energy released to surrounding air');
    expect(html).toContain('Changes that absorbed energy: 0. Changes that released energy: 1.');
    expect(html).toContain('Next mission: Rain to river');
    expect(html).toContain('1 of 6 complete');
    const noCard = render(pilot({ mission, missionCelebrate: '' }));
    expect(noCard).not.toContain('Mission complete!');
    expect(() => render(pilot({ mission: { id: 'condensation', status: 'complete', events: 'bad' }, missionCelebrate: 'condensation', missionResults: 7, pendingMission: {} }))).not.toThrow();
  });
});

describe('Explore mystery cases', () => {
  it('uses the same evaporation statement as the Explore meter', () => {
    const statement = source.match(/var evaporationIndex = ([^\r\n]+);/)[1];
    const inline = new Function('currentSolar', 'currentTemp', 'return ' + statement + ';');
    const M = W.WaterCycleMysteryCases;
    for (const solar of [0, 0.25, 0.5, 1, 1.2, 2]) for (const temp of [-20, 0, 12, 15, 26, 45]) {
      expect(M.evaporationIndex(solar, temp)).toBe(inline(solar, temp));
    }
  });

  it('runs the existing land and evaporation models, and the evidence supports each answer', () => {
    const M = W.WaterCycleMysteryCases, L = W.WaterCycleInvestigationKernel;
    for (const c of M.cases) {
      const run = M.run(c.id);
      if (c.model === 'land') {
        expect(run.a).toEqual(L.land(c.a));
        expect(run.b).toEqual(L.land(c.b));
        expect(run.b.runoff).toBeGreaterThan(run.a.runoff);
        expect(run.b.infiltration).toBeLessThan(run.a.infiltration);
      } else {
        expect(run.b.evaporation).toBeGreaterThan(run.a.evaporation);
      }
      expect(c.options).toContain(c.answer);
      expect(M.verdict(c.id, c.answer)).toEqual({ matched: true, answer: c.answer });
      expect(M.verdict(c.id, c.options.find((o) => o !== c.answer)).matched).toBe(false);
      expect(M.verdict(c.id, 'nonsense')).toBeNull();
    }
    expect(M.run('missing')).toBeNull();
  });

  it('hides the model evidence until an explanation is locked and tested', () => {
    const base = { wcMode: 'explorer', wcSection: 'check' };
    const fresh = render(base);
    expect(fresh).toContain('id="wcMysteryCases"');
    expect(fresh).toContain('Why is the river brown after rain?');
    expect(fresh).not.toContain('<svg class="wc-mystery-chart"');
    const pickedOnly = render({ ...base, wcMystery: { caseId: 'puddle', picks: { puddle: 'runoff' }, tested: { puddle: true } } });
    expect(pickedOnly).not.toContain('<svg class="wc-mystery-chart"');
    expect(pickedOnly).toContain('Lock my explanation');
    const done = render({ ...base, wcMystery: { caseId: 'puddle', picks: { puddle: 'runoff' }, locked: { puddle: true }, tested: { puddle: true } } });
    expect(done).toContain('<svg class="wc-mystery-chart"');
    expect(done).toContain('The evidence points to Evaporation.');
    const M = W.WaterCycleMysteryCases, run = M.run('puddle');
    expect(done).toContain(run.a.evaporation.toFixed(2) + '×');
    expect(done).toContain(run.b.evaporation.toFixed(2) + '×');
    expect(() => render({ ...base, wcMystery: { caseId: 5, picks: 'x', locked: [], tested: null } })).not.toThrow();
  });
});

describe('Mystery case option form', () => {
  it('never makes the key the longest option, and shows options in a fixed per-case order', () => {
    const M = W.WaterCycleMysteryCases;
    const positions = [];
    for (const c of M.cases) {
      const html = render({ wcMode: 'explorer', wcSection: 'check', wcMystery: { caseId: c.id } });
      const labels = [...html.matchAll(/<label class="wc-mystery-option">.*?value="([a-z]+)".*?<span>([^<]*)<\/span><\/label>/g)].map((m) => ({ id: m[1], text: m[2] }));
      expect(labels.map((l) => l.id)).toEqual(M.order(c.id));
      const longest = Math.max(...labels.map((l) => l.text.length));
      const key = labels.find((l) => l.id === c.answer);
      expect(key.text.length, c.id).toBeLessThan(longest);
      expect(M.order(c.id)).toEqual(M.order(c.id));
      expect([...M.order(c.id)].sort()).toEqual([...c.options].sort());
      positions.push(M.order(c.id).indexOf(c.answer));
    }
    expect(new Set(positions).size).toBeGreaterThan(1);
  });
});

describe('Explore touch targets, Read more, and About this model', () => {
  it('puts Sun, cloud and ground buttons on the 2D picture, wired to the existing controls', () => {
    const html = render({ wcMode: 'explorer', climSolar: 1.5, landRainIntensity: 55, landCover: 'urban' });
    expect(html).toContain('data-wc-touch="sun"');
    expect(html).toContain('data-wc-touch="cloud"');
    expect(html).toContain('data-wc-touch="ground"');
    expect(html).toContain('Sunlight 150%');
    expect(html).toContain('Ground: Paved');
    expect(html).toContain('Press to change it to Forest.');
    expect(source).toContain("adjustClimate('climSolar', val)");
    expect(source).toContain("adjustLand('landRainIntensity', val)");
    expect(source).toContain("adjustLand('landCover', v)");
    // The Sun button sits where the painter draws the Sun.
    expect(source).toMatch(/left: \(WC_SUN_X_FRAC \* 100\) \+ '%', top: sunTopPct \+ '%'/);
    expect(source).toContain('wcSunYFrac(skyNow)');
  });

  it('tucks the matter-and-energy reading into one Read more disclosure, remembered per student', () => {
    const closed = render({ wcMode: 'explorer' });
    expect(closed).toMatch(/<details class="wc-read-more" id="wcReadMore"><summary class="wc-read-more-summary">Read more about /);
    expect(closed).toContain('Matter, energy, and physical time');
    const open = render({ wcMode: 'explorer', wcReadMoreOpen: true });
    expect(open).toMatch(/<details class="wc-read-more" id="wcReadMore" open="">/);
  });

  it('has one About this model per touched mode, holding the moved caveats verbatim', () => {
    const explore = render({ wcMode: 'explorer' });
    const ea = sliceBetween(explore, 'id="wcExploreAboutModel"', null, { file: FILE, label: 'wcExploreAboutModel' });
    expect(ea).toContain('Teaching index, not a measured evaporation rate.');
    expect(ea).toContain('One illustrated route through a branching cycle. Diagrams are not to scale, and animation time is compressed.');
    expect(explore.split('Teaching index, not a measured evaporation rate.</p>').length).toBe(2);
    const storm = render({ wcMode: 'precipHunt' });
    const sa = sliceBetween(storm, 'id="wcPrecipAboutModel"', null, { file: FILE, label: 'wcPrecipAboutModel' });
    for (const text of ['Qualitative teaching model, not a weather measurement or forecast.', 'Read these as model experiments.', 'Every sample holds storm time fixed.', 'The track control steers an illustrative weather column']) {
      expect(sa).toContain(text);
      expect(storm.split(text).length, text).toBe(2);
    }
    const pilot = render({ wcMode: 'pilot', pilot: { onboardingComplete: true } });
    const pa = sliceBetween(pilot, 'id="wcPilotAboutModel"', null, { file: FILE, label: 'wcPilotAboutModel' });
    expect(pa).toContain('Ray paths are schematic, not to scale.');
    expect(pa).toContain('Exposure is a compressed teaching index');
  });

  it('hides the stormwater invite in Be the Water only', () => {
    expect(render({ wcMode: 'pilot', pilot: { onboardingComplete: true } })).not.toContain('Where will the stormwater go?');
    expect(render({ wcMode: 'precipHunt' })).toContain('Where will the stormwater go?');
  });
});

describe('Storm Lab challenges', () => {
  it('takes every verdict from computeWcPrecipitationModel', () => {
    const SC = W.WaterCycleStormChallenges, P = W.WaterCyclePrecipitationKernel;
    const setups = [P.presets.gentleRain, P.presets.freezingRain, P.presets.hailstorm, P.presets.virga, P.presets.summerStorm, P.presets.mountainSnow,
      SC.challenges.find((c) => c.id === 'sleet').example];
    for (const setup of setups) for (const c of SC.challenges) {
      const model = P.compute(setup);
      const verdict = SC.check(setup, c.id);
      expect(verdict.visualType).toBe(model.visualType);
      expect(verdict.solved).toBe(c.id === 'lightning' ? model.lightningEligible : model.visualType === { freezingRain: 'freezing-rain', sleet: 'sleet', hail: 'hail', virga: 'virga' }[c.id]);
    }
    expect(SC.check(P.presets.gentleRain, 'unknown')).toBeNull();
  });

  it('has a model-verified working example for each challenge and none is solved at the start', () => {
    const SC = W.WaterCycleStormChallenges, P = W.WaterCyclePrecipitationKernel;
    const start = { ...P.presets[SC.start], stormTime: 52 };
    for (const c of SC.challenges) {
      const example = c.example || P.presets[c.preset];
      expect(SC.check(example, c.id).solved, c.id).toBe(true);
      expect(SC.check(start, c.id).solved, c.id).toBe(false);
    }
  });

  it('gives hints that name real readings, and a named reading really can solve one- and two-reading puzzles', () => {
    const SC = W.WaterCycleStormChallenges, P = W.WaterCyclePrecipitationKernel;
    const start = { ...P.presets[SC.start], stormTime: 52 };
    const keys = SC.inputs.map((i) => i.key);
    for (const c of SC.challenges) {
      const hint = SC.hint(start, c.id);
      expect(['one', 'two', 'many']).toContain(hint.kind);
      hint.keys.forEach((k) => expect(keys).toContain(k));
      if (hint.kind === 'one') {
        const input = SC.inputs.find((i) => i.key === hint.keys[0]);
        const found = Array.from({ length: 21 }, (_, n) => input.min + (input.max - input.min) * n / 20)
          .some((v) => SC.check({ ...start, [input.key]: v }, c.id).solved);
        expect(found, c.id).toBe(true);
      }
      if (hint.kind === 'two') {
        const [a, b] = hint.keys.map((k) => SC.inputs.find((i) => i.key === k));
        const grid = (i) => Array.from({ length: 17 }, (_, n) => i.min + (i.max - i.min) * n / 16);
        const found = grid(a).some((va) => grid(b).some((vb) => SC.check({ ...start, [a.key]: va, [b.key]: vb }, c.id).solved));
        expect(found, c.id).toBe(true);
      }
    }
    expect(SC.hint(P.presets.virga, 'virga')).toEqual({ kind: 'solved', keys: [] });
  });

  it('renders the challenge card beside the controls with the cited real-world hook', () => {
    const html = render({ wcMode: 'precipHunt', precipHunt: { stormChallenge: { id: 'freezingRain' } } });
    const card = html.indexOf('id="wcStormChallenges"');
    expect(card).toBeGreaterThan(html.indexOf('wc-precip-controls'));
    expect(card).toBeLessThan(html.indexOf('Cloud engine'));
    expect(html).toContain('Check my storm');
    expect(html).toContain('https://www.weather.gov/media/publications/assessments/iceflood.pdf');
    expect(html).toContain('0 of 5 solved');
  });

  it('shows a stored verdict, the preset caveat and a hint without numbers', () => {
    const last = { id: 'sleet', solved: false, usedPreset: false, label: 'Steady rain', description: 'd', hintKind: 'two', hintKeys: ['midLevelTempC', 'surfaceTempC'], setup: 'x' };
    const html = render({ wcMode: 'precipHunt', precipHunt: { stormChallenge: { id: 'sleet', last } } });
    expect(html).toContain('Not yet. The model says: Steady rain.');
    expect(html).toContain('change two readings together');
    expect(html).toContain('You changed the chamber since this check.');
    const hint = html.match(/<span class="wc-storm-ch-hint">([^<]*)<\/span>/);
    expect(hint && hint[1]).toContain('Middle-atmosphere temperature');
    expect(hint[1]).not.toMatch(/\d/);
    const preset = render({ wcMode: 'precipHunt', precipHunt: { stormChallenge: { id: 'virga', last: { ...last, id: 'virga', solved: true, usedPreset: true } } } });
    expect(preset).toContain('You loaded a ready-made example.');
    expect(() => render({ wcMode: 'precipHunt', precipHunt: { stormChallenge: { id: 9, solved: 'x', last: { id: 9 } } } })).not.toThrow();
  });
});
