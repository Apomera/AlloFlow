import { afterEach, describe, expect, it } from 'vitest';
import { createLab, saved, source } from './helpers/aquaculture_lab_helpers.js';

const lab = createLab();
afterEach(() => lab.unmount());
const still = () => ({ pos: { x: 0, z: 0 }, heading: 0, speed: 0, throttle: 0 });
const run = (H, boat, input, seconds, hz = 60) => { for (let i = 0; i < seconds * hz; i++) H.stepBoat(boat, input, 1 / hz); return boat; };

describe('Boat handling', () => {
  it('steers the way the learner presses', async () => {
    const H = await lab.mount('sim');
    expect(run(H, still(), { accel: 1, steer: 0 }, 3).pos.z).toBeLessThan(-3);
    // Positive steer raises rotation.y, which is a turn to port (west, -x) when heading up-river.
    expect(run(H, still(), { accel: 1, steer: 1 }, 1.2).pos.x).toBeLessThan(0);
    expect(run(H, still(), { accel: 1, steer: -1 }, 1.2).pos.x).toBeGreaterThan(0);
  });

  it('moves the boat the same distance at 30, 60 and 144 frames a second', async () => {
    const H = await lab.mount('sim');
    const distance = [30, 60, 144].map((hz) => -run(H, still(), { accel: 1, steer: 0 }, 6, hz).pos.z);
    expect(Math.max(...distance) - Math.min(...distance)).toBeLessThan(Math.max(...distance) * .06);
  });

  it('judges red-right-returning where the boat crosses each gate', async () => {
    const H = await lab.mount('sim');
    expect(H.crossedGate(-4, 0, -6)).toMatchObject({ index: 0, correct: true });
    expect(H.crossedGate(-24, 7, -26)).toMatchObject({ index: 1, side: 'nun-to-port', correct: false });
    expect(H.crossedGate(-49, -7, -51)).toMatchObject({ index: 2, side: 'can-to-starboard', correct: false });
    expect(H.crossedGate(-6, 0, -4)).toBeNull();
  });

  it('stops the boat at the edge of the water and tells the landing from the shore', async () => {
    const H = await lab.mount('sim');
    // Heading PI points down-river, at the landing.
    const boat = { ...still(), pos: { x: 0, z: 9 }, heading: Math.PI, speed: 3 };
    expect(H.limitBoat(boat)).toBe('landing');
    expect(boat.speed).toBe(0);
    const leaving = { ...still(), pos: { x: 0, z: 9 }, speed: 3 };
    expect(H.limitBoat(leaving)).toBe('landing');
    expect(leaving.speed).toBe(3);
    const aside = still(); aside.pos.x = 90;
    expect(H.limitBoat(aside)).toBe('edge');
    expect(aside.pos.x).toBe(30);
    expect(H.limitBoat(still())).toBe('');
  });

  it('lets a boat leave every edge, whatever the current and the frame rate', async () => {
    const H = await lab.mount('sim');
    const edges = [
      { name: 'north', x: 0, z: -115, from: 0, want: Math.PI, away: (b) => b.pos.z + 115 },
      { name: 'landing', x: 0, z: 6.5, from: 0, want: 0, away: (b) => 6.5 - b.pos.z },
      { name: 'east', x: 30, z: -50, from: -Math.PI / 2, want: Math.PI / 2, away: (b) => 30 - b.pos.x },
      { name: 'west', x: -30, z: -50, from: Math.PI / 2, want: -Math.PI / 2, away: (b) => b.pos.x + 30 }
    ];
    const stuck = [];
    for (const scenario of ['training', 'freshet', 'heat-slack']) for (const hz of [12.5, 30, 60, 144]) for (const edge of edges) {
      const boat = { ...still(), pos: { x: edge.x, z: edge.z }, heading: edge.from };
      let seconds = 0;
      while (seconds < 60 && edge.away(boat) < 5) {
        const error = edge.want - boat.heading;
        H.stepBoat(boat, { accel: 1, steer: error > .05 ? 1 : error < -.05 ? -1 : 0 }, 1 / hz);
        const current = H.missionCurrentDisplacement(scenario, 1 / hz);
        boat.pos.x += current.x; boat.pos.z += current.z;
        H.limitBoat(boat);
        seconds += 1 / hz;
      }
      if (seconds >= 60) stuck.push([scenario, hz, edge.name].join(' '));
    }
    expect(stuck).toEqual([]);
  });

  it('lets a low-oxygen visit end without seeding, but no other visit', async () => {
    const H = await lab.mount('sim');
    expect(H.missionSeedingComplete('heat-slack', 0, 'pause-verify-do')).toBe(true);
    expect(H.missionSeedingComplete('heat-slack', 4, 'add-droppers')).toBe(false);
    expect(H.missionSeedingComplete('freshet', 4, 'resample-after-mixing')).toBe(false);
    expect(H.missionSeedingComplete('freshet', 5, '')).toBe(true);
  });
});

describe('Mission history', () => {
  it('keeps earlier runs when a mission is replayed and never repeats one', async () => {
    const H = await lab.mount('sim');
    let record = null;
    for (let i = 1; i <= 34; i++) record = H.recordMissionRun(record, { completedAt: i, mode: '3d', reflection: 'run ' + i });
    const runs = H.missionRuns(record);
    expect(runs.map((item) => item.completedAt)).toEqual(Array.from({ length: 30 }, (_, i) => 34 - i));
    expect(H.missionRuns(H.mergeMissionRecords(record, record))).toHaveLength(30);
    expect(H.missionRuns(null)).toEqual([]);
  });

  it('never drops a run on this device, and never refuses a backup over old runs', async () => {
    const H = await lab.mount('sim');
    const make = (first, count) => { let record = null; for (let i = 0; i < count; i++) record = H.recordMissionRun(record, { completedAt: first + i, mode: '3d', reflection: '' }); return record; };
    const times = (record) => H.missionRuns(record).map((item) => item.completedAt);
    expect(times(H.mergeMissionRecords(make(1, 10), make(100, 20)))).toHaveLength(30);
    // 25 older runs here, 20 newer ones in the file: all 25 stay and the five newest imported runs join them.
    const merged = times(H.mergeMissionRecords(make(1, 25), make(100, 20)));
    expect(merged.filter((time) => time < 100)).toHaveLength(25);
    expect(merged.filter((time) => time >= 100)).toEqual([119, 118, 117, 116, 115]);
    expect(times(H.mergeMissionRecords(make(100, 30), make(1, 5)))).toEqual(times(make(100, 30)));
    const plan = H.planLearningPortfolioImport({ completedMissions: { 'mission-1': make(1, 25) } }, { kind: 'aquaculture-learning-portfolio', version: 1, learning: { completedMissions: { 'mission-1': make(100, 20) } } }, ['lease']);
    expect(plan.runsLeftOut).toBe(15);
  });

  it('revises the answer that was opened and keeps every other saved answer', async () => {
    const answer = (time, choiceIndex, reflection) => ({ completedAt: time, mode: 'decision-scenario', choiceIndex, choice: 'x', reflection });
    const imported = 'Imported: wait for the wind to drop, then confirm.';
    await lab.mount('home', { completedMissions: { 'mission-6': { ...answer(200, 1, imported), runs: [answer(100, 0, 'Mine: the buyer cannot wait for another day.')] } } });
    await lab.click('Review decision evidence: Kelp Harvest Day (Spring)');
    const box = [...lab.host.querySelectorAll('textarea')].find((item) => item.value === imported);
    await lab.type(box, 'Revised: call the processor and move the pickup by a day.');
    const save = [...lab.host.querySelectorAll('button')].find((item) => /update mission evidence/i.test(item.textContent));
    await lab.click(save);
    const texts = () => { const record = saved().completedMissions['mission-6']; return [record, ...(record.runs || [])].map((item) => item.reflection.split(':')[0]); };
    expect(texts()).toEqual(['Revised', 'Mine']);
    await lab.type(box, 'Again: the same card, saved a second time, is one answer.');
    await lab.click(save);
    expect(texts()).toEqual(['Again', 'Mine']);
  });

  it('counts one bump as one mistake and says when droppers are still on board', () => {
    expect(source).toContain('if (contact) boatState.contactAt = elapsed; else if (elapsed - (boatState.contactAt || 0) > 3) boatState.buoyContactShown = false;');
    // A different buoy is a new mistake, even straight after the first.
    expect(source).toContain('if (contact && boatState.buoyContactShown !== contact.index + contact.type) {');
    expect(source).toContain('if (limit) boatState.edgeAt = elapsed; else if (elapsed - (boatState.edgeAt || 0) > 3) boatState.edgeShown = false;');
    expect(source).not.toContain("boatState.decisionFeedback + ' Return to the landing when ready.'");
  });

  it('keeps the longer note when both devices hold the same run', async () => {
    const H = await lab.mount('sim');
    const merged = H.mergeMissionRecords({ completedAt: 5, mode: '3d', reflection: '' }, { completedAt: 5, mode: '3d', reflection: 'Salinity rose with depth.' });
    expect(merged.reflection).toBe('Salinity rose with depth.');
    expect(merged.runs).toBeUndefined();
  });

  it('joins two notes on one topic without losing the one on this device', async () => {
    const H = await lab.mount('home');
    expect(H.mergeTopicNote('Mine', '')).toMatchObject({ text: 'Mine', combined: false });
    const both = H.mergeTopicNote('My note.', 'Their note.');
    expect(both.combined).toBe(true);
    expect(both.text).toContain('My note.');
    expect(both.text).toContain('Their note.');
    expect(H.mergeTopicNote(both.text, 'Their note.').text).toBe(both.text);
    const full = H.mergeTopicNote('x'.repeat(600), 'y'.repeat(50));
    expect(full.text).toBe('x'.repeat(600));
    expect(full.shortened).toBe(true);
  });
});

describe('Achievements come from saved work', () => {
  const byId = (list, id) => list.find((item) => item.id === id);
  it('starts empty, counts each field day once, and needs a real one-change pair for Fair Tester', async () => {
    const H = await lab.mount('achievements');
    const empty = H.sanitizeLearningData({});
    expect(H.achievements(empty).every((item) => !item.done)).toBe(true);
    const clean = H.sanitizeLearningData({ completedMissions: { 'mission-1': { completedAt: 5, mode: 'guided', summary: { scenarioId: 'freshet', droppersDeployed: 5, buoyViolations: 0 } } } });
    expect(byId(H.achievements(clean), 'first-cast').done).toBe(true);
    expect(byId(H.achievements(clean), 'all-weather').count).toBe(1);
  });
  it('shows progress on the page', async () => {
    await lab.mount('achievements', { probeReadings: Array.from({ length: 3 }, () => ({ temp: 12, salinity: 30, DO: 8, pH: 8, chlA: 3, depth: 'surface' })) });
    expect(lab.host.textContent).toContain('First Probe');
    expect(lab.host.textContent).toMatch(/3 (of|\/) 10/);
  });
  it('counts a topic for the reader badge only when a note or a right check backs it up', async () => {
    const ids = ['lease', 'permitwf', 'econ', 'aqinsurance', 'nssp', 'foodsafety', 'site', 'history', 'voices'], stamp = Date.now();
    await lab.mount('achievements', { completedTopics: Object.fromEntries(ids.map((id) => [id, stamp])), topicNotes: Object.fromEntries(ids.slice(0, 4).map((id) => [id, 'A note that is long enough to count.'])), checkedTopics: Object.fromEntries(ids.slice(4, 7).map((id) => [id, stamp])) });
    expect(lab.host.textContent).toMatch(/7 (of|\/) 10/);
    expect(lab.host.textContent).toMatch(/4 (of|\/) 5/);
  });
});

describe('Guided route', () => {
  it('has a guided start and asks before a started 3D run is thrown away', async () => {
    await lab.mount('sim');
    expect([...lab.host.querySelectorAll('button')].some((item) => /^Start the 2D trip$/.test(item.textContent))).toBe(true);
    expect(source).toContain("onExitRequest: askToLeaveSim");
    // Nothing is left to lose once the run is saved at the dock.
    expect(source).toContain('if (!hud.returnedHome && (hud.gatesPassed || hud.buoyViolations || hud.droppersDeployed || hud.surfaceSampled || hud.cropDepthSampled)) askToLeaveSim(); else stopSim();');
    expect(source).toContain('opts.onExitRequest && !boatState.returnedHome && (boatState.gates.some(Boolean) || boatState.buoyViolations || boatState.droppersDeployed');
  });
  it('drops a pending 3D start when the learner leaves the page', async () => {
    let ready;
    await lab.mount('sim');
    window.StemLab.ensureThree = () => ({ then(callback) { ready = callback; return { catch() {} }; } });
    const launch = [...lab.host.querySelectorAll('button')].find((item) => /^Open in 3D: /.test(item.textContent));
    await lab.click(launch);
    expect(typeof ready).toBe('function');
    await lab.click([...lab.host.querySelectorAll('button')].find((item) => /home/i.test(item.textContent) || /home/i.test(item.getAttribute('aria-label') || '')));
    ready();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(lab.host.textContent).not.toMatch(/3D .*could not/i);
    expect(lab.host.querySelector('canvas')).toBeNull();
  });
});
