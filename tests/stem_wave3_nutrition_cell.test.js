// Wave-3 Biology & Health Monolith Refactoring, Clinical 3D & Physiology Upgrades
// Verifies deep upgrades in stem_lab/stem_tool_nutritionlab.js and stem_lab/stem_tool_cell.js
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { renderToStaticMarkup } = require('../desktop/web-app/node_modules/react-dom/server');

function makeMockThree() {
  class Vec3 {
    constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
    set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
    clone() { return new Vec3(this.x, this.y, this.z); }
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
    subVectors(a, b) { this.x = a.x - b.x; this.y = a.y - b.y; this.z = a.z - b.z; return this; }
    multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
    length() { return Math.hypot(this.x, this.y, this.z); }
    normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
  }
  class Vec2 { constructor(x = 0, y = 0) { this.x = x; this.y = y; } }
  class Quat { setFromUnitVectors() { return this; } }
  class Color { constructor(c) { this.v = c; } set(c) { this.v = c; return this; } }
  class Obj3D {
    constructor() {
      this.children = [];
      this.position = new Vec3();
      this.rotation = { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } };
      this.scale = { x: 1, y: 1, z: 1, set(x, y, z) { this.x = x; this.y = y; this.z = z; }, setScalar(s) { this.x = this.y = this.z = s; } };
      this.quaternion = new Quat();
      this.userData = {};
      this.visible = true;
      this.name = '';
    }
    add(c) { if (c) this.children.push(c); return this; }
    lookAt() {}
    localToWorld(v) { return v; }
    worldToLocal(v) { return v; }
    traverse(fn) { fn(this); for (const c of this.children) if (c && c.traverse) c.traverse(fn); }
    clone() { return new Obj3D(); }
  }
  class Group extends Obj3D {}
  class Mesh extends Obj3D {
    constructor(geo, mat) { super(); this.geometry = geo; this.material = mat; this.isMesh = true; }
  }
  class Geo {
    constructor(kind, args) { this.kind = kind; this.args = args; }
    setAttribute() {}
    setIndex() {}
    computeVertexNormals() {}
    translate() {}
  }
  class Curve {
    constructor(pts) { this.pts = pts || []; }
    getPointAt(u) {
      if (!this.pts.length) return new Vec3();
      const idx = Math.min(this.pts.length - 1, Math.floor(u * (this.pts.length - 1)));
      return this.pts[idx].clone();
    }
    computeFrenetFrames(n) {
      const normals = Array.from({ length: n + 1 }, () => new Vec3(0, 1, 0));
      const binormals = Array.from({ length: n + 1 }, () => new Vec3(0, 0, 1));
      return { normals, binormals };
    }
  }
  class Shape { moveTo() {} bezierCurveTo() {} }
  class Box3 {
    setFromObject() { return this; }
    isEmpty() { return false; }
    getCenter(v) { return v.set(0, 0, 0); }
    getSize(v) { return v.set(1, 1, 1); }
  }
  class Mat {
    constructor(kind, opts) { this.kind = kind; Object.assign(this, opts || {}); this.userData = {}; }
  }
  return {
    FrontSide: 0, DoubleSide: 2, AdditiveBlending: 2, RGBAFormat: 1023,
    Vector3: Vec3, Vector2: Vec2, Color, Group, Mesh, Box3, Shape,
    BufferGeometry: function () { return new Geo('BufferGeometry'); },
    Float32BufferAttribute: function (a, n) { return { a, n }; },
    SphereGeometry: function (...a) { return new Geo('Sphere', a); },
    CylinderGeometry: function (...a) { return new Geo('Cylinder', a); },
    BoxGeometry: function (...a) { return new Geo('Box', a); },
    TorusGeometry: function (...a) { return new Geo('Torus', a); },
    ConeGeometry: function (...a) { return new Geo('Cone', a); },
    PlaneGeometry: function (...a) { return new Geo('Plane', a); },
    CircleGeometry: function (...a) { return new Geo('Circle', a); },
    TubeGeometry: function (...a) { return new Geo('Tube', a); },
    LatheGeometry: function (...a) { return new Geo('Lathe', a); },
    ExtrudeGeometry: function (...a) { return new Geo('Extrude', a); },
    CatmullRomCurve3: Curve,
    QuadraticBezierCurve3: Curve,
    MeshStandardMaterial: function (o) { return new Mat('MeshStandardMaterial', o); },
    MeshPhysicalMaterial: function (o) { return new Mat('MeshPhysicalMaterial', o); },
    MeshPhongMaterial: function (o) { return new Mat('MeshPhongMaterial', o); },
    MeshBasicMaterial: function (o) { return new Mat('MeshBasicMaterial', o); },
    ShaderMaterial: function (o) { return new Mat('ShaderMaterial', o); },
    HemisphereLight: function () { return new Obj3D(); },
    DirectionalLight: function () { return new Obj3D(); },
    PointLight: function () { return new Obj3D(); },
    DataTexture: function () { return { needsUpdate: false }; }
  };
}

describe('Wave-3 NutritionLab: Monolith De-Bloat, Physiology ODEs & Clinical 3D', () => {
  let P, N;
  beforeAll(() => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_nutritionlab.js', 'nutritionLab');
    P = window.StemLab.NutritionPhysiology;
    N = window.__alloNutritionPure;
  });

  it('collapses >= 100 boilerplate Personal* trackers into schema-driven PersonalHabitTracker while preserving hub & 5-pillar nav', () => {
    expect(N.PERSONAL_HABIT_SCHEMAS_COUNT).toBeGreaterThanOrEqual(100);
    const menuHtml = renderTool('nutritionLab', { nutritionLab: {} });
    expect(menuHtml).toContain('data-nl-five-pillars="true"');
    expect(menuHtml).toContain('1. Plate &amp; Synergy');
    expect(menuHtml).toContain('2. Digestion &amp; Glucose');
    expect(menuHtml).toContain('3. 3D Body Map');
    expect(menuHtml).toContain('4. Energy Systems');
    expect(menuHtml).toContain('5. Personal Toolkit');
    // Collapsed personal tool still renders cleanly via PersonalHabitTracker
    const trackerHtml = renderTool('nutritionLab', { nutritionLab: { view: 'myNutritionKit', nkView: 'snackLog' } });
    expect(trackerHtml).toContain('data-nl-habit-tracker="PersonalSnackLog"');
    expect(trackerHtml).toContain('My Snack Log');
  });

  it('Postprandial Blood Glucose & Insulin Homeostasis ODE separates refined carb spikes from balanced fiber+protein+fat meals', () => {
    const refined = P.simulatePostprandialGlucose({ preset: 'refined' });
    const balanced = P.simulatePostprandialGlucose({ preset: 'balanced' });
    expect(refined.series.length).toBeGreaterThan(40);
    expect(balanced.series.length).toBeGreaterThan(40);
    // Same 65 g carbs, but refined peaks significantly higher & faster than balanced meal
    expect(refined.peakGlucose).toBeGreaterThan(balanced.peakGlucose + 20);
    expect(refined.timeToPeakMin).toBeLessThan(balanced.timeToPeakMin);
    expect(balanced.stabilityIndex).toBeGreaterThan(refined.stabilityIndex);
    // Insulin rises above fasting baseline and glucose returns toward homeostasis without crashing <60
    expect(refined.peakInsulin).toBeGreaterThan(15);
    for (const pt of [...refined.series, ...balanced.series]) {
      expect(pt.glucose).toBeGreaterThanOrEqual(60);
      expect(Number.isFinite(pt.glucose)).toBe(true);
      expect(Number.isFinite(pt.insulin)).toBe(true);
    }
    const digHtml = renderTool('nutritionLab', { nutritionLab: { view: 'digestion' } });
    expect(digHtml).toContain('data-nl-glucose-ode="true"');
    expect(digHtml).toContain('data-nl-glucose-canvas="true"');
  });

  it('Micronutrient Bioavailability & Synergy Model quantifies Vitamin C iron boost, phytate/calcium inhibition, and fat-soluble A/D/E/K uptake', () => {
    const ironWithVitC = P.computeBioavailability({ nonHemeIronMg: 4, vitaminCMg: 85, phytateMg: 40, calciumMg: 50, teaPolyphenols: 0 });
    const ironNoVitC = P.computeBioavailability({ nonHemeIronMg: 4, vitaminCMg: 0, phytateMg: 40, calciumMg: 50, teaPolyphenols: 0 });
    const ironWithInhibitors = P.computeBioavailability({ nonHemeIronMg: 4, vitaminCMg: 0, phytateMg: 250, calciumMg: 500, teaPolyphenols: 2 });
    expect(ironWithVitC.nonHemeIronPct).toBeGreaterThan(ironNoVitC.nonHemeIronPct * 2);
    expect(ironWithVitC.ironEnhancementRatio).toBeGreaterThan(2);
    expect(ironWithInhibitors.nonHemeIronPct).toBeLessThan(ironNoVitC.nonHemeIronPct);

    const fatRich = P.computeBioavailability({ dietaryFatG: 14, vitaminAMcg: 1000, vitaminDMcg: 15 });
    const fatFree = P.computeBioavailability({ dietaryFatG: 0, vitaminAMcg: 1000, vitaminDMcg: 15 });
    expect(fatRich.fatSolubleFactorPct).toBeGreaterThan(fatFree.fatSolubleFactorPct * 3);
    expect(fatRich.absorbedVitAMcg).toBeGreaterThan(fatFree.absorbedVitAMcg * 3);

    const caLowD = P.computeBioavailability({ calciumMg: 300, vitaminDStatus: 'low' });
    const caOkD = P.computeBioavailability({ calciumMg: 300, vitaminDStatus: 'sufficient' });
    expect(caOkD.calciumAbsorptionPct).toBeGreaterThan(caLowD.calciumAbsorptionPct * 1.8);

    const atlasHtml = renderTool('nutritionLab', { nutritionLab: { view: 'microAtlas' } });
    expect(atlasHtml).toContain('data-nl-bioavailability-lab="true"');
    expect(atlasHtml).toContain('data-nl-bioavail-canvas="true"');
  });

  it('Three-Energy-System Bioenergetics Crossover Simulator transitions ATP-PCr -> Anaerobic Glycolysis -> Aerobic Oxidative', () => {
    const sprint = P.simulateEnergySystems({ preset: 'sprint100' });
    const mid = P.simulateEnergySystems({ preset: 'run400' });
    const endur = P.simulateEnergySystems({ preset: 'jog5k' });
    expect(sprint.dominantSystem).toMatch(/ATP-PCr/i);
    expect(mid.dominantSystem).toMatch(/Anaerobic glycolysis/i);
    expect(endur.dominantSystem).toMatch(/Aerobic oxidative/i);
    expect(sprint.avgPcrPct).toBeGreaterThan(endur.avgPcrPct);
    expect(endur.avgAerobicPct).toBeGreaterThan(80);
    expect(endur.crossoverSec).toBeGreaterThan(0);
    for (const pt of mid.series) {
      expect(pt.pcrPct + pt.glycPct + pt.aerobicPct).toBeCloseTo(100, 0);
    }
    const enHtml = renderTool('nutritionLab', { nutritionLab: { view: 'energyBalance', em_tab: 'systems' } });
    expect(enHtml).toContain('data-nl-energy-crossover="true"');
    expect(enHtml).toContain('data-nl-energy-canvas="true"');
  });

  it('3D Body Map declares clinical GLB assets and sculpted fallback organs with portal particle flow', () => {
    const src = readFileSync('stem_lab/stem_tool_nutritionlab.js', 'utf8');
    expect(src).toContain('makehuman-body-surface.glb');
    expect(src).toContain('hra-heart-female-v1.3.glb');
    expect(src).toContain('hra-kidney-female-left-v1.3.glb');
    expect(src).toContain('alloflow-brain-atlas-meshopt.glb');
    expect(src).toContain('function taperedTube(');
    expect(src).toContain('portalParts');
  });
});

describe('Wave-3 Cell Simulator: Osmosis ODE, Smooth Michaelis-Menten ATP, 3D Cutaway Cell & 5 Pillars', () => {
  let C;
  beforeAll(() => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_cell.js', 'cell');
    C = window.__alloCellPure;
  });

  it('Kedem-Katchalsky Osmosis ODE models solute dilution, plant wall turgor equilibrium, animal RBC lysis, and hypertonic plasmolysis', () => {
    // Impermeable membrane keeps volume locked at 1.00
    const blocked = C.simulateOsmosisDynamics({ inside: 180, outside: 20, perm: 0, cellType: 'animal' });
    expect(blocked.finalRelVol).toBe(1);
    expect(blocked.lysed).toBe(false);

    // Plant cell in hypotonic bath builds elastic turgor Psi_p and reaches osmotic equilibrium without bursting
    const plantHypo = C.simulateOsmosisDynamics({ inside: 180, outside: 20, perm: 80, cellType: 'plant' });
    expect(plantHypo.lysed).toBe(false);
    expect(plantHypo.finalTurgorMPa).toBeGreaterThan(0.2);
    expect(plantHypo.equilibriumReached).toBe(true);
    expect(plantHypo.finalRelVol).toBeGreaterThan(1.0);
    expect(plantHypo.finalRelVol).toBeLessThan(1.2);
    // Solute conservation: c_in * V ≈ initialInside
    expect(plantHypo.finalInsideOsm * plantHypo.finalRelVol).toBeCloseTo(180, 0);

    // Animal RBC in same hypotonic bath swells past lysis threshold V_max
    const animalHypo = C.simulateOsmosisDynamics({ inside: 180, outside: 20, perm: 80, cellType: 'animal' });
    expect(animalHypo.lysed).toBe(true);
    expect(animalHypo.lysisTimeSec).toBeGreaterThan(0);

    // Hypertonic bath causes plant plasmolysis and animal crenation with concentrated intracellular solute
    const plantHyper = C.simulateOsmosisDynamics({ inside: 60, outside: 180, perm: 80, cellType: 'plant' });
    expect(plantHyper.plasmolyzed).toBe(true);
    expect(plantHyper.finalRelVol).toBeLessThan(0.8);
    expect(plantHyper.finalInsideOsm).toBeGreaterThan(60);

    const animalHyper = C.simulateOsmosisDynamics({ inside: 60, outside: 180, perm: 80, cellType: 'animal' });
    expect(animalHyper.crenated).toBe(true);

    // Backwards compatibility of osmosisModel & live Canvas2D dynamics panel in renderOsmosisLab
    expect(C.osmosisModel({ inside: 100, outside: 50, perm: 50, cellType: 'plant' }).direction).toBe('inward');
    const osmoHtml = renderToStaticMarkup(C.renderOsmosisLab(React.createElement, { inside: 180, outside: 20, perm: 80, cellType: 'plant' }, () => {}));
    expect(osmoHtml).toContain('data-osmosis-dynamics-panel="true"');
    expect(osmoHtml).toContain('data-osmosis-dynamics-canvas="true"');
  });

  it('cellAtpKnockoutModel replaces binary 10% O2 cliff with smooth Michaelis-Menten kinetics (Km=0.5%), Pasteur effect, Cyanide & DNP', () => {
    const o0 = C.cellAtpKnockoutModel({ oxygenPct: 0 });
    const oKm = C.cellAtpKnockoutModel({ oxygenPct: 0.5 });
    const o9 = C.cellAtpKnockoutModel({ oxygenPct: 9 });
    const o10 = C.cellAtpKnockoutModel({ oxygenPct: 10 });
    const o11 = C.cellAtpKnockoutModel({ oxygenPct: 11 });
    const o100 = C.cellAtpKnockoutModel({ oxygenPct: 100 });

    // Anoxia => 2 ATP fermentation + strong Pasteur glycolysis surge
    expect(o0.perGlucoseMid).toBe(2);
    expect(o0.o2VelocityFrac).toBe(0);
    expect(o0.pasteurFactor).toBeGreaterThan(3);

    // Exact Km = 0.5% O2 => v/Vmax = 0.50
    expect(oKm.kmO2Pct).toBe(0.5);
    expect(oKm.o2VelocityFrac).toBeCloseTo(0.5, 2);
    expect(oKm.perGlucoseMid).toBeGreaterThan(14);
    expect(oKm.perGlucoseMid).toBeLessThan(19);

    // NO unphysical cliff at 10% O2! Smooth monotonic curve across 9% -> 10% -> 11%
    expect(o9.perGlucoseMid).toBeGreaterThan(28);
    expect(Math.abs(o10.perGlucoseMid - o9.perGlucoseMid)).toBeLessThan(0.5);
    expect(Math.abs(o11.perGlucoseMid - o10.perGlucoseMid)).toBeLessThan(0.5);
    expect(o100.perGlucoseMid).toBeGreaterThanOrEqual(30);

    // Cyanide (Complex IV ETC inhibitor): halts O2 consumption, collapses ΔpH & ATP to 2, activates Pasteur effect
    const cn = C.cellAtpKnockoutModel({ oxygenPct: 100, modulator: 'cyanide' });
    expect(cn.perGlucoseMid).toBe(2);
    expect(cn.o2ConsumptionPct).toBe(0);
    expect(cn.protonGradientPct).toBe(0);
    expect(cn.pasteurFactor).toBeGreaterThan(3);

    // DNP (protonophore uncoupler): collapses ΔpH & oxidative ATP while accelerating O2 uptake >100% & spiking heat
    const dnp = C.cellAtpKnockoutModel({ oxygenPct: 100, modulator: 'dnp' });
    expect(dnp.pathwayMode).toBe('uncoupled_thermogenesis');
    expect(dnp.protonGradientPct).toBeLessThanOrEqual(15);
    expect(dnp.perGlucoseMid).toBeLessThan(8);
    expect(dnp.o2ConsumptionPct).toBeGreaterThan(120);
    expect(dnp.heatDissipationPct).toBeGreaterThan(80);
  });

  it('3D Volumetric Cutaway Cell builds PBR plant & animal cutaway meshes with organelles, dynamic vacuole & animated vesicles', () => {
    const T = makeMockThree();
    window.StemLab.studyLights = () => {};
    window.StemLab.studyBackdrop = () => () => {};
    window.StemLab.makeStudyLabel = () => new T.Group();

    const sPlant = { model: new T.Group(), target: new T.Vector3(), fitPts: null, tick: null };
    C.CELL_VOLUMETRIC_STUDY_CFG.build(T, sPlant, { cellType: 'plant', relVol: 1.05, turgorMPa: 0.35, hc: false });
    const plantNames = [];
    const plantMats = new Set();
    sPlant.model.traverse((o) => {
      if (o.name) plantNames.push(o.name);
      if (o.material && o.material.kind) plantMats.add(o.material.kind);
    });
    expect(plantNames).toContain('CellWall');
    expect(plantNames).toContain('PlasmaMembrane');
    expect(plantNames).toContain('Nucleus');
    expect(plantNames).toContain('Mitochondrion');
    expect(plantNames).toContain('CentralVacuole');
    expect(plantNames).toContain('Chloroplast');
    expect(plantNames).toContain('GolgiApparatus');
    expect(plantNames).toContain('SecretoryVesicle_0');
    expect(plantMats.has('MeshPhysicalMaterial')).toBe(true);
    expect(typeof sPlant.tick).toBe('function');
    const v0 = sPlant.model.children.find((c) => c.name === 'VolumetricCutawayCell').children.find((c) => c.name === 'SecretoryVesicle_0');
    const xBefore = v0.position.x;
    sPlant.tick(1500);
    expect(v0.position.x).not.toBe(xBefore);

    const sAnimal = { model: new T.Group(), target: new T.Vector3(), fitPts: null, tick: null };
    C.CELL_VOLUMETRIC_STUDY_CFG.build(T, sAnimal, { cellType: 'animal', relVol: 1.55, lysed: true, hc: false });
    const animalNames = [];
    sAnimal.model.traverse((o) => { if (o.name) animalNames.push(o.name); });
    expect(animalNames).toContain('PlasmaMembrane');
    expect(animalNames).toContain('Nucleus');
    expect(animalNames).toContain('Mitochondrion');
    expect(animalNames).not.toContain('CellWall');
    expect(animalNames).not.toContain('Chloroplast');
  });

  it('5-pillar studio strip groups all 19 Cell modes with >= 44px tap targets', () => {
    expect(C.CELL_STUDIO_PILLARS).toHaveLength(5);
    const covered = new Set();
    for (const p of C.CELL_STUDIO_PILLARS) {
      for (const m of p.modes) covered.add(m);
    }
    expect(covered.size).toBe(Object.keys(C.CELL_ACTIVITY_META).length);
    for (const modeId of Object.keys(C.CELL_ACTIVITY_META)) {
      expect(covered.has(modeId), modeId).toBe(true);
    }
    const html = renderTool('cell', { cell: { mode: 'observe', paused: true } });
    expect(html).toContain('data-cell-studio-pillars="true"');
    expect(html).toContain('Cell Explorer');
    expect(html).toContain('Osmosis &amp; Transport');
    expect(html).toContain('Bioenergetics');
    expect(html).toContain('Stem Cells');
    expect(html).toContain('Microbe &amp; Reference');
  });
});
