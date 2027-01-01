import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { internals, renderTab } from './helpers/dino_lab_harness.js';

// The living-animal engine is private to the tool, so it is read from the
// shipped file between its own markers. A renamed marker fails loudly.
const src = readFileSync('stem_lab/stem_tool_dinolab.js', 'utf8');
const start = src.indexOf('  // ══ LIVING ANIMALS ═');
const end = src.indexOf('  // ══ END LIVING ANIMALS ═', start);
if (start < 0 || end < 0) throw Error('Living animal engine bounds missing');
const I = internals();
const names = ['DINO_VALLEY', 'DINO_VALLEY_PLACES', 'DINO_VALLEY_TESTS', 'dinoLivingValley', 'dinoLivingValleyCast', 'dinoLivingValleyTrials', 'dinoLivingValleyScore', 'dinoLivingValleyPrefs', 'dinoLivingValleyPlants', 'dinoLivingValleyWords', 'dinoLivingValleyLine', 'dinoLivingValleyStates', 'dinoLivingValleyWhy', 'dinoLivingFootfall', 'dinoLivingRestSetup', 'DINO_LIVING_HIT', 'dinoLivingHit', 'dinoLivingDefence', 'dinoLivingDefenceWords', 'dinoLivingRestWords', 'dinoLivingLimb', 'dinoLivingLimbParts', 'DINO_LIVING_YOU', 'dinoLivingShape', 'dinoLivingMesh', 'dinoLivingPrim', 'dinoLivingWet', 'DINO_LIVING_PLANS', 'DINO_LIVING_REGIONS', 'DINO_LIVING_CHICKEN', 'DINO_LIVING_SCALE_PROPS', 'dinoLivingScaleProp', 'dinoLivingDossierText', 'dinoLivingPlanFor', 'dinoLivingRig', 'dinoLivingSculpt', 'dinoLivingPack', 'dinoLivingAssemble', 'dinoLivingCoverageMap', 'dinoLivingFieldCardMeta', 'dinoLivingFieldCard', 'dinoLivingCompareCard', 'dinoLivingEvidenceRig', 'dinoLivingPartPoint', 'dinoLivingShapeOverlayData', 'dinoLivingWorkerSource', 'dinoLivingMeasure', 'dinoLivingMotionSetup', 'dinoLivingGaitInfo', 'dinoLivingPose', 'dinoLivingForward', 'dinoLivingQRot', 'dinoLivingWebTips', 'dinoLivingFit', 'dinoLivingFrameBudget', 'dinoLivingPaddle', 'dinoLivingPrefs', 'dinoLivingEvidenceInUse', 'dinoLivingRegionWords', 'dinoLivingRegionNote', 'DINO_LIVING_QUIZ', 'DINO_LIVING_LINE', 'DINO_LIVING_TIMES', 'dinoLivingBoneWords', 'dinoLivingTraits', 'dinoLivingGroup', 'dinoLivingPlantWords', 'dinoLivingVoice', 'dinoLivingPipe', 'dinoLivingBooms', 'dinoLivingStride', 'dinoLivingPickCast', 'dinoLivingDiet', 'dinoLivingLine', 'dinoLivingScene', 'dinoLivingFlora', 'DINO_LIVING_ORGANS', 'dinoLivingAirSacs', 'dinoLivingLeafy', 'dinoLivingPulse', 'dinoLivingOrganWords', 'dinoLivingInsideNote', 'dinoLivingPipeLength', 'dinoLivingGrowth', 'dinoLivingAges', 'dinoLivingRings', 'dinoLivingTooth', 'dinoLivingToothWords', 'dinoLivingToothArt', 'dinoLivingHard', 'dinoLivingNotes', 'dinoLivingNoteText', 'DINO_LIVING_TASKS'];
const E = new Function('mulberry32', 'habitatProfileFor', 'T', 'dinoBodyLabelLayout', 'dinoShapeLimbPerspectiveRows', src.slice(start, end) + '\nreturn {' + names.join(',') + '};')(
  () => () => 0.5,
  () => ({}),
  {},
  I.dinoBodyLabelLayout,
  chains => chains.map(c => ({ id: c.id, modelPercent: 90, viewPercent: 85, status: 'ready' }))
);
const low = { quality: 'low' };
const packed = {};
function pack(id) {
  if (!packed[id]) { const entry = E.dinoLivingPlanFor(id === 'chicken' ? E.DINO_LIVING_CHICKEN : I.byId(id)); packed[id] = { entry, p: E.dinoLivingPack(E.dinoLivingSculpt(entry, low)) }; }
  return packed[id];
}
function partBox(p, part) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; let count = 0;
  for (let i = 0; i < p.part.length; i++) if (p.part[i] === part) { count++; for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p.pos[i * 3 + k]); hi[k] = Math.max(hi[k], p.pos[i * 3 + k]); } }
  return { lo, hi, count };
}

describe('living animals: catalog coverage', () => {
  it('gives every catalog species a body plan and flags non-dinosaurs as comparison outgroups', () => {
    const missing = I.DINOS.filter(d => !E.dinoLivingPlanFor(d)).map(d => d.id).sort();
    expect(missing).toEqual([]);
    const outgroups = I.DINOS.filter(d => E.dinoLivingPlanFor(d)?.outgroup).map(d => d.id).sort();
    expect(outgroups).toEqual(['dimetrodon', 'mosasaurus', 'pteranodon']);
    expect(E.dinoLivingPlanFor(E.DINO_LIVING_CHICKEN).key).toBe('bird');
    for (const id of outgroups) {
      const { p } = pack(id);
      expect(p.skin.pos.length / 3, id + ' skin').toBeGreaterThan(200);
      expect(p.skeleton.pos.length / 3, id + ' skeleton').toBeGreaterThan(200);
      expect(p.skin.pos.every(Number.isFinite), id + ' finite').toBe(true);
    }
  }, 60000);
  it('scales each body to the catalog length', () => {
    for (const id of ['tyrannosaurus', 'triceratops', 'velociraptor', 'brachiosaurus']) {
      const entry = E.dinoLivingPlanFor(I.byId(id)), m = E.dinoLivingMeasure(entry);
      expect(m.length / I.byId(id).lengthM, id).toBeGreaterThan(0.8);
      expect(m.length / I.byId(id).lengthM, id).toBeLessThan(1.2);
    }
  });
});

describe('living animals: sculpted geometry', () => {
  it.each(['tyrannosaurus', 'triceratops', 'stegosaurus', 'velociraptor'])('%s has finite, bound, two-sided meshes', id => {
    const { p } = pack(id);
    for (const layer of ['skin', 'hard', 'skeleton']) {
      const m = p[layer], n = m.pos.length / 3;
      expect(n, layer).toBeGreaterThan(200);
      for (const list of ['pos', 'nor', 'col']) expect(m[list].every(Number.isFinite), layer + ' ' + list).toBe(true);
      expect(m.idx.length % 3).toBe(0);
      expect(m.idx.every(v => v < n), layer + ' indices').toBe(true);
      let worst = 0; for (let i = 0; i < n; i++) worst = Math.max(worst, Math.abs(m.sw[i * 4] + m.sw[i * 4 + 1] + m.sw[i * 4 + 2] + m.sw[i * 4 + 3] - 1));
      expect(worst, layer + ' bone weights').toBeLessThan(0.02);
    }
    let left = 0, right = 0; for (let i = 2; i < p.skin.pos.length; i += 3) { left = Math.min(left, p.skin.pos[i]); right = Math.max(right, p.skin.pos[i]); }
    expect(Math.abs(left + right) / right).toBeLessThan(0.02);
  }, 60000);
  it('builds the same animal inside the worker as on the page', () => {
    for (const animal of ['velociraptor', 'yi', 'pachyrhinosaurus', 'stegouros', 'mosasaurus']) { const { entry, p } = pack(animal); const sent = [];
    const run = new Function('postMessage', 'var onmessage;' + E.dinoLivingWorkerSource() + ';return onmessage;')((m) => sent.push(m));
    run({ data: { id: 7, entry: JSON.parse(JSON.stringify({ key: entry.key, coat: entry.coat, plan: entry.plan, scale: entry.scale })), options: low } });
    expect(sent[0].error).toBeUndefined(); expect(sent[0].id).toBe(7);
    expect(sent[0].packed.skin.pos.length).toBe(p.skin.pos.length);
    expect(sent[0].packed.skeleton.pos.length).toBe(p.skeleton.pos.length); expect(sent[0].packed.hard.pos.length).toBe(p.hard.pos.length); expect(!!sent[0].packed.ridge).toBe(!!p.ridge); }
  }, 60000);
});

describe('living animals: comparative anatomy', () => {
  it.each(['tyrannosaurus', 'triceratops', 'stegosaurus', 'velociraptor'])('%s has every homologous bone group', id => {
    const { p } = pack(id);
    for (const g of E.DINO_LIVING_REGIONS) for (const part of g.parts) expect(partBox(p.skeleton, part).count, id + ' ' + g.id + ' ' + part).toBeGreaterThan(20);
  }, 60000);
  it('keeps horns, plates and teeth in the skeleton', () => {
    const tri = pack('triceratops'), skull = partBox(tri.p.skeleton, 1), hard = partBox({ pos: tri.p.hard.pos, part: tri.p.hard.pos.filter((_, i) => i % 3 === 0).fill(0) }, 0);
    expect(skull.hi[1]).toBeGreaterThan(hard.hi[1] * 0.95);
    expect(partBox(pack('stegosaurus').p.skeleton, 0).count).toBeGreaterThan(1000);
    expect(partBox(pack('tyrannosaurus').p.skeleton, 0).count).toBe(0);
  }, 60000);
  it('gives only ornithischians a forward prong on a backward pubis', () => {
    const reach = id => { const q = pack(id), pubis = partBox(q.p.skeleton, 15), hip = q.entry.plan.leg.j[0][0], femur = partBox(q.p.skeleton, 11); return (pubis.hi[0] - hip) / (femur.hi[1] - femur.lo[1]); };
    expect(reach('triceratops')).toBeGreaterThan(reach('velociraptor') * 2);
    expect(reach('stegosaurus')).toBeGreaterThan(reach('velociraptor') * 2);
  }, 60000);
  it('measures the proportions the text relies on', () => {
    const m = id => E.dinoLivingMeasure(E.dinoLivingPlanFor(id === 'chicken' ? E.DINO_LIVING_CHICKEN : I.byId(id)));
    const rex = m('tyrannosaurus'), tri = m('triceratops'), brachio = m('brachiosaurus'), raptor = m('velociraptor'), hen = m('chicken');
    expect(rex.armLeg).toBeLessThan(0.4); expect(brachio.armLeg).toBeGreaterThan(rex.armLeg * 2);
    expect(brachio.neckShare).toBeGreaterThan(0.3); expect(tri.neckShare).toBeLessThan(0.15);
    expect(tri.skullShare).toBeGreaterThan(rex.skullShare);
    expect(hen.lower).toBeGreaterThan(tri.lower);
    expect(rex.pubis).toBe('forward'); expect(tri.pubis).toBe('backward'); expect(raptor.pubis).toBe('backward');
    expect(raptor.sickle).toBeTruthy(); expect(rex.sickle).toBeFalsy(); expect(hen.teeth).toBeFalsy();
  });
  it('writes a note for every region of every body plan', () => {
    const t = (k, f) => f, seen = new Set();
    for (const d of I.DINOS) { const e = E.dinoLivingPlanFor(d); if (!e || seen.has(e.key)) continue; seen.add(e.key); const m = E.dinoLivingMeasure(e); for (const g of E.DINO_LIVING_REGIONS) { const note = E.dinoLivingRegionNote(t, g.id, m); expect(note, e.key + ' ' + g.id).toMatch(/\.$/); expect(note).not.toMatch(/undefined|NaN|\{/); } }
    expect(seen.size).toBeGreaterThan(15);
  });
});

describe('living animals: movement', () => {
  it.each(Object.keys(E.DINO_LIVING_PLANS))('%s plants its feet without sliding', key => {
    const plan = E.DINO_LIVING_PLANS[key], rig = E.dinoLivingRig(plan), span = plan.headAt[0] + plan.headLen - plan.body[0][0], m = E.dinoLivingMotionSetup(rig, plan, plan.ref / span);
    for (const speed of [m.walk, m.max]) {
      const info = E.dinoLivingGaitInfo(m, speed), stride = info.stride / m.scale, last = {}; let slip = 0, sink = 0;
      for (let i = 0; i <= 120; i++) {
        const pose = E.dinoLivingPose(rig, plan, m, { speed, phase: i / 120, time: i * 0.01 }), at = E.dinoLivingForward(rig, pose);
        pose.feet.forEach(f => {
          const limb = m.limbs.find(l => l.side === f.side && l.fore === f.fore), bone = limb.bones[3], tip = E.dinoLivingQRot(at.rot[bone], [limb.reach, limb.tipY ? -limb.rest[3][1] : 0, 0]).map((q, j) => q + at[bone][j]), id = f.side + '-' + f.fore, x = tip[0] + i / 120 * stride;
          expect(tip.every(Number.isFinite)).toBe(true);
          if (f.planted) { if (last[id] != null) slip = Math.max(slip, Math.abs(x - last[id]) * 120 / stride); last[id] = x; sink = Math.max(sink, Math.abs(tip[1]) / m.h); } else last[id] = null;
        });
      }
      expect(slip, 'slip at ' + speed.toFixed(1) + ' m/s').toBeLessThan(0.02); expect(sink).toBeLessThan(0.05);
    }
  });
  it('shortens ground contact as speed rises', () => {
    const plan = E.DINO_LIVING_PLANS.ostrich, rig = E.dinoLivingRig(plan), m = E.dinoLivingMotionSetup(rig, plan, 1);
    const walk = E.dinoLivingGaitInfo(m, m.walk), run = E.dinoLivingGaitInfo(m, m.max);
    expect(walk.duty).toBeGreaterThan(0.5); expect(run.duty).toBeLessThan(0.5); expect(run.stride).toBeGreaterThan(walk.stride);
  });
});

describe('living animals: saved state and page', () => {
  it('drops hostile saved choices', () => {
    for (const raw of [null, 5, 'x', [], { layer: '<img>', clock: {}, habitat: 0, person: 'yes', region: '__proto__', scale: [], chicken: {} }]) expect(E.dinoLivingPrefs(raw)).toEqual({});
    expect(E.dinoLivingPrefs({ layer: 'xray', clock: 'evening', habitat: false, person: true, region: 'hips', scale: 'true', map: false, chicken: 'none' })).toEqual({ layer: 'xray', clock: 'evening', habitat: false, person: true, region: 'hips', scale: 'true', map: false, chicken: 'none' });
  });
  it('opens the unified living field station on Life view by default and preserves evidence work in progress', () => {
    expect(E.dinoLivingEvidenceInUse({ field3dSelected: 'tyrannosaurus', field3dDrawerOpen: false, field3dFocusMode: false, field3dScanLogged: {} })).toBe(false);
    for (const d of [{ field3dScanLogged: { skull: true } }, { field3dShowSkeleton: false }, { field3dWorkflowStarted: true }, { field3dChallengeDone: 2 }]) expect(E.dinoLivingEvidenceInUse(d)).toBe(true);
    const fresh = renderTab({ tab: 'field3d', field3dSelected: 'tyrannosaurus' }), work = renderTab({ tab: 'field3d', field3dSelected: 'tyrannosaurus', field3dScanLogged: { skull: true }, field3dScanSpecies: 'tyrannosaurus' });
    expect(fresh).toContain('data-dinolab-field-view="unified"');
    expect(fresh).toContain('data-dinolab-living="tyrannosaurus"');
    expect(fresh).toContain('data-dino-model-lens="life"');
    expect(fresh).not.toContain('data-dinolab-view="evidence"');
    expect(work).toContain('data-dinolab-field-view="unified"');
    expect(work).toContain('data-dinolab-living="tyrannosaurus"');
    expect(work).toContain('dinolab-3d-evidence-route');
  });
  it('renders sculpted outgroups with a clear not-a-dinosaur badge in both Field Station and Compare', () => {
    const html = renderTab({ tab: 'field3d', field3dSelected: 'pteranodon' });
    expect(html).toContain('is not a dinosaur');
    expect(html).toContain('data-dinolab-outgroup="pteranodon"');
    expect(html).toContain('data-dinolab-living="pteranodon"');
    const cmpOut = renderTab({ tab: 'compare', compareA: 'tyrannosaurus', compareB: 'pteranodon' });
    expect(cmpOut).toContain('data-dinolab-anatomy="tyrannosaurus-pteranodon"');
    expect(cmpOut).toContain('data-compare-outgroup="pteranodon"');
    expect(cmpOut).toContain('Not a dinosaur — comparison animal');
  });
  it('compares T. rex with a living chicken until two species are chosen', () => {
    expect(renderTab({ tab: 'compare' })).toContain('data-dinolab-anatomy="tyrannosaurus-chicken"');
    const html = renderTab({ tab: 'compare', compareA: 'tyrannosaurus', compareB: 'triceratops', anatomyPrefs: { region: 'hips' } });
    expect(html).toContain('data-dinolab-anatomy="tyrannosaurus-triceratops"');
    expect(html).toContain('The pubis points forward and down.'); expect(html).toContain('The pubis points backward, beside the ischium.');
    expect(html).toContain('Measured on these 3D models, not on fossils.');
  });
  it('registers every new English string for translation', () => {
    const reg = JSON.parse(readFileSync('i18n_src/en/stem/dinolab.json', 'utf8')).dinolab; let count = 0;
    for (const m of src.matchAll(/(?:\b__alloT|\bt)\('stem\.dinolab\.((?:living|anat|journal|play|map|not)_[a-z0-9_]+)',\s*('(?:[^'\\]|\\.)*')/g)) { count++; expect(reg[m[1]], m[1]).toBe(new Function('return ' + m[2])()); }
    expect(count).toBeGreaterThan(250);
  });
});

const say = (key, fallback) => fallback;
const alive = () => I.DINOS.filter(d => E.dinoLivingPlanFor(d));

describe('living animals: wings, breath and voice', () => {
  it('fans long feathers from their own roots and leaves body feathers alone', () => {
    const f = pack('archaeopteryx').p.feathers, n = f.pos.length / 3; let moving = 0;
    expect(f.fan.length).toBe(n * 3); expect(Array.from(f.fan).every(Number.isFinite)).toBe(true);
    for (let i = 0; i < n; i++) if (f.fan[i * 3 + 2]) moving++;
    expect(moving).toBeGreaterThan(200); expect(moving).toBeLessThan(n / 2);
  });
  it('opens the arm outward for feathered arms only', () => {
    const hand = (id, spread) => { const e = pack(id).entry, rig = E.dinoLivingRig(e.plan), m = E.dinoLivingMotionSetup(rig, e.plan, e.scale); const p = E.dinoLivingPose(rig, e.plan, m, { speed: 0, phase: 0, time: 1, spread }); return { p, at: E.dinoLivingForward(rig, p) }; };
    for (const id of ['velociraptor', 'archaeopteryx', 'chicken']) {
      const shut = hand(id, 0), open = hand(id, 1);
      expect(open.at.handR[2], id).toBeGreaterThan(shut.at.handR[2] * 1.5); expect(open.at.handL[2], id).toBeCloseTo(-open.at.handR[2], 1); expect(open.p.open).toBe(1);
    }
    const rex = hand('tyrannosaurus', 1); expect(rex.p.open).toBe(0); expect(rex.at.handR[2]).toBeCloseTo(hand('tyrannosaurus', 0).at.handR[2], 6);
  });
  it('booms with a closed mouth only in big animals without a hollow crest', () => {
    const boom = id => { const e = E.dinoLivingPlanFor(I.byId(id)); return E.dinoLivingBooms(e.plan, E.dinoLivingMeasure(e).hip); };
    expect(boom('tyrannosaurus')).toBe(true); expect(boom('triceratops')).toBe(true); expect(boom('parasaurolophus')).toBe(false); expect(boom('velociraptor')).toBe(false);
  });
  it('gives longer tubes and bigger bodies lower notes', () => {
    expect(E.dinoLivingPipe(3)).toBeCloseTo(57.17, 1); expect(E.dinoLivingPipe(1)).toBeGreaterThan(E.dinoLivingPipe(2));
    const plan = E.DINO_LIVING_PLANS.allosaur; expect(E.dinoLivingVoice({ clade: '' }, plan, .4, say).pitch).toBeGreaterThan(E.dinoLivingVoice({ clade: '' }, plan, 3, say).pitch);
  });
  it('puts a wishbone in theropods and not in the earliest or plant-eating dinosaurs', () => {
    const wish = id => { const s = pack(id).p.skeleton; return partBox(s, 16).count; };
    for (const id of ['tyrannosaurus', 'velociraptor', 'chicken']) expect(wish(id), id).toBeGreaterThan(50);
    for (const id of ['triceratops', 'brachiosaurus', 'eoraptor']) expect(wish(id), id).toBe(0);
  });
});

describe('living animals: trackways', () => {
  it('keeps toed feet close to one quarter of hip height, so the field rule works', () => {
    for (const key of ['tyrannosaur', 'allosaur', 'abelisaur', 'claw', 'plateosaur', 'hadrosaur', 'ostrich', 'raptor']) {
      const plan = E.DINO_LIVING_PLANS[key], L = plan.leg, mid = L.toes[Math.floor(L.toes.length / 2)][1], print = mid + L.toeR * 1.6 + L.claw * .8;
      const ratio = L.j[0][1] / print; expect(ratio, key).toBeGreaterThan(3.2); expect(ratio, key).toBeLessThan(5.2);
    }
  });
});

describe('living animals: bone matching', () => {
  it('asks answerable questions about bones every pair of animals has', () => {
    const words = E.dinoLivingBoneWords(say), bones = ['tyrannosaurus', 'triceratops', 'chicken'].map(id => pack(id).p.skeleton);
    E.DINO_LIVING_QUIZ.forEach(([part, choices]) => {
      expect(choices).toContain(part); expect(new Set(choices).size).toBe(4); expect(words[part][2], words[part][0]).toMatch(/\w/);
      choices.forEach(c => { expect(words[c][0]).toMatch(/\w/); expect(words[c][1]).toMatch(/\w/); bones.forEach(b => expect(partBox(b, c).count, words[c][0]).toBeGreaterThan(20)); });
    });
    const spots = E.DINO_LIVING_QUIZ.map(q => q[1].indexOf(q[0])); expect(new Set(spots).size).toBeGreaterThan(2);
  });
});

describe('living animals: the line to birds', () => {
  it('adds traits in branching order and names only animals in the line', () => {
    const traits = E.dinoLivingTraits(say), from = traits.map(t => t.from);
    expect([...from].sort((a, b) => a - b)).toEqual(from); expect(new Set(traits.map(t => t.id)).size).toBe(traits.length);
    E.DINO_LIVING_LINE.forEach(id => expect(E.dinoLivingPlanFor(id === 'chicken' ? E.DINO_LIVING_CHICKEN : I.byId(id)), id).toBeTruthy());
    traits.forEach(t => { expect(t.from).toBeGreaterThanOrEqual(0); expect(t.from).toBeLessThan(6); expect(t.text.length).toBeGreaterThan(40); });
    const by = Object.fromEntries(traits.map(t => [t.id, t.from])); expect(by.feathers).toBeLessThan(by.wings); expect(by.wrist).toBeLessThan(by.wings);
  });
  it('stands the row in line without overlap, and in two rows on a phone', () => {
    const cast = () => [1, 2, 3, 4, 5, 6].map(n => ({ x0: -n, x1: n * .8, len: n * 1.8, x: 0, z: 0, k: 1, m: { hip: 1 } }));
    const line = cast(); E.dinoLivingLine(line); for (let i = 1; i < 6; i++) expect(line[i].x + line[i].x0).toBeGreaterThan(line[i - 1].x + line[i - 1].x1);
    const rows = cast(); E.dinoLivingLine(rows, true); expect(new Set(rows.map(q => q.z)).size).toBe(2); expect(rows[0].z).toBeLessThan(rows[5].z);
    E.dinoLivingLine(rows); expect(new Set(rows.map(q => q.z)).size).toBe(1);
  });
});

describe('living animals: shared scenes', () => {
  it('casts different body plans from one list, with a hunter and a plant-eater when it can', () => {
    const by = {}; alive().forEach(d => { (by[d.formation] = by[d.formation] || []).push(d); });
    const lists = Object.values(by).filter(l => l.length > 2); expect(lists.length).toBeGreaterThan(5);
    lists.forEach(list => {
      const cast = E.dinoLivingPickCast(list, 5), keys = cast.map(d => E.dinoLivingPlanFor(d).key); expect(new Set(keys).size).toBe(keys.length); expect(cast.length).toBeLessThanOrEqual(5); cast.forEach(d => expect(list).toContain(d));
      if (list.some(d => d.diet === 'herbivore')) expect(cast.some(d => d.diet === 'herbivore')).toBe(true);
    });
  });
  it('keeps animals from standing inside each other', () => {
    const cast = [24, 12, 9, 6, 2].map((len, i) => ({ len, w: len * .08, x: 0, z: 0, yaw: 0, entry: { plan: {} }, dn: { diet: i % 2 ? 'herbivore' : 'carnivore' } })); E.dinoLivingScene(cast);
    cast.forEach(q => { expect(Number.isFinite(q.x)).toBe(true); expect(Number.isFinite(q.z)).toBe(true); });
    for (let i = 0; i < 5; i++) for (let j = 0; j < i; j++) expect(Math.hypot(cast[i].x - cast[j].x, cast[i].z - cast[j].z)).toBeGreaterThan(.8);
  });
  it('states a diet answer that agrees with the catalog', () => {
    alive().forEach(d => { const q = E.dinoLivingDiet(say, d, { teeth: true, beak: false }); expect(q.answer, d.id).toBe({ herbivore: 'plants', omnivore: 'both' }[d.diet] || 'animals'); expect(q.clue, d.id).toMatch(/\w/); });
  });
});

describe('living animals: evidence notes and places', () => {
  it('grades group evidence for every dinosaur', () => {
    const seen = new Set(); alive().forEach(d => { const g = E.dinoLivingGroup(d, say); expect(['strong', 'some', 'none'], d.id).toContain(g.level); expect(g.text.length, d.id).toBeGreaterThan(30); seen.add(g.level); }); expect(seen.size).toBe(3);
  });
  it('describes the plants of each period and never grass as a habitat plant', () => {
    for (const period of ['triassic', 'jurassic', 'cretaceous']) { const w = E.dinoLivingPlantWords(say, period); for (const kind of ['fern', 'cycad', 'conifer', 'horsetail']) expect(w[kind].every(t => t.length > 3), period + ' ' + kind).toBe(true); expect(w.grass).toBeUndefined(); }
  });
  it('remembers moonlight as a light choice', () => {
    expect(E.dinoLivingPrefs({ clock: 'night' }).clock).toBe('night'); expect(E.dinoLivingPrefs({ clock: 'noon' }).clock).toBeUndefined(); expect(E.DINO_LIVING_TIMES.night.night).toBe(true); expect(E.dinoLivingPrefs({ clock: 'rain' }).clock).toBe('rain'); expect(E.DINO_LIVING_TIMES.rain.rain).toBe(true);
  });
  it('mounts the new activities in their tabs', () => {
    expect(renderTab({ tab: 'birds' })).toContain('data-dinolab-lineage'); expect(renderTab({ tab: 'compare' })).toContain('data-bone-quiz');
    expect(renderTab({ tab: 'ecosystem', ecoOpen: 'Hell Creek' })).toContain('data-dinolab-ecoscene'); const station = renderTab({ tab: 'field3d', selected: 'velociraptor' }); expect(station).toContain('data-task="tracks"');
  });
});

describe('living animals: soft organs', () => {
  const say = (k, en) => en;
  it('keeps every organ inside the body, with air sacs only where the bones support them', () => {
    for (const id of ['tyrannosaurus', 'brachiosaurus', 'triceratops', 'stegosaurus', 'eoraptor', 'chicken']) {
      const { entry, p } = pack(id), O = p.organs, seen = new Set(O.part);
      for (const n of [1, 2, 4, 5, 6, 7]) expect(seen.has(n), id + ' organ ' + n).toBe(true);
      expect(!!(p.sacs && p.sacs.pos.length), id).toBe(E.dinoLivingAirSacs(entry.plan));
      for (let i = 0; i < O.pos.length; i += 3) for (let k = 0; k < 3; k++) { expect(O.pos[i + k]).toBeGreaterThan(p.min[k] - 1e-3); expect(O.pos[i + k]).toBeLessThan(p.max[k] + 1e-3); }
    }
    expect(E.dinoLivingAirSacs(pack('eoraptor').entry.plan)).toBe(false); expect(E.dinoLivingAirSacs(pack('triceratops').entry.plan)).toBe(false); expect(E.dinoLivingAirSacs(pack('brachiosaurus').entry.plan)).toBe(true);
  });
  it('sets the brain above the heart by the height blood must climb', () => {
    const climb = id => { const { entry, p } = pack(id); return (p.brain[1] - p.heart[1]) * entry.scale; };
    expect(climb('brachiosaurus')).toBeGreaterThan(5); expect(climb('triceratops')).toBeLessThan(2);
    expect(E.dinoLivingPipeLength(pack('brachiosaurus').entry)).toBeGreaterThan(climb('brachiosaurus'));
  });
  it('gives bigger animals slower hearts, near known mammals', () => {
    expect(E.dinoLivingPulse(70)).toBeGreaterThan(75); expect(E.dinoLivingPulse(70)).toBeLessThan(90);
    expect(E.dinoLivingPulse(5000)).toBeGreaterThan(25); expect(E.dinoLivingPulse(5000)).toBeLessThan(32);
    expect(Number.isFinite(E.dinoLivingPulse(undefined))).toBe(true);
  });
  it('words every organ with a kind of evidence for every body plan', () => {
    for (const plan of Object.values(E.DINO_LIVING_PLANS)) {
      const W = E.dinoLivingOrganWords(say, plan, 2);
      for (const [id] of E.DINO_LIVING_ORGANS) { expect(W[id], id).toHaveLength(4); expect(['bone', 'fossil', 'kin']).toContain(W[id][2]); W[id].forEach(t => expect(t).toBeTruthy()); }
      expect(E.dinoLivingInsideNote(say, { weightKg: 100 }, plan)).toHaveLength(3);
    }
  });
  it('remembers the organs layer', () => { expect(E.dinoLivingPrefs({ layer: 'organs' })).toEqual({ layer: 'organs' }); });
});

describe('living animals: growing up', () => {
  it('lines up four ages that grow in order for every dinosaur', () => {
    for (const dn of I.DINOS.filter(d => E.dinoLivingPlanFor(d))) {
      const a = E.dinoLivingAges(dn), G = E.dinoLivingGrowth(dn); expect(a.map(x => x.id)).toEqual(['hatchling', 'youngster', 'teenager', 'adult']);
      for (let i = 1; i < 4; i++) { expect(a[i].k, dn.id).toBeGreaterThan(a[i - 1].k); expect(a[i].age, dn.id).toBeGreaterThan(a[i - 1].age); }
      expect(a[3].k).toBe(1); expect(dn.lengthM * a[0].k, dn.id).toBeLessThan(2.2); expect(G.adult).toBeLessThanOrEqual(38); expect(G.fastest).toBeGreaterThan(0);
    }
  });
  it('uses the published age range for T. rex and a hatchling about a metre long', () => {
    const dn = I.byId('tyrannosaurus'), a = E.dinoLivingAges(dn); expect(a[3].age).toBeGreaterThanOrEqual(35); expect(a[3].age).toBeLessThanOrEqual(40);
    expect(a[0].k * dn.lengthM).toBeGreaterThan(0.7); expect(a[0].k * dn.lengthM).toBeLessThan(1.15);
  });
  it('draws rings in order, wide in the growth spurt and crowded at the edge', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const { count, at } = E.dinoLivingRings(seed); expect(at).toHaveLength(count); expect(count).toBeGreaterThanOrEqual(6); expect(count).toBeLessThanOrEqual(12);
      const gaps = at.map((r, i) => r - (i ? at[i - 1] : 0.3)); expect(Math.min(...gaps)).toBeGreaterThan(0.012); expect(at[0]).toBeGreaterThan(0.3); expect(at[count - 1]).toBeLessThan(0.97);
      expect(Math.max(...gaps)).toBeGreaterThan(gaps[count - 1] * 2);
    }
  });
});

describe('living animals: corrected bodies', () => {
  const plan = id => E.dinoLivingPlanFor(I.byId(id)).plan;
  it('gives thick skulls, thumb spikes and paired neck spines only to the animals that had them', () => {
    expect(plan('pachycephalosaurus')).toMatchObject({ head: 'bonehead', crest: 'dome' }); expect(plan('iguanodon').thumb).toBe(1); expect(plan('edmontosaurus').thumb).toBeFalsy();
    expect(plan('amargasaurus').neckSpines).toBe(1); expect(plan('diplodocus').neckSpines).toBeFalsy();
  });
  it('makes materials shine when wet and restores them when dry', () => {
    const m = { roughness: 0.8, envMapIntensity: 0.5, userData: {} }, root = { traverse: f => [{ material: m }, {}, { material: [{ userData: {} }] }].forEach(f) };
    E.dinoLivingWet(root, true); E.dinoLivingWet(root, true); expect(m.roughness).toBeCloseTo(0.464); expect(m.envMapIntensity).toBeCloseTo(0.75);
    E.dinoLivingWet(root, false); expect(m).toMatchObject({ roughness: 0.8, envMapIntensity: 0.5 });
  });
  it('gives well-known animals their signature features', () => {
    const arm = p => Math.hypot(p.arm.j[3][0] - p.arm.j[0][0], p.arm.j[3][1] - p.arm.j[0][1]), base = E.DINO_LIVING_PLANS;
    expect(plan('deinocheirus').sail.h).toBeGreaterThan(0.5); expect(arm(plan('deinocheirus'))).toBeGreaterThan(arm(plan('gallimimus')) * 1.4);
    expect(plan('mononykus').arm.fingers).toBe(1); expect(arm(plan('mononykus'))).toBeLessThan(arm(base.slender) * 0.5);
    expect(plan('pachyrhinosaurus').boss).toBe(1); expect(plan('pachyrhinosaurus').noseHorn).toBeFalsy(); expect(plan('styracosaurus').noseHorn).toBeGreaterThan(0.3);
    expect(plan('psittacosaurus')).toMatchObject({ head: 'psitt', quills: 1 }); expect([plan('stegosaurus').plates, plan('kentrosaurus').plates, plan('tuojiangosaurus').plates]).toEqual(['stegosaurus', 'spiked', 'mixed']);
    expect(plan('camarasaurus').pegs).toBeFalsy(); expect(plan('argentinosaurus').pegs).toBe(1); expect(base.ostrich.arm.fingers).toBe(3);
  });
  it('matches each horn, crest and wing to the fossils of that species', () => {
    const has = (id, want) => expect(plan(id), id).toMatchObject(want);
    has('nasutoceratops', { horns: 'chasmosaur', browHorn: 0.82, noseHorn: 0 }); has('diabloceratops', { horns: 'chasmosaur' }); has('medusaceratops', { horns: 'chasmosaur' }); has('zuniceratops', { horns: 'chasmosaur', head: 'horned' });
    expect(plan('protoceratops').horns).toBeFalsy(); expect(plan('einiosaurus').noseBend).toBeGreaterThan(0.5); expect(plan('centrosaurus').noseBend).toBeFalsy(); expect(plan('kosmoceratops').frill.hooks).toBe(5);
    expect([plan('monolophosaurus').mono > 0, plan('cryolophosaurus').fanCrest > 0, !!plan('allosaurus').mono]).toEqual([true, true, false]);
    has('yi', { webbed: 1, coat: 'fuzz' }); for (const id of ['yi', 'epidexipteryx', 'scansoriopteryx']) expect(plan(id).wing, id).toBeFalsy(); expect(plan('epidexipteryx').ribbons).toBeGreaterThan(0); expect(plan('archaeopteryx').webbed).toBeFalsy();
    has('stegouros', { tailBlade: 0.85, armor: 'spiny' }); expect(plan('baryonyx').arm.thumb).toBeGreaterThan(1.5); expect(plan('allosaurus').arm.thumb).toBeFalsy(); expect(E.DINO_LIVING_PLANS.spinosaur.arm.thumb).toBeFalsy();
    expect(plan('miragaia').neck).toBe(7); expect(plan('miragaia').headAt[0]).toBeGreaterThan(plan('stegosaurus').headAt[0] * 1.15);
  });
  it('gives Yi a sheet of skin that moves with the arm, the hand and the body', () => {
    const { p } = pack('yi'), web = p.ridge; expect(web).toBeTruthy();
    expect(web.pos.every(Number.isFinite)).toBe(true); expect(web.pos.length / 3).toBe(25 * 11 * 2); expect(pack('archaeopteryx').p.ridge).toBeFalsy();
    const used = new Set(); web.sw.forEach((w, i) => { if (w > 0.2) used.add(web.si[i]); }); expect(used.size).toBeGreaterThan(7); // both arms, forearms and hands, and the back
    for (let i = 0; i < web.sw.length; i += 4) expect(web.sw[i] + web.sw[i + 1] + web.sw[i + 2] + web.sw[i + 3]).toBeCloseTo(1, 3);
  });
  it('joins tall back spines to the backbone', () => {
    for (const id of ['spinosaurus', 'deinocheirus']) {
      const S = pack(id).p.skeleton, first = Array.from(S.part).indexOf(4), y = (from, n) => Array.from({ length: n }, (_, i) => S.pos[(first + from + i) * 3 + 1]);
      const body = Math.max(...y(0, 70)), foot = Math.min(...y(70, 8)), top = Math.max(...y(70, 40)); // one vertebra: 7 rings of 10, then its spine: 5 rings of 8
      expect(top - body, id).toBeGreaterThan(0.2); expect(foot, id).toBeLessThan(body);
    }
  });
  it('has buttons for the two new activities', () => {
    const page = renderTab({ tab: 'field3d', selected: 'velociraptor' }); expect(page).toContain('data-task="inside"'); expect(page).toContain('data-task="growth"');
    expect(renderTab({ tab: 'compare', anatomyPrefs: { layer: 'organs' } })).toContain('data-inside-compare="all"');
  });
});

describe('living animals: reading teeth', () => {
  const kind = id => E.dinoLivingTooth(I.byId(id), E.dinoLivingPlanFor(I.byId(id)).plan);
  it('matches each group to its own kind of tooth', () => {
    expect(['tyrannosaurus', 'allosaurus', 'spinosaurus', 'gallimimus', 'camarasaurus', 'diplodocus', 'argentinosaurus', 'edmontosaurus', 'iguanodon', 'triceratops', 'protoceratops', 'stegosaurus'].map(kind)).toEqual(['crush', 'blade', 'cone', 'beak', 'spoon', 'peg', 'peg', 'battery', 'ridge', 'shear', 'leaf', 'leaf']);
  });
  it('stays silent for unknown, mixed or odd teeth, and never contradicts the catalog diet', () => {
    for (const id of ['elaphrosaurus', 'heterodontosaurus', 'eoraptor', 'mononykus']) expect(kind(id), id).toBe(null);
    for (const dn of I.DINOS) {
      const e = E.dinoLivingPlanFor(dn), k = e && E.dinoLivingTooth(dn, e.plan); if (!k) continue;
      if (/crush|blade/.test(k)) expect(dn.diet, dn.id).toBe('carnivore'); if (k === 'cone') expect(dn.diet, dn.id).toBe('piscivore'); if (/leaf|spoon|peg|battery|ridge|shear/.test(k)) expect(dn.diet, dn.id).toMatch(/herbivore|omnivore/);
      expect(E.dinoLivingToothWords((x, en) => en, k, dn.id)).toHaveLength(6);
    }
  });
  it('gives Diplodocus blunt teeth at the front of the jaw only, as its text says', () => {
    const { entry } = pack('diplodocus'), dip = pack('diplodocus').p, teeth = E.dinoLivingHard(entry.plan, E.dinoLivingRig(entry.plan), {}, true), tip = entry.plan.headAt[0] + entry.plan.headLen, xs = [];
    for (let i = 0; i < teeth.bone.length; i++) if (teeth.bone[i] === 'head' || teeth.bone[i] === 'jaw') xs.push(teeth.pos[i * 3]);
    expect(dip).toBeTruthy(); expect(xs.length).toBeGreaterThan(100); expect(Math.min(...xs)).toBeGreaterThan(tip - entry.plan.headLen * 0.42);
  });
  it('offers the activity only when the teeth are known', () => {
    expect(renderTab({ tab: 'field3d', selected: 'allosaurus' })).toContain('data-task="teeth"'); expect(renderTab({ tab: 'field3d', selected: 'elaphrosaurus' })).not.toContain('data-task="teeth"');
    expect(renderTab({ tab: 'compare', compareA: 'allosaurus', compareB: 'triceratops', anatomyPrefs: { region: 'skull' } })).toMatch(/data-tooth="blade"[\s\S]*data-tooth="shear"/);
  });
});

describe('living animals: field notes', () => {
  it('keeps only real investigations from saved notes', () => {
    for (const raw of [null, 7, 'x', [], { __proto__: ['tracks'] }, { '<img>': ['tracks'] }, { velociraptor: 'tracks' }, { velociraptor: ['hack', {}, null] }]) expect(E.dinoLivingNotes(raw)).toEqual({});
    expect(E.dinoLivingNotes({ velociraptor: ['teeth', 'tracks', 'teeth', 'x'] })).toEqual({ velociraptor: ['tracks', 'teeth'] });
    expect(E.dinoLivingPrefs({ layer: 'organs', notes: { triceratops: ['voice'] } })).toEqual({ layer: 'organs', notes: { triceratops: ['voice'] } });
    expect(Object.keys(E.dinoLivingNotes(Object.fromEntries(Array.from({ length: 900 }, (_, i) => ['sp' + i, ['tracks']])))).length).toBe(400);
  });
  it('writes one main idea for every investigation of every dinosaur', () => {
    for (const dn of I.DINOS) { const e = E.dinoLivingPlanFor(dn); if (!e) continue; for (const k of E.DINO_LIVING_TASKS) if (k !== 'teeth' || E.dinoLivingTooth(dn, e.plan)) expect(E.dinoLivingNoteText((x, en) => en, k, dn, e.plan, 1).length, dn.id + ' ' + k).toBeGreaterThan(20); }
  });
});

describe('living animals: rest and defense', () => {
  const kinds = {}; I.DINOS.forEach(d => { const e = E.dinoLivingPlanFor(d); if (e && !kinds[e.key]) kinds[e.key] = { d, e }; });
  function motion(d, e) { const rig = E.dinoLivingRig(e.plan); E.dinoLivingShape(e.plan, rig); const m = E.dinoLivingMotionSetup(rig, e.plan, e.scale); m.move = E.dinoLivingDefence(d, e); return { rig, m }; }
  it.each(Object.keys(kinds))('%s lies down and strikes without sinking or breaking', key => {
    const { d, e } = kinds[key], { rig, m } = motion(d, e), up = E.dinoLivingForward(rig, E.dinoLivingPose(rig, e.plan, m, { speed: 0, phase: 0.1, time: 2 }));
    for (const act of ['rest', 'hit']) for (let i = 0; i <= 12; i++) {
      const pose = E.dinoLivingPose(rig, e.plan, m, { speed: 0, phase: 0.1, time: 2, [act]: i / 12 }), at = E.dinoLivingForward(rig, pose);
      Object.keys(pose.q).forEach(k => expect(pose.q[k].every(Number.isFinite), act + ' ' + k).toBe(true));
      m.limbs.filter(l => !l.fore || m.quad).forEach(l => expect(at[l.bones[3]][1] / m.h, act + ' foot').toBeGreaterThan(-0.05));
      expect(at.head[1], act + ' head').toBeGreaterThan(0);
      if (act === 'rest' && i === 12) { if (m.rest.doze) expect(at.pelvis[1]).toBeGreaterThan(up.pelvis[1] * 0.85); else expect(at.pelvis[1]).toBeLessThan(up.pelvis[1] * 0.75); }
    }
  });
  it('begins and ends every strike from a standing pose', () => {
    expect(E.dinoLivingHit(0)).toBeNull();
    for (const p of [0.001, 0.999]) { const c = E.dinoLivingHit(p); expect(Math.abs(c.back)).toBeLessThan(0.01); expect(Math.abs(c.fwd)).toBeLessThan(0.01); expect(Math.abs(c.hold)).toBeLessThan(0.01); }
    expect(E.dinoLivingHit(0.52).fwd).toBeGreaterThan(0.8); expect(E.DINO_LIVING_HIT).toBeGreaterThan(1);
  });
  it('gives each animal the defense its fossils support', () => {
    const move = id => E.dinoLivingDefence(I.byId(id), E.dinoLivingPlanFor(I.byId(id)));
    expect({ stegosaurus: move('stegosaurus'), ankylosaurus: move('ankylosaurus'), triceratops: move('triceratops'), diplodocus: move('diplodocus'), velociraptor: move('velociraptor'), tyrannosaurus: move('tyrannosaurus'), iguanodon: move('iguanodon'), edmontosaurus: move('edmontosaurus'), pachycephalosaurus: move('pachycephalosaurus') }).toEqual({ stegosaurus: 'spikes', ankylosaurus: 'club', triceratops: 'horns', diplodocus: 'whip', velociraptor: 'claw', tyrannosaurus: 'bite', iguanodon: 'thumb', edmontosaurus: 'flee', pachycephalosaurus: 'dome' });
  });
  it('leaves the foot chart empty only for an animal whose weight is off its feet', () => {
    const green = (plan, info) => { let n = 0; const R = { createElement: (tag, props, ...kids) => { if (tag === 'rect' && props.fill === '#16a34a') n++; return { tag, props, kids }; } }; E.dinoLivingFootfall(R, plan, info, (k, t) => t); return n; };
    const four = E.dinoLivingPlanFor(I.byId('triceratops')).plan, two = E.dinoLivingPlanFor(I.byId('tyrannosaurus')).plan, giant = E.dinoLivingPlanFor(I.byId('brachiosaurus')).plan;
    expect(green(four, { speed: 0, gait: 'rest' })).toBe(0); expect(green(two, { speed: 0, gait: 'rest' })).toBe(0);
    expect(green(four, { speed: 0, gait: 'stand' })).toBe(4); expect(green(two, { speed: 0, gait: 'stand' })).toBe(2);
    expect(giant.column).toBeTruthy(); expect(green(giant, { speed: 0, gait: 'rest' })).toBe(4);
  });
  it('explains the defense and the resting pose of every dinosaur', () => {
    for (const d of I.DINOS) { const e = E.dinoLivingPlanFor(d); if (!e) continue; const w = E.dinoLivingDefenceWords(say, d, e); expect(['tail', 'head', 'bite', 'claws', 'stay'], d.id).toContain(w.part); expect(w.why.length, d.id).toBeGreaterThan(60); expect(w.why, d.id).not.toMatch(/\{\w+\}|undefined|NaN/); expect(JSON.stringify(E.dinoLivingRestWords(say, d, e)), d.id).not.toMatch(/\{\w+\}|undefined|NaN/); }
  });
  it('lets one small animal lie down in a shared scene, never the walker', () => {
    const cast = [24, 12, 9, 6, 2].map((len, i) => ({ len, w: len * .08, x: 0, z: 0, yaw: 0, act: 'look', plan: {}, entry: { plan: {} }, dn: { diet: i % 2 ? 'herbivore' : 'carnivore' } })); E.dinoLivingScene(cast);
    expect(cast.filter(q => q.act === 'rest').length).toBe(1); expect(cast.filter(q => q.act === 'lane').length).toBe(1); expect(cast[0].act).not.toBe('rest');
  });
  it('offers rest and the defense question at the field station', () => {
    const page = renderTab({ tab: 'field3d', selected: 'stegosaurus' }); expect(page).toContain('data-task="defence"'); expect(page).toContain('>Rest<'); expect(E.DINO_LIVING_TASKS).toContain('defence'); expect(E.DINO_LIVING_TASKS.length).toBe(8);
  });
});

describe('living animals: lining up the legs', () => {
  it('measures every limb from its joints, and a person like a person', () => {
    const you = E.dinoLivingLimbParts(E.DINO_LIVING_YOU.leg); expect(you[0]).toBeGreaterThan(0.38); expect(you[0]).toBeLessThan(0.5); expect((you[1] + you[2]) / you[0]).toBeLessThan(1.5);
    for (const d of I.DINOS) { const e = E.dinoLivingPlanFor(d); if (!e) continue; for (const w of ['leg', 'arm']) { const p = E.dinoLivingLimbParts(E.dinoLivingLimb(e, w)); expect(p.every(v => Number.isFinite(v) && v > 0), d.id + ' ' + w).toBe(true); } }
  });
  it('shows fast legs as longer below the knee than heavy ones', () => {
    const r = id => { const p = E.dinoLivingLimbParts(E.dinoLivingLimb(E.dinoLivingPlanFor(I.byId(id)), 'leg')); return (p[1] + p[2]) / p[0]; };
    expect(r('gallimimus')).toBeGreaterThan(r('tyrannosaurus')); expect(r('tyrannosaurus')).toBeGreaterThan(r('brachiosaurus'));
  });
  it('mounts beside the bone challenge', () => { expect(renderTab({ tab: 'compare' })).toContain('data-levers'); });
});

describe('living animals: closed skin', () => {
  // A skipped block once left see-through pinholes in the bill of Edmontosaurus.
  it.each(['edmontosaurus', 'tyrannosaurus'])('%s has no pinholes in its head', id => {
    const e = E.dinoLivingPlanFor(I.byId(id)), P = e.plan, rig = E.dinoLivingRig(P), F = E.dinoLivingShape(P, rig), hl = P.headLen, lo = [1e9, 1e9], hi = [-1e9, -1e9, 0];
    F.groups.filter(g => ['head', 'jaw'].includes(g.name)).forEach(g => g.prims.forEach(p => { const q = [p.cx, p.cy, p.cz]; for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], q[k] - p.rad); hi[k] = Math.max(hi[k], q[k] + p.rad); } hi[2] = Math.max(hi[2], q[2] + p.rad); }));
    const h = hl / 68, box = [lo[0], lo[1], 0, hi[0], hi[1], hi[2]], M = E.dinoLivingMesh(F, box, h), edge = new Map();
    for (let i = 0; i < M.idx.length; i += 3) for (let k = 0; k < 3; k++) { const a = M.idx[i + k], b = M.idx[i + (k + 1) % 3], key = Math.min(a, b) * 1e6 + Math.max(a, b); edge.set(key, (edge.get(key) || 0) + 1); }
    const inside = v => { for (let k = 0; k < 3; k++) { const x = M.pos[v * 3 + k]; if (x < box[k] + h * 2 || x > box[k + 3] - h * 2) return false; } return true; };
    const open = [...edge].filter(([key, n]) => n === 1 && inside(Math.floor(key / 1e6)) && inside(key % 1e6)).length;
    expect(M.idx.length).toBeGreaterThan(3000); expect(open).toBe(0);
  });
});

describe('living valley: a world that runs by rules', { timeout: 90000 }, () => {
  const casts = {}, cast = place => casts[place] || (casts[place] = E.dinoLivingValleyCast(I.byId, place));
  const places = E.DINO_VALLEY_PLACES.map(p => p.id);
  const world = (place, o = {}) => E.dinoLivingValley({ cast: cast(place), seed: 11, ...o });
  const print = S => JSON.stringify([S.animals.map(a => [a.n, a.s, a.x, a.z, a.fuel, a.water, a.state]), S.history, S.tally]);

  it('uses real animals from the named formations, with one hunter each', () => {
    for (const P of E.DINO_VALLEY_PLACES) {
      const C = cast(P.id); expect(C.kinds.filter(k => k.hunter).length, P.id).toBe(1);
      for (const k of C.kinds) { expect(k.dn.formation || '', k.id).toContain(P.formation.split(' ')[0]); expect(k.run, k.id).toBeGreaterThan(k.walk); expect(k.hatch).toBeGreaterThan(0.1); expect(k.hatch).toBeLessThan(0.6); }
    }
  });
  it('tells the same story twice from the same seed, and another story from another seed', () => {
    const a = print(world('hell').run(0.6)), b = print(world('hell').run(0.6)), c = print(world('hell', { seed: 12 }).run(0.6));
    expect(a).toBe(b); expect(a).not.toBe(c);
  });
  it.each(places)('%s: keeps every animal inside the valley with sensible numbers', place => {
    const S = world(place), A = S.arena, states = Object.keys(E.dinoLivingValleyStates((k, f) => f)), bad = [];
    for (let i = 0; i < 900; i++) {
      S.step(); if (i % 5) continue;
      for (const a of S.animals) {
        if (![a.x, a.z, a.yaw, a.v, a.fuel, a.water, a.k, a.lie].every(Number.isFinite)) bad.push(['number', i, a.n]);
        if (Math.abs(a.x) > A.x + 2 || a.z <= A.bank || a.z > A.z1 + 2) bad.push(['outside', i, a.n, a.x, a.z]);
        if (a.fuel <= 0 || a.fuel > 1 || a.water <= 0 || a.water > 1) bad.push(['needs', i, a.n, a.fuel, a.water]);
        if (!states.includes(S.mood(a)) || a.v > S.kinds[a.s].run * 1.1) bad.push(['state or speed', i, a.n, a.state, a.v]);
      }
      if (S.cells.some(c => !(c >= 0 && c <= 1))) bad.push(['plants', i]);
      if (S.animals.length > E.DINO_VALLEY.most) bad.push(['too many', i, S.animals.length]);
    }
    expect(bad).toEqual([]);
  });
  it('keeps bodies from standing inside each other', () => {
    const S = world('hell'); let close = 0, seen = 0;
    for (let i = 0; i < 1600; i++) { S.step(); if (i % 10) continue; S.animals.forEach((a, n) => S.animals.slice(n + 1).forEach(b => { seen++; if (Math.hypot(a.x - b.x, a.z - b.z) < (a.len + b.len) * 0.06) close++; })); }
    expect(close / seen).toBeLessThan(0.002);
  });
  it('accounts for every animal that was ever in the valley', () => {
    const S = world('hell').run(2), T = S.tally, begin = cast('hell').place.start.reduce((a, b) => a + b, 0);
    expect(S.made).toBe(begin + T.born + T.arrived); expect(S.animals.length).toBe(S.made - T.caught - T.starved - T.thirst - T.old);
    expect(new Set(S.animals.map(a => a.n)).size).toBe(S.animals.length);
  });
  it('shares the first year exactly between the two valleys of a fair test', () => {
    for (const T of E.DINO_VALLEY_TESTS) {
      const a = world('hell').run(1), b = world('hell', { plan: [{ from: 1, to: T.to, rule: T.rule }] }).run(1);
      expect(print(a), T.id).toBe(print(b)); a.run(0.4); b.run(0.4); expect(print(a), T.id).not.toBe(print(b));
    }
  });
  it('removes hunters when they are told to leave, and never brings them back', () => {
    const S = world('hell'); S.base.hunters = false; S.run(1.5);
    expect(S.count(S.hunter)).toBe(0); expect(S.log.filter(l => l.k === 'arrive' && l.s === S.hunter)).toEqual([]); expect(S.tally.caught).toBe(0);
  });
  it('dries the river and thins the plants in a drought', () => {
    const wet = world('hell').run(1), dry = world('hell', { rule: { rain: 0.2 } }).run(1);
    expect(dry.river).toBeLessThan(wet.river * 0.6); expect(dry.plants()).toBeLessThan(wet.plants());
  });
  it('grows no plants without light', () => {
    const S = world('hell', { start: [0, 0, 0], rule: { sun: 0.03, newcomers: false } }), a = S.plants(); S.run(1); expect(S.plants()).toBeLessThan(a);
    const N = world('hell', { start: [0, 0, 0], rule: { newcomers: false } }), b = N.plants(); N.run(1); expect(N.plants()).toBeGreaterThan(b);
  });
  it('runs trials in slices and reports the same result however they are sliced', () => {
    const once = E.dinoLivingValleyTrials(cast('gobi'), 'drought', 2), many = E.dinoLivingValleyTrials(cast('gobi'), 'drought', 2); let n = 0;
    expect(once.work(1e9)).toBe(true); while (!many.work(4)) { n++; expect(many.done).toBeLessThanOrEqual(1); }
    expect(n).toBeGreaterThan(1); expect(many.runs.map(r => [r.a.score, r.b.score])).toEqual(once.runs.map(r => [r.a.score, r.b.score]));
    const v = once.verdict(); expect(v.count.more + v.count.same + v.count.less).toBe(2); expect(once.average('a', r => r.plants).length).toBe(once.runs[0].a.history.length);
  });
  it('shows drought and darkness hurting the animals in most trials', () => {
    for (const id of ['drought', 'dark']) { const T = E.dinoLivingValleyTrials(cast('hell'), id, 2); T.work(1e9); expect(T.verdict().count.less, id).toBe(2); }
  }, 180000);
  it('covers the valley floor with plants that belong to map cells', () => {
    const S = world('hell'), flora = { under: ['fern', 'horsetail', 'cycad', 'fern'] };
    for (const low of [true, false]) { const g = E.dinoLivingValleyPlants(S, flora, low); expect(g.map(q => q.kind)).not.toContain('horsetail'); expect(g.reduce((a, q) => a + q.at.length, 0)).toBe(S.cells.length * (low ? 3 : 6)); g.forEach(q => { expect(q.at.length).toBe(q.cell.length); q.at.forEach(p => { expect(Math.abs(p[0])).toBeLessThanOrEqual(S.arena.x); expect(p[1]).toBeGreaterThanOrEqual(S.arena.z0); }); }); }
  });
  it('checks saved work before using it', () => {
    for (const bad of [null, 7, 'x', [], { place: 'mars', lab: 5 }, { place: {}, lab: { hunters: 'more', drought: { said: 'up', best: 'less' } } }]) expect(E.dinoLivingValleyPrefs(bad)).toEqual({ place: 'hell', lab: {} });
    expect(E.dinoLivingValleyPrefs({ place: 'gobi', lab: { 'hell.drought': { said: 'more', best: 'less', n: 7, x: 1 }, 'gobi.dark': { said: 'more', best: 'less', n: 99 }, zzz: { said: 'more', best: 'less', n: 1 } } })).toEqual({ place: 'gobi', lab: { 'hell.drought': { said: 'more', best: 'less', n: 7 } } });
  });
  it('keeps a short life story for each animal, also after it dies', () => {
    const S = world('hell'), seen = new Set(), bad = []; let bodies = 0;
    for (let i = 0; i < 1600; i++) { S.step(); if (i % 8) continue; S.bodies.forEach(b => { bodies++; if (b.tale[b.tale.length - 1][1] !== b.why) bad.push(['end', b.n, b.why]); }); S.animals.forEach(a => { if (a.tale.length > 9 || a.tale.some((q, j) => j && q[0] < a.tale[j - 1][0])) bad.push(['order', a.n]); a.tale.forEach(q => seen.add(q[1])); }); }
    expect(bad).toEqual([]); expect(bodies).toBeGreaterThan(0); expect(seen.has('hatch')).toBe(true); expect(seen.has('nest')).toBe(true);
  });
  it('draws the whole page before the 3D view is ready, also from damaged saved work', () => {
    for (const saved of [undefined, null, 'x', 7, [], { place: 'nowhere', lab: [] }, { place: 'gobi', lab: { 'gobi.hunters': { said: 'less', best: 'same', n: 5 } } }]) {
      const html = renderTab({ tab: 'valley', valley: saved });
      expect(html).toContain('data-dinolab-valley'); expect(html).toContain('Run a fair test'); expect(html).toContain('What this model gets right'); expect(html).not.toMatch(/undefined|NaN|\[object/);
      expect(html.includes('5 of 8 trials')).toBe(saved?.place === 'gobi');
    }
  });
  it('has words for every state, event and question', () => {
    const t = (k, f) => f, states = E.dinoLivingValleyStates(t);
    Object.keys(states).forEach(state => { expect(states[state].length).toBeGreaterThan(3); expect(E.dinoLivingValleyWhy(t, { state }).length, state).toBeGreaterThan(10); });
    for (const k of ['caught', 'starved', 'thirst', 'old', 'escape', 'stood', 'gaveup', 'nest', 'born', 'arrive', 'left']) for (const young of [true, false]) { const line = E.dinoLivingValleyLine(t, { k, s: 0, young, count: 2 }, ['Edmontosaurus']); expect(line, k).toContain('Edmontosaurus'); expect(line).not.toMatch(/\{|undefined|\b[Aa] [AEIOU]/); }
    E.DINO_VALLEY_TESTS.forEach(T => { const W = E.dinoLivingValleyWords(t, T.id); for (const k of ['title', 'ask', 'metric', 'why', 'evidence']) expect(W[k].length, T.id + k).toBeGreaterThan(5); });
  });
});

describe('living Field Station Phase 3 deep enhancements', () => {
  const req = createRequire(import.meta.url);
  const THREE = req(resolve(process.cwd(), 'vendor/three-r128/three.min.js'));

  function assembleFor(id) {
    const dn = I.byId(id);
    const entry = E.dinoLivingPlanFor(dn);
    const S = E.dinoLivingSculpt(entry, low);
    const A = E.dinoLivingAssemble(THREE, S, { low: true });
    A.root.updateMatrixWorld(true);
    return { dn, entry, S, A };
  }

  it('supports smooth skin-to-skeleton cutaway (uSlice) across 0%, 50%, and 100%', () => {
    const { A, S } = assembleFor('tyrannosaurus');
    const pk = S.packed;
    A.setVisual({ showBody: true, showSkeleton: false, bodyOpacity: 100, cutaway: 0 });
    expect(A.layer).toBe('skin');
    expect(A.uniforms.uSlice.value).toBeGreaterThan(1e6);
    expect(A.parts.bone[0].visible).toBe(false);

    A.setVisual({ showBody: true, showSkeleton: true, bodyOpacity: 100, cutaway: 50 });
    expect(A.layer).toBe('cutaway');
    expect(A.uniforms.uSlice.value).toBeCloseTo((pk.min[0] + pk.max[0]) / 2, 2);
    expect(A.parts.skin[0].visible).toBe(true);
    expect(A.parts.skin[0].material.side).toBe(THREE.DoubleSide);
    expect(A.parts.bone[0].visible).toBe(true);
    expect(A.ghost.visible).toBe(false);

    A.setVisual({ showBody: true, showSkeleton: true, bodyOpacity: 100, cutaway: 100 });
    expect(A.layer).toBe('skeleton');
    expect(A.parts.skin[0].visible).toBe(false);
    expect(A.parts.bone[0].visible).toBe(true);
    A.dispose();
  });

  it('builds pickable 3D scan beacons, sculpted fossil tray pieces, and graduated metric rulers', () => {
    const { dn, A } = assembleFor('tyrannosaurus');
    const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 1000);
    cam.position.set(0, 4, 20); cam.lookAt(0, 2, 0); cam.updateMatrixWorld(true);
    const rig = E.dinoLivingEvidenceRig(THREE, A, dn);
    expect(rig.rulerAnchors.lengthM).toBe(dn.lengthM);
    expect(rig.rulerAnchors.heightM).toBe(dn.heightM);
    rig.update(cam, 0.5, { show: true, target: 'skull', logged: {} }, { unlocked: false, placed: {}, placedCount: 0 }, true);
    expect(rig.pickTargets().map(t => t.userData.dinoPickId)).toEqual(['skull', 'shoulder', 'hip']);
    rig.update(cam, 0.5, { show: true, target: 'skull', logged: { skull: true, shoulder: true, hip: true } }, { unlocked: true, placed: { skull: true }, placedCount: 1, focus: 'spine' }, true);
    const ids = rig.pickTargets().map(t => t.userData.dinoPickKind + ':' + t.userData.dinoPickId);
    expect(ids).toContain('beacon:skull');
    expect(ids).toContain('tray:spine');
    expect(ids).not.toContain('tray:skull');
    rig.setHover('tray', 'spine');
    rig.update(cam, 1.0, { show: true, target: 'skull', logged: {} }, { unlocked: true, placed: { skull: true }, placedCount: 1, focus: 'spine' }, true);
    rig.dispose(); A.dispose();
  });

  it('projects live shape-study scientific overlays from real rigged Living 3D bones', () => {
    const { dn: rex, A: rexA } = assembleFor('tyrannosaurus');
    const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 1000);
    cam.position.set(0, 2.5, 28); cam.lookAt(0, 2, 0); cam.updateMatrixWorld(true);
    const ovRex = E.dinoLivingShapeOverlayData(THREE, rexA, cam, 800, 450, { species: rex, family: { id: 'theropods', fullBody: true } }, { limbTrace: true, perspective: true, hand: true, handRay: 2 });
    expect(ovRex.limb.chains.length).toBe(2);
    expect(ovRex.perspective.length).toBe(2);
    expect(ovRex.hand.present).toBe(true);
    expect(ovRex.hand.polygons.length).toBe(1);
    const ovMissingRay = E.dinoLivingShapeOverlayData(THREE, rexA, cam, 800, 450, { species: rex, family: { id: 'theropods', fullBody: true } }, { hand: true, handRay: 4 });
    expect(ovMissingRay.present).toBeUndefined();
    expect(ovMissingRay.hand.present).toBe(false);
    expect(ovMissingRay.hand.polygons.length).toBe(0);
    rexA.dispose();

    const { dn: rap, A: rapA } = assembleFor('velociraptor');
    const camR = new THREE.PerspectiveCamera(30, 16 / 9, 0.05, 500);
    camR.position.set(0, 0.6, 5); camR.lookAt(0, 0.5, 0); camR.updateMatrixWorld(true);
    const ovRap = E.dinoLivingShapeOverlayData(THREE, rapA, camR, 800, 450, { species: rap, family: { id: 'dromaeosaur-skulls' } }, { pelvic: true, skull: true, pedal: true });
    expect(ovRap.pelvic.map(p => p.label).sort()).toEqual(['Ilium', 'Ischium', 'Pubis']);
    expect(ovRap.skull.map(s => s.label).sort()).toEqual(['Antorbital rim', 'Dentary']);
    expect(ovRap.pedal.map(t => t.roman).sort()).toEqual(['I', 'II', 'III', 'IV']);
    rapA.dispose();
  });

  it('adapts a stalled animated scene early without reacting to still views or an isolated delay', () => {
    let ratio = 1.5;
    const renderer = { getPixelRatio: () => ratio, setPixelRatio: r => { ratio = r; }, shadowMap: { enabled: true } };
    const st = { plain: false };
    const budget = E.dinoLivingFrameBudget(renderer, {});
    for (let i = 0; i < 55; i++) budget(st, false, 440);
    for (let i = 0; i < 55; i++) budget(st, true, i === 3 ? 900 : 16);
    expect(ratio).toBe(1.5);
    expect(st.plain).toBe(false);
    for (let i = 0; i < 4; i++) budget(st, true, 330);
    expect(st.plain).toBe(true);
    expect(ratio).toBeLessThan(1);
    expect(renderer.shadowMap.enabled).toBe(true);
    for (let i = 0; i < 4; i++) budget(st, true, 200);
    expect(renderer.shadowMap.enabled).toBe(false);
    expect(ratio).toBeGreaterThanOrEqual(.7);
  });

  it('keeps four swimming paddles and their digit rays up off the seafloor', () => {
    const { p, entry } = pack('mosasaurus');
    for (const [limb, part] of [[entry.plan.arm, 9], [entry.plan.leg, 14]]) {
      const blade = E.dinoLivingPaddle(limb);
      expect(blade.digits).toHaveLength(5);
      expect(blade.width).toBeGreaterThan(2 * limb.r[2]);
      const box = partBox(p.skeleton, part);
      expect(box.count).toBeGreaterThan(0);
      expect(box.lo[1]).toBeGreaterThan(.25);
      expect(box.hi[2]).toBeGreaterThan(limb.j[3][2] + .25);
      expect(box.lo[2]).toBeCloseTo(-box.hi[2], 2);
    }
    for (const part of [p.skin, p.hard, p.skeleton]) expect(part.pos.every(Number.isFinite)).toBe(true);
    let z = 0;
    for (let i = 2; i < p.skin.pos.length; i += 3) z = Math.max(z, p.skin.pos[i]);
    expect(z).toBeGreaterThan(partBox(p.skeleton, 9).hi[2] - .03);
  });

  it('animates Mosasaurus with sinuous aquatic swimming undulation and no terrestrial footprints', () => {
    const entry = E.dinoLivingPlanFor(I.byId('mosasaurus'));
    const rig = E.dinoLivingRig(entry.plan);
    const mot = E.dinoLivingMotionSetup(rig, entry.plan, entry.scale);
    const slowPose = E.dinoLivingPose(rig, entry.plan, mot, { speed: 0, time: 0.7, phase: 0 });
    const fastPose = E.dinoLivingPose(rig, entry.plan, mot, { speed: mot.max, time: 0.7, phase: 0.4 });
    expect(slowPose.feet).toEqual([]);
    expect(fastPose.feet).toEqual([]);
    expect(Math.abs(fastPose.q.tail10[1])).toBeGreaterThan(0);
    expect(Number.isFinite(fastPose.shift[1])).toBe(true);
  });

  it('renders Cutaway controls and 3D ruler badge overlay in the unified Field Station', () => {
    const html = renderTab({ tab: 'field3d', field3dSelected: 'tyrannosaurus' });
    expect(html).toContain('data-living-layer="cutaway"');
    expect(html).toContain('data-living-layer="half"');
    expect(html).toContain('Peel skin');
    expect(html).toContain('dinolab-ruler-badge-overlay');
    expect(html).toContain('dinolab-3d-hover-hint');
    expect(html).not.toMatch(/undefined|NaN|\[object/);
  });

  it('supports Half-body sagittal split (uSliceAxis=1) and simultaneous beating organs inside cutaway', () => {
    const { A } = assembleFor('tyrannosaurus');
    A.setVisual({ showBody: true, showSkeleton: true, bodyOpacity: 100, cutaway: 50, cutawayAxis: 'side', cutawayOrgans: true });
    expect(A.layer).toBe('cutaway');
    expect(A.uniforms.uSliceAxis.value).toBe(1);
    expect(Math.abs(A.uniforms.uSlice.value)).toBeLessThan(0.05);
    expect(A.parts.skin[0].visible).toBe(true);
    expect(A.parts.bone[0].visible).toBe(true);
    expect(A.parts.bone[0].material.transparent).toBe(true);
    const organMeshes = A.root.children.filter(c => /living-organs|living-airsacs/.test(c.name));
    expect(organMeshes.length).toBeGreaterThan(0);
    expect(organMeshes.every(m => m.visible)).toBe(true);
    A.dispose();
  });

  it('launches parabolic 3D fossil fly-in arcs and arrival confirmation ring bursts when placing pieces', () => {
    const { dn, A } = assembleFor('tyrannosaurus');
    const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 1000);
    cam.position.set(0, 4, 20); cam.lookAt(0, 2, 0); cam.updateMatrixWorld(true);
    const rig = E.dinoLivingEvidenceRig(THREE, A, dn);
    const ev = { show: true, target: 'skull', logged: { skull: true, shoulder: true, hip: true } };
    rig.update(cam, 1.0, ev, { unlocked: true, placed: {}, placedCount: 0, focus: 'ribs' }, true, false);
    expect(rig.isAnimating()).toBe(false);
    // Place ribs fossil → launches fly-in arc
    rig.update(cam, 1.1, ev, { unlocked: true, placed: { ribs: true }, placedCount: 1, focus: 'spine' }, true, false);
    expect(rig.activeFlights()).toEqual(['ribs']);
    expect(rig.isAnimating()).toBe(true);
    // Mid-flight → still flying
    rig.update(cam, 1.4, ev, { unlocked: true, placed: { ribs: true }, placedCount: 1, focus: 'spine' }, true, false);
    expect(rig.activeFlights()).toEqual(['ribs']);
    // Arrival → finishes flight and triggers expanding confirmation burst ring
    rig.update(cam, 1.8, ev, { unlocked: true, placed: { ribs: true }, placedCount: 1, focus: 'spine' }, true, false);
    expect(rig.activeFlights()).toEqual([]);
    expect(rig.activeBursts()).toBe(1);
    expect(rig.isAnimating()).toBe(true);
    // After burst fades → idle again
    rig.update(cam, 2.5, ev, { unlocked: true, placed: { ribs: true }, placedCount: 1, focus: 'spine' }, true, false);
    expect(rig.activeBursts()).toBe(0);
    expect(rig.isAnimating()).toBe(false);
    rig.dispose(); A.dispose();
  });

  it('wires underwater Cretaceous Seaway seabed, surface caustics, kelp, and bubbles for aquatic outgroups', () => {
    const habIdx = src.indexOf('function dinoLivingHabitat');
    const habEnd = src.indexOf('function dinoLivingSmallLife', habIdx);
    const habSlice = src.slice(habIdx, habEnd);
    expect(habSlice).toContain('living-seabed');
    expect(habSlice).toContain('living-sea-surface');
    expect(habSlice).toContain('living-kelp');
    expect(habSlice).toContain('living-bubbles');
    expect(src).toContain('aquatic: !!animal.sculpt.plan.aquatic');
  });

  it('computes Fossil Coverage Maps and drives uAsm blueprint shading without overriding active assembly', () => {
    const strong = E.dinoLivingCoverageMap(I.byId('tyrannosaurus'), { coverage: 'strong' });
    expect(strong.knownCount).toBe(7);
    expect(strong.inferred).toEqual([]);

    const partial = E.dinoLivingCoverageMap(
      { howKnow: 'Known from a partial skull, tall dorsal vertebrae, and tail bones.', uncertain: 'Hands and pelvis are incomplete.' },
      { coverage: 'partial' }
    );
    expect(partial.known).toContain('skull');
    expect(partial.known).toContain('spine');
    expect(partial.known).toContain('tail');
    expect(partial.inferred.length).toBeGreaterThan(0);

    const sparse = E.dinoLivingCoverageMap(
      { howKnow: 'Named from isolated jaw teeth and a single femur.', uncertain: 'No skull roof or tail is known.' },
      { coverage: 'limited' }
    );
    expect(sparse.inferred.length).toBeGreaterThanOrEqual(4);
    expect(sparse.parts[5]).toBe(-1); // tail inferred

    const { A } = assembleFor('tyrannosaurus');
    A.setAssembly({ active: false, coverageMap: sparse });
    expect(A.uniforms.uAsm.value[5]).toBe(-1); // tail blueprint
    expect(A.uniforms.uAsm.value[11]).toBe(1); // femur documented
    // Active assembly takes precedence over coverageMap
    A.setAssembly({ active: true, placed: { tail: true }, focus: 'tail', coverageMap: sparse });
    expect(A.uniforms.uAsm.value[5]).toBe(2);
    A.dispose();
  });

  it('supports Half-body sagittal cutaway in setLayer, saved prefs, and Comparative Anatomy theatre', () => {
    const { A } = assembleFor('triceratops');
    A.setLayer('half');
    expect(A.layer).toBe('cutaway');
    expect(A.uniforms.uSliceAxis.value).toBe(1);
    expect(Math.abs(A.uniforms.uSlice.value)).toBeLessThan(0.05);
    A.dispose();

    expect(E.dinoLivingPrefs({ layer: 'half' })).toEqual({ layer: 'half' });
    const cmpHtml = renderTab({ tab: 'compare' });
    expect(cmpHtml).toContain('Half-body');
    expect(cmpHtml).not.toMatch(/undefined|NaN|\[object/);
  });

  it('builds annotated Museum Field Card metadata and exports safely with or without 2D canvas', () => {
    const mosa = I.byId('mosasaurus');
    const meta = E.dinoLivingFieldCardMeta(mosa, { outgroup: true, layerLabel: 'Half-body', hypothesisLabel: 'Evidence-based', coverageLabel: 'Fossils: strong' });
    expect(meta.common).toBe(mosa.common);
    expect(meta.outgroup).toBe(true);
    expect(meta.outgroupBadge).toContain('Not a dinosaur');
    expect(meta.metrics).toContain('L ');
    expect(meta.layerLabel).toBe('Half-body');
    expect(meta.disclaimer).toContain('Dino Lab');

    const fakeCanvas = { width: 800, height: 450, toDataURL: () => 'data:image/jpeg;base64,RAW' };
    const url = E.dinoLivingFieldCard(fakeCanvas, meta);
    expect(url).toMatch(/^data:image\/jpeg;base64,/);
  });

  it('exposes Fossil map button and keyboard layer hotkeys on the Field Station canvas', () => {
    const html = renderTab({ tab: 'field3d', field3dSelected: 'tyrannosaurus' });
    expect(html).toContain('data-living-evidence-map="true"');
    expect(html).toContain('data-living-bone-map="true"');
    expect(html).toContain('Fossil map');
    expect(html).toContain('Color bones');
    expect(html).toContain('1 2 3 4 5 C F Space');
  });

  it('keeps Field Station labels, investigations and recorded notes consistent with the scene', () => {
    const marine = renderTab({ tab: 'field3d', field3dSelected: 'mosasaurus' });
    expect(marine).toContain('Swim faster');
    expect(marine).toContain('data-living-motion="swim"');
    expect(marine).not.toMatch(/Feet on the ground|Measure its tracks|Meet the plants|All weight on the feet|Plants shown:|are dragonflies/);
    expect(renderTab({ tab: 'compare', compareA: 'tyrannosaurus', compareB: 'mosasaurus' })).toContain('Move together');
    const flier = renderTab({ tab: 'field3d', field3dSelected: 'pteranodon' });
    expect(flier).toContain('Soar');
    expect(flier).toContain('Feet on the ground');
    const journal = renderTab({ tab: 'notes', livingPrefs: { notes: { mosasaurus: ['tracks', 'plants'], dimetrodon: ['plants'] } } });
    expect(journal).toContain('conifers, ferns and horsetails');
    expect(journal).not.toMatch(/Flowering plants were spreading|field-mosasaurus/);
  });

  it('frames the beak, crest and both wingtips from a walk through a full wingbeat', () => {
    const { entry, p } = pack('pteranodon');
    const { plan, scale } = entry;
    const rig = E.dinoLivingRig(plan);
    const m = E.dinoLivingMotionSetup(rig, plan, scale);
    const tip = E.dinoLivingWebTips(plan).finger;
    const landmarks = [['head', rig.skull(1, 0, 0)], ['head', rig.skull(-.58, .32, 0)], ['handR', tip], ['handL', [tip[0], tip[1], -tip[2]]]];
    const animal = { sculpt: { packed: p, plan, scale, rig } };
    for (const aspect of [.78, 1.2, 1.8]) {
      const cam = new THREE.PerspectiveCamera(30, aspect, .01, 1000);
      const { yaw, pitch, tx, ty, tz, dist } = E.dinoLivingFit(animal, cam, .76, .35);
      cam.position.set(tx + dist * Math.sin(yaw) * Math.cos(pitch), ty + dist * Math.sin(pitch), tz + dist * Math.cos(yaw) * Math.cos(pitch));
      cam.lookAt(tx, ty, tz);
      cam.updateMatrixWorld(true);
      let extent = 0, ground = Infinity;
      for (const speed of [0, m.walk, m.max * .85, m.max]) {
        for (let k = 0; k < 16; k++) {
          const phase = k / 16;
          const frame = E.dinoLivingForward(rig, E.dinoLivingPose(rig, plan, m, { speed, phase, time: phase * 2 * Math.PI / 3.8 }));
          for (const [name, point] of landmarks) {
            const v = E.dinoLivingQRot(frame.rot[name], point.map((x, n) => x - rig.byName[name].at[n]));
            const world = new THREE.Vector3(...v.map((x, n) => (x + frame[name][n]) * scale));
            ground = Math.min(ground, world.y);
            const { x, y } = world.project(cam);
            extent = Math.max(extent, Math.abs(x), Math.abs(y));
          }
        }
      }
      expect(extent).toBeLessThan(.95);
      expect(ground).toBeGreaterThan(0);
    }
  });

  it('animates Pteranodon soaring flight when moving fast and wires coastal chalk cliffs & Permian redbed mesas', () => {
    const entry = E.dinoLivingPlanFor(I.byId('pteranodon'));
    const rig = E.dinoLivingRig(entry.plan);
    const mot = E.dinoLivingMotionSetup(rig, entry.plan, entry.scale);
    const standPose = E.dinoLivingPose(rig, entry.plan, mot, { speed: 0, time: 0.4, phase: 0 });
    // Exercise the speed a student can actually reach with the slider.
    const walkPose = E.dinoLivingPose(rig, entry.plan, mot, { speed: mot.walk, time: 0.4, phase: 0.25 });
    const soarPose = E.dinoLivingPose(rig, entry.plan, mot, { speed: mot.max, time: 0.4, phase: 0.25 });
    expect(walkPose.soaring).toBe(false);
    expect(soarPose.soaring).toBe(true);
    expect(soarPose.feet.some(foot => foot.planted)).toBe(false);
    const at = E.dinoLivingForward(rig, soarPose);
    for (const foot of soarPose.feet) expect(at['toe' + foot.side][1]).toBeGreaterThan(mot.h * .65);
    expect(soarPose.shift[1]).toBeGreaterThan(standPose.shift[1] + 0.2);
    expect(soarPose.open).toBeGreaterThan(0.5);
    expect(Object.values(soarPose.q).every(q => q.every(Number.isFinite))).toBe(true);

    const habIdx = src.indexOf('function dinoLivingHabitat');
    const habEnd = src.indexOf('function dinoLivingSmallLife', habIdx);
    const habSlice = src.slice(habIdx, habEnd);
    expect(habSlice).toContain('living-coastal-sea');
    expect(habSlice).toContain('living-chalk-cliffs');
    expect(habSlice).toContain('living-permian-mesas');
    expect(src).toContain("dn.period !== 'triassic' && dn.period !== 'permian'");
  });

  it('supports Compare hover hints, side-by-side Comparison Card export, and Field Station homologous bone coloring', () => {
    const cmpHtml = renderTab({ tab: 'compare' });
    expect(cmpHtml).toContain('dinolab-compare-hover-hint');
    expect(cmpHtml).toContain('data-compare-save="true"');
    expect(cmpHtml).toContain('Save comparison card');

    const fakeCanvas = { width: 960, height: 520, toDataURL: () => 'data:image/jpeg;base64,CMP' };
    const cardUrl = E.dinoLivingCompareCard(fakeCanvas, { aName: 'T. rex', bName: 'Chicken', regionLabel: 'Leg', layerLabel: 'half' });
    expect(cardUrl).toMatch(/^data:image\/jpeg;base64,/);

    const { A } = assembleFor('tyrannosaurus');
    A.select([1, 2], true);
    expect(A.uniforms.uMap.value).toBe(1);
    A.select(null, false);
    expect(A.uniforms.uMap.value).toBe(0);
    A.dispose();
  });

  it('builds 3D Scale Reference props (Human, School bus, Elephant, House cat) with metadata and clean disposal', () => {
    for (const kind of ['human', 'bus', 'elephant', 'cat']) {
      const prop = E.dinoLivingScaleProp(THREE, kind);
      expect(prop.name).toBe('dinolab-scale-prop-' + kind);
      expect(prop.children.length).toBeGreaterThan(0);
      expect(prop.userData.scaleMeta).toEqual(E.DINO_LIVING_SCALE_PROPS[kind]);
      expect(typeof prop.userData.dispose).toBe('function');
      prop.userData.dispose();
    }
    const fieldHtml = renderTab({ tab: 'field3d', field3dSelected: 'tyrannosaurus', field3dShowHuman: true });
    expect(fieldHtml).toContain('data-living-scale-prop="bus"');
    expect(fieldHtml).toContain('data-living-scale-prop="elephant"');
    expect(fieldHtml).toContain('data-living-scale-prop="cat"');
    expect(fieldHtml).toContain('data-living-copy-dossier="true"');
  });

  it('generates structured Field Dossiers and wires 3D hover/save controls in Lineage and Ecosystem scenes', () => {
    const rex = I.byId('tyrannosaurus');
    const cov = E.dinoLivingCoverageMap(rex, { coverage: 'strong' });
    const dossier = E.dinoLivingDossierText({
      species: rex, outgroup: false, hypothesis: 'Evidence-based',
      coverageMap: cov, loggedAnchors: ['skull', 'hip'], assembledParts: ['skull', 'ribs'], completedTasks: ['Measure its tracks']
    });
    expect(dossier).toContain('Field Dossier: ' + rex.common);
    expect(dossier).toContain('Directly documented in fossils');
    expect(dossier).toContain('Logged 3D field scan anchors: skull, hip');
    expect(dossier).toContain('Completed biology investigations: Measure its tracks');

    const linHtml = renderTab({ tab: 'birds' });
    expect(linHtml).toContain('dinolab-cast-hover-hint');
    expect(linHtml).toContain('Half-body');
    expect(linHtml).toContain('data-cast-save="true"');

    const ecoHtml = renderTab({ tab: 'ecosystem', ecoOpen: 'Hell Creek' });
    expect(ecoHtml).toContain('dinolab-cast-hover-hint');
    expect(ecoHtml).toContain('data-cast-save="true"');
  });

  it('supports outgroup comparison with scientific distinction banner, synced Cutaway slider in Compare, and Living Valley hover + snapshot', () => {
    const outCmp = renderTab({ tab: 'compare', compareA: 'tyrannosaurus', compareB: 'mosasaurus' });
    expect(outCmp).toContain('data-dinolab-anatomy="tyrannosaurus-mosasaurus"');
    expect(outCmp).toContain('data-compare-outgroup="mosasaurus"');
    expect(outCmp).toContain('Not a dinosaur — comparison animal');
    expect(outCmp).toContain('data-compare-cutaway="true"');
    expect(outCmp).not.toMatch(/undefined|NaN|\[object/);

    const mMosa = E.dinoLivingMeasure(E.dinoLivingPlanFor(I.byId('mosasaurus')));
    const mPter = E.dinoLivingMeasure(E.dinoLivingPlanFor(I.byId('pteranodon')));
    expect(E.dinoLivingRegionNote((k, en) => en, 'arm', mMosa)).toContain('flipper');
    expect(E.dinoLivingRegionNote((k, en) => en, 'tail', mMosa)).toContain('swimming tail');
    expect(E.dinoLivingRegionNote((k, en) => en, 'arm', mPter)).toContain('fourth finger');

    const valHtml = renderTab({ tab: 'valley' });
    expect(valHtml).toContain('dinolab-valley-hover-hint');
    expect(valHtml).toContain('data-valley-save="true"');
    expect(valHtml).toContain('Save snapshot');
  });
});
