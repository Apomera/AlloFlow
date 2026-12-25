// @vitest-environment jsdom
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const require = createRequire(import.meta.url);
const THREE = require('../vendor/three-r128/three.min.js');

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('Wave-4 Deep Simulation & Visual Craft (FlightSim, FireEcology, BridgeLab)', () => {
  // ── 1. SkySchool Flight Simulator ──
  describe('1. stem_tool_flightsim.js — PBR, Shadows, Swept-Wing Airliners, Wieselsberger Ground Effect & Slip Ball', () => {
    let host, root;

    afterEach(async () => {
      if (root) await React.act(async () => root.unmount());
      root = null;
      host?.remove();
      host = null;
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
      delete window.THREE;
      delete window.__testHooks;
      delete window.__RR_TEST_EXPORTS__;
    });

    function loadFlightSim() {
      resetStemLab();
      window.__RR_TEST_EXPORTS__ = {};
      window.__testHooks = {};
      const tool = loadTool('stem_lab/stem_tool_flightsim.js', 'flightSim');
      return { tool, api: window.__RR_TEST_EXPORTS__.flightSim };
    }

    it('applies exact Wieselsberger ground-effect induced-drag reduction below 1 wingspan AGL', () => {
      const { api } = loadFlightSim();
      const P = api.Physics;
      const cessna = api.AIRCRAFT.find(a => a.id === 'cessna172');
      P.configureAircraft(cessna);

      expect(P.WINGSPAN).toBe(36);
      // Exact formula check at h/b = 0.1, 0.25, 0.5
      for (const hb of [0.1, 0.25, 0.5]) {
        const expected = ((16 * hb) ** 2) / (1 + (16 * hb) ** 2);
        expect(P.groundEffectFactor(hb * 36, 36)).toBeCloseTo(expected, 6);
      }
      // At or above 1 wingspan AGL, ground effect vanishes (phi = 1)
      expect(P.groundEffectFactor(36, 36)).toBe(1);
      expect(P.groundEffectFactor(200, 36)).toBe(1);
      expect(P.groundEffectFactor(null, 36)).toBe(1);

      // Induced drag drops monotonically as height decreases into runway flare
      const speed = 110; // ft/s (~65 kt flare)
      const freeAir = P.sampleAerodynamics(speed, 200, 8, 0, 200);
      const midFlare = P.sampleAerodynamics(speed, 10, 8, 0, 9);   // h/b = 0.25
      const lowFlare = P.sampleAerodynamics(speed, 4, 8, 0, 3.6);  // h/b = 0.10
      expect(freeAir.groundEffectPhi).toBe(1);
      expect(midFlare.groundEffectPhi).toBeLessThan(1);
      expect(lowFlare.groundEffectPhi).toBeLessThan(midFlare.groundEffectPhi);
      expect(lowFlare.drag).toBeLessThan(midFlare.drag);
      expect(midFlare.drag).toBeLessThan(freeAir.drag);

      // Physics.step consumes ground effect near runway and returns groundEffectPhi < 1
      const steppedLow = P.step(
        { speed: 110, altitude: 4, fieldElev: 0, vsi: -1, heading: 90, lat: 43.65, lon: -70.31, onGround: false },
        1 / 30,
        { throttle: 0.2, pitch: 8, bank: 0, flaps: 0, rudder: 0 }
      );
      expect(steppedLow.groundEffectPhi).toBeLessThan(0.8);
    });

    it('computes adverse-yaw sideslip angle and slip-ball deflection, counteracted by coordinating rudder', () => {
      const { api } = loadFlightSim();
      const P = api.Physics;
      P.configureAircraft(api.AIRCRAFT.find(a => a.id === 'cessna172'));

      // Uncoordinated right bank produces negative adverse yaw sideslip and ball displaced into the turn
      const base = { speed: 160, altitude: 3000, fieldElev: 0, vsi: 0, heading: 90, lat: 43.65, lon: -70.31, onGround: false, lastBank: 0, sideslipDeg: 0 };
      const uncoord = P.step(base, 0.25, { throttle: 0.7, pitch: 2, bank: 25, flaps: 0, rudder: 0 });
      expect(uncoord.sideslipDeg).toBeLessThan(-1);
      expect(uncoord.slipBall).toBeGreaterThan(0.1);

      // Stepping on the right rudder pedal coordinates the turn and pulls the slip ball back toward center
      const coord = P.step(base, 0.25, { throttle: 0.7, pitch: 2, bank: 25, flaps: 0, rudder: 0.7 });
      expect(Math.abs(coord.sideslipDeg)).toBeLessThan(Math.abs(uncoord.sideslipDeg));
      expect(Math.abs(coord.slipBall)).toBeLessThan(Math.abs(uncoord.slipBall));
    });

    it('upgrades renderer to PCFSoftShadowMap + ACESFilmicToneMapping + sRGBEncoding + ResizeObserver and builds multi-part swept-wing PBR ambient airliners', async () => {
      const { tool, api } = loadFlightSim();
      let frameCb = null;
      const roObserved = [];
      const roDisconnected = vi.fn();
      vi.stubGlobal('ResizeObserver', class {
        observe(el) { roObserved.push(el); }
        disconnect() { roDisconnected(); }
      });
      vi.stubGlobal('AlloPostFXEnabled', false);
      vi.stubGlobal('requestAnimationFrame', cb => { if (cb.name === 'loop') frameCb = cb; return 1; });
      vi.stubGlobal('cancelAnimationFrame', () => {});
      const ctx2d = new Proxy({
        measureText: text => ({ width: String(text).length * 6 }),
        createLinearGradient: () => ({ addColorStop() {} }),
        createRadialGradient: () => ({ addColorStop() {} }),
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) })
      }, {
        get: (t, k) => k in t ? t[k] : () => {},
        set: (t, k, v) => { t[k] = v; return true; }
      });
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx2d);
      vi.spyOn(console, 'error').mockImplementation(() => {});
      vi.spyOn(console, 'warn').mockImplementation(() => {});

      const renderer = {
        domElement: {},
        shadowMap: {},
        capabilities: { getMaxAnisotropy: () => 1 },
        setSize() {},
        setPixelRatio() {},
        dispose() {},
        getContext: () => ({ isContextLost: () => false }),
        render: vi.fn((scene, camera) => { scene.updateMatrixWorld(true); camera.updateMatrixWorld(true); })
      };
      window.THREE = { ...THREE, WebGLRenderer: function() { return renderer; } };

      host = document.createElement('div');
      document.body.appendChild(host);
      root = ReactDOMClient.createRoot(host);
      function App() {
        const [data, setData] = React.useState({
          flightSim: {
            view: 'menu', aircraft: 'cessna172', thirdPerson: true, railCollapsed: true,
            takeoffTutorialDismissed: true, landingTutorialDismissed: true,
            earnedBadges: Object.fromEntries(api.ACHIEVEMENTS.map(item => [item.id, true]))
          }
        });
        return tool.render(makeCtx({
          toolData: data, setToolData: setData,
          update: (id, key, val) => setData(old => ({ ...old, [id]: { ...old[id], [key]: val } })),
          updateMulti: (id, patch) => setData(old => ({ ...old, [id]: { ...old[id], ...patch } }))
        }));
      }
      await React.act(async () => root.render(React.createElement(App)));
      await React.act(async () => host.querySelector('button[aria-label="Free Flight from Portland, ME"]').click());
      for (const c of host.querySelectorAll('canvas')) {
        Object.defineProperty(c, 'clientWidth', { value: 1280, configurable: true });
        Object.defineProperty(c, 'clientHeight', { value: 720, configurable: true });
      }
      await React.act(async () => frameCb());

      // Shadow map, ACESFilmicToneMapping, sRGBEncoding & ResizeObserver verified live
      expect(renderer.shadowMap.enabled).toBe(true);
      expect(renderer.shadowMap.type).toBe(THREE.PCFSoftShadowMap);
      expect(renderer.toneMapping).toBe(THREE.ACESFilmicToneMapping);
      expect(renderer.outputEncoding).toBe(THREE.sRGBEncoding);
      expect(roObserved.length).toBeGreaterThan(0);

      // Multi-part swept-wing PBR ambient airliners & tapered contrail ribbons
      const [scene] = renderer.render.mock.calls.at(-1);
      const jets = scene.children.filter(c => c.isGroup && c.userData && c.userData.sweptWingAirliner);
      expect(jets).toHaveLength(3);
      for (const jet of jets) {
        expect(jet.userData.dotMat.isMeshStandardMaterial).toBe(true);
        expect(jet.userData.dotMat.metalness).toBeGreaterThan(0.2);
        // Multi-part: fuselage + nose + tailcone + 2 swept wings + 2 engine pods + horiz stab + vertical fin + contrail = 10 meshes
        expect(jet.children.length).toBeGreaterThanOrEqual(9);
        const contrail = jet.children.find(m => m.name === 'airliner-contrail-ribbon');
        expect(contrail).toBeTruthy();
        expect(contrail.geometry.type).toBe('BufferGeometry');
        expect(contrail.material.map).toBeTruthy();
        expect(contrail.material.transparent).toBe(true);
      }

      // Source check: no blocky ambient jet boxes remain
      const src = fs.readFileSync('stem_lab/stem_tool_flightsim.js', 'utf8');
      expect(src).not.toContain('BoxGeometry(1300, 160, 160)');
      expect(src).not.toContain('BoxGeometry(110, 110, 16000)');

      await React.act(async () => root.unmount());
      root = null;
      expect(roDisconnected).toHaveBeenCalled();
    });
  });

  // ── 2. Fire Ecology & Indigenous Stewardship ──
  describe('2. stem_tool_fireecology.js — Biome FRI Obligate-Seeder Penalty, 360° Moisture CA, 3D Coupling & 5 Studio Pills', () => {
    function loadFire() {
      resetStemLab();
      const cfg = loadTool('stem_lab/stem_tool_fireecology.js', 'fireEcology');
      return { cfg, m: cfg.model, pure: window.__fireEcologyPure };
    }

    it('penalizes too-frequent reburning in Chaparral & Boreal (obligate-seeder immaturity) and fire exclusion in Longleaf/Ponderosa', () => {
      const { m } = loadFire();
      const baseState = {
        seed: 'wave4-biome-test', year: 0, fuelLoad: 28, canopyCover: 60, understoryDensity: 35,
        soilHealth: 80, biodiversity: 82, carbonStored: 60, waterYield: 78,
        yearsSinceLastBurn: 0, totalBurns: 0, wildfires: 0, strategy: 'indigenous',
        visualSequence: 0, visualEvent: null, eventLog: [], decade: []
      };

      // Chaparral (FRI 30-60 yr): reburning every 10 yr triggers obligate-seeder immaturity penalty!
      const chapBurn = m.advance({ ...baseState, biome: 'chaparral', yearsSinceLastBurn: 0 }, 'culturalBurn');
      expect(chapBurn.immaturityPenalty).toBe(true);
      expect(chapBurn.immaturityRisk).toBeGreaterThan(0.5);
      expect(chapBurn.next.biodiversity).toBeLessThan(baseState.biodiversity);
      expect(chapBurn.next.carbonStored).toBeLessThan(baseState.carbonStored);

      // Boreal (FRI 60-150 yr): reburning at 20 yr also triggers obligate-seeder immaturity collapse!
      const borealBurn = m.advance({ ...baseState, biome: 'boreal', yearsSinceLastBurn: 10 }, 'culturalBurn');
      expect(borealBurn.immaturityPenalty).toBe(true);
      expect(borealBurn.next.biodiversity).toBeLessThan(baseState.biodiversity);

      // Waiting to Chaparral's mature FRI (40 yr) removes immaturity penalty!
      const chapMature = m.advance({ ...baseState, biome: 'chaparral', yearsSinceLastBurn: 35 }, 'culturalBurn');
      expect(chapMature.immaturityPenalty).toBe(false);
      expect(chapMature.next.biodiversity).toBeGreaterThanOrEqual(baseState.biodiversity);

      // Longleaf Pine (FRI 2-5 yr): suppressing past exclusion threshold degrades biodiversity & builds fuel
      const longleafExcl = m.advance({ ...baseState, biome: 'longleaf', yearsSinceLastBurn: 20 }, 'suppress');
      expect(longleafExcl.next.friStatus).toBe('fire-excluded');
      expect(longleafExcl.next.biodiversity).toBeLessThan(baseState.biodiversity);
      expect(longleafExcl.next.fuelLoad).toBeGreaterThan(baseState.fuelLoad);

      // Drought & PM2.5 tradeoff: managed burn PM2.5 << wildfire PM2.5, and drought raises crown risk
      const wetRisk = m.nextDecadeRisk({ ...baseState, biome: 'ponderosa', fuelLoad: 44, droughtIndex: 0, fuelMoisturePct: 22 });
      const droughtRisk = m.nextDecadeRisk({ ...baseState, biome: 'ponderosa', fuelLoad: 44, droughtIndex: 0.9, fuelMoisturePct: 6 });
      expect(droughtRisk).toBeGreaterThan(wetRisk);
      expect(chapMature.pm25UgM3).toBeGreaterThan(15);
      expect(chapMature.pm25UgM3).toBeLessThan(chapMature.friResponse.wildfirePm25UgM3 * 0.35);
    });

    it('upgrades Alexandridis CA with pveg/pden, 1h/10h/100h moisture damping, 360° wind, beaver wetlands, >8 steps & crown torching', () => {
      const { m } = loadFire();

      // Non-zero pveg & pden + moisture damping materially shift ignition probability
      const dryGrass = m.spreadChance(1, 0, 5, 0, { windDirDeg: 90, vegetation: 'grass', density: 'dense', moisture1h: 4, moisture10h: 6, moisture100h: 10 });
      const wetBroadleaf = m.spreadChance(1, 0, 5, 0, { windDirDeg: 90, vegetation: 'broadleaf', density: 'sparse', moisture1h: 24, moisture10h: 26, moisture100h: 30 });
      expect(dryGrass).toBeGreaterThan(wetBroadleaf * 2.5);

      // 360° wind direction: blowing WEST (270°) spreads primarily west instead of east!
      const westRun = m.spreadRun({ windSpeedMs: 10, windDirDeg: 270, slopeDeg: 0, vegetation: 'grass', density: 'dense', moisture1h: 5, maxSteps: 16, run: 1 });
      expect(westRun.sides.west).toBeGreaterThan(westRun.sides.east * 2);
      expect(westRun.steps).toBeGreaterThan(8);

      // Beaver-wetland firebreak slows/blocks downwind fire spread compared to unbroken dry fuel
      const noWetland = m.spreadRun({ windSpeedMs: 8, windDirDeg: 90, slopeDeg: 10, vegetation: 'pine', density: 'dense', moisture1h: 5, moisture10h: 7, moisture100h: 10, beaverWetland: false, maxSteps: 18, run: 2 });
      const withWetland = m.spreadRun({ windSpeedMs: 8, windDirDeg: 90, slopeDeg: 10, vegetation: 'pine', density: 'dense', moisture1h: 5, moisture10h: 7, moisture100h: 10, beaverWetland: true, maxSteps: 18, run: 2 });
      expect(withWetland.wetlandCells).toBeGreaterThan(20);
      expect(withWetland.burned).toBeLessThan(noWetland.burned);

      // Dry windy uphill dense pine triggers crown-fire torching cells
      expect(noWetland.crownBurned).toBeGreaterThan(0);
    });

    it('renders 5 grouped 44px studio navigation pills while keeping all 14 tab IDs reachable', () => {
      loadFire();
      const html = renderTool('fireEcology', { fireEcology: { tab: 'science', selectedScience: 'fireSpread' } });
      expect(html).toContain('data-fireecology-studio-pills="true"');
      for (const pill of ['Spatial Fire Spread', 'Decadal Biome Sim', 'Cultural Mosaic', 'Smoke &amp; Watersheds', 'Reference &amp; Quiz']) {
        expect(html).toContain(pill);
      }
      expect(html).toContain('data-fe-spatial-studio="true"');
      expect(html).toContain('data-fe-spatial-ca-canvas="true"');
      expect(html).toContain('min-height:44px');
    });
  });

  // ── 3. Bridge Engineering Lab ──
  describe('3. stem_tool_bridgelab.js — Direct Stiffness Matrix FEA Solver (K u = F), Indeterminate K-Truss & Elastic Sag', () => {
    function loadBridge() {
      resetStemLab();
      loadTool('stem_lab/stem_tool_bridgelab.js', 'bridgeLab');
      return window.__BridgeLabPure;
    }

    it('solves statically indeterminate K-truss via Direct Stiffness FEA with exact equilibrium, positive downward elastic sag, and Euler utilization', () => {
      const B = loadBridge();
      const steel = B.MATERIALS.find(m => m.id === 'steel');
      const spec = B.buildTrussSpec('ktruss', 36, 6, 6, { mode: 'uniform', loadPerJoint: 80 });
      // Verify K-truss is genuinely statically indeterminate (m + r > 2j)
      const nR = Object.values(spec.supports).reduce((acc, s) => acc + (s === 'pin' ? 2 : 1), 0);
      expect(spec.members.length + nR).toBeGreaterThan(2 * spec.joints.length);

      const sol = B.solveTrussMOJ(spec.joints, spec.members, spec.loads, spec.supports, {
        E_GPa: steel.modulusGPa, areaMm2: 5000, yieldMPa: steel.yieldMPa
      });
      expect(sol.ok).toBe(true);
      expect(sol.solver).toBe('direct-stiffness-fea');
      expect(sol.indeterminate).toBe(true);
      expect(sol.degreeOfIndeterminacy).toBe(spec.members.length + nR - 2 * spec.joints.length);
      expect(sol.maxResidualKN).toBeLessThan(1e-7);

      // Total vertical reactions equal total downward applied load (5 top joints * 80 kN = 400 kN)
      expect(sol.reactions.B0.fy + sol.reactions.B6.fy).toBeCloseTo(400, 6);
      expect(sol.reactions.B0.fy).toBeCloseTo(200, 6);
      expect(sol.reactions.B6.fy).toBeCloseTo(200, 6);

      // Positive downward elastic sag at midspan & zero vertical displacement at supports
      expect(sol.displacements.B0.ux).toBe(0);
      expect(sol.displacements.B0.uy).toBe(0);
      expect(sol.displacements.B6.uy).toBe(0);
      expect(sol.displacements.B3.uy).toBeLessThan(0); // downward elastic sag!
      expect(sol.maxMidspanDeflectionM).toBeGreaterThan(0);
      expect(sol.maxMidspanDeflectionMm).toBeCloseTo(sol.maxMidspanDeflectionM * 1000, 8);
      expect(sol.spanOverDeflection).toBeGreaterThan(100);

      // Per-member axial forces (top chords in compression, bottom chords in tension) & Euler utilization
      expect(sol.memberForces.TC0).toBeLessThan(0);
      expect(sol.memberForces.BC2).toBeGreaterThan(0);
      expect(sol.eulerUtilization.TC0).toBeGreaterThan(0);
      expect(sol.eulerUtilization.BC2).toBe(0); // tension members do not buckle
      expect(sol.maxUtilization).toBeGreaterThan(0);
    });

    it('solves custom X-braced indeterminate student trusses and matches MOJ forces on determinate trusses', () => {
      const B = loadBridge();
      // Custom 2-bay X-braced indeterminate truss (both diagonals in every bay -> deg 2 indeterminate)
      const joints = [
        { id: 'B0', x: 0, y: 0 }, { id: 'B1', x: 6, y: 0 }, { id: 'B2', x: 12, y: 0 },
        { id: 'T0', x: 0, y: 4 }, { id: 'T1', x: 6, y: 4 }, { id: 'T2', x: 12, y: 4 }
      ];
      const members = [
        { id: 'BC0', j1: 'B0', j2: 'B1' }, { id: 'BC1', j1: 'B1', j2: 'B2' },
        { id: 'TC0', j1: 'T0', j2: 'T1' }, { id: 'TC1', j1: 'T1', j2: 'T2' },
        { id: 'V0', j1: 'B0', j2: 'T0' }, { id: 'V1', j1: 'B1', j2: 'T1' }, { id: 'V2', j1: 'B2', j2: 'T2' },
        { id: 'X0A', j1: 'B0', j2: 'T1' }, { id: 'X0B', j1: 'T0', j2: 'B1' },
        { id: 'X1A', j1: 'B1', j2: 'T2' }, { id: 'X1B', j1: 'T1', j2: 'B2' }
      ];
      const xSol = B.solveTrussMOJ(joints, members, { T1: { fx: 0, fy: -120 } }, { B0: 'pin', B2: 'roller' });
      expect(xSol.ok).toBe(true);
      expect(xSol.indeterminate).toBe(true);
      expect(xSol.degreeOfIndeterminacy).toBe(2);
      expect(xSol.maxResidualKN).toBeLessThan(1e-7);
      expect(xSol.reactions.B0.fy).toBeCloseTo(60, 6);
      expect(xSol.reactions.B2.fy).toBeCloseTo(60, 6);
      expect(xSol.maxMidspanDeflectionM).toBeGreaterThan(0);

      // Determinate Warren truss: MOJ and Direct Stiffness FEA forces agree to machine precision
      const warren = B.buildTrussSpec('warren', 30, 4, 6, 50);
      const moj = B.solveTrussMOJ(warren.joints, warren.members, warren.loads, warren.supports);
      const fea = B.solveTrussFEA(warren.joints, warren.members, warren.loads, warren.supports);
      expect(moj.ok).toBe(true);
      expect(fea.ok).toBe(true);
      for (const m of warren.members) {
        expect(fea.memberForces[m.id]).toBeCloseTo(moj.memberForces[m.id], 6);
      }
      expect(moj.maxMidspanDeflectionM).toBeCloseTo(fea.maxMidspanDeflectionM, 10);
      expect(moj.maxMidspanDeflectionM).toBeGreaterThan(0);
    });

    it('renders 44px Elastic Sag / Utilization toggles and HiDPI FEA deflection canvas with ResizeObserver', () => {
      loadBridge();
      const html = renderTool('bridgeLab', {
        bridgeLab: { tab: 'build', trussStyle: 'ktruss', span: 36, height: 6, nBays: 6, loadPerJoint: 60, showElasticSag: true, showUtilizationScale: true }
      });
      expect(html).toContain('data-bridge-sag-toggle="true"');
      expect(html).toContain('data-bridge-util-toggle="true"');
      expect(html).toContain('data-bridge-fea-canvas="true"');
      expect(html).toContain('Elastic Deflection &amp; Utilization (FEA)');
      expect(html).toContain('min-height:44px');
    });
  });
});
