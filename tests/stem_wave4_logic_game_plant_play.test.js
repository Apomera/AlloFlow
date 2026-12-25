// Wave 4 Sim-Craft-B verification suite:
// 1. Logic Lab: Sequential & Multi-Gate Digital Breadboard (Half Adder, Full Adder, 2:1 Mux,
//    SR NAND Latch set/hold/reset + race oscillation detection, Master-Slave D Flip-Flop,
//    4-bit Ripple Counter counting 0..F with 7-Segment hex readout, wireable node editing,
//    timing diagram history, themeMode: 'native', and DPR/step-timer drawTt hygiene).
// 2. Game Studio: Real-Time 60fps Fixed-Timestep Engine (parabolic jump arc, coyote time,
//    variable jump height, sub-tile AABB collision, coin/flag victory), iterative BFS floodFill
//    on large grids (no recursion stack overflow), and HiDPI/ResizeObserver GsPlayFxOverlay.
// 3. Companion Planting Lab: 3-Layer Soil-N/OM multi-year depletion vs legume/compost recovery,
//    Canopy LAI Beer-Lambert PAR shading & evaporation suppression, Holling Type II saturating
//    predator-prey IPM dynamics, DPR + ResizeObserver across all 4 Canvas2D viewports, and
//    PBR Rhizosphere-to-Canopy 3D diorama with pink Rhizobium nodules & climbing bean vines.
// 4. PlayLab: Exponential sprint acceleration v(t) = vmax(1 - e^-t/tau), curvature-limited
//    cornering deceleration v <= sqrt(mu*g*R), 3D parabolic pass ballistics z(t) = z0 + vz0*t - 0.5*g*t^2
//    with defender jump-reach interception height check, and elevation/sprint telemetry canvas.
import { describe, expect, it, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const readSrc = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');

afterEach(() => {
  vi.restoreAllMocks();
});

// ═══════════════════════════════════════════════════════════════
// 1. LOGIC LAB — Sequential & Multi-Gate Digital Breadboard
// ═══════════════════════════════════════════════════════════════
describe('Logic Lab Wave 4: Digital Breadboard, Sequential Logic & DPR/rAF fixes', () => {
  it('registers themeMode native, exposes _breadboard / __alloLogicBreadboard, and ships all 6 starter templates', () => {
    resetStemLab();
    const cfg = loadTool('stem_lab/stem_tool_logiclab.js', 'logicLab');
    expect(cfg.themeMode).toBe('native');
    const BB = cfg._breadboard;
    expect(BB).toBeTruthy();
    expect(window.__alloLogicBreadboard).toBe(BB);
    expect(BB.TEMPLATE_ORDER).toEqual([
      'half_adder', 'full_adder', 'mux_2to1', 'sr_nand_latch', 'd_flipflop', 'ripple_counter_4bit'
    ]);
    for (const tid of BB.TEMPLATE_ORDER) {
      const c = BB.createCircuit(tid);
      expect(c.nodes.length).toBeGreaterThanOrEqual(6);
      expect(c.history.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('simulates Half Adder and Full Adder across all binary input combinations with δ = 1 tick delay', () => {
    resetStemLab();
    const BB = loadTool('stem_lab/stem_tool_logiclab.js', 'logicLab')._breadboard;

    // Half Adder: 4 input combinations
    for (let a = 0; a <= 1; a++) {
      for (let b = 0; b <= 1; b++) {
        let c = BB.createCircuit('half_adder');
        c = BB.setInput(c, 'A', a);
        c = BB.setInput(c, 'B', b);
        c = BB.runUntilSettled(c, 12);
        expect(c.settled).toBe(true);
        const out = BB.readOutputs(c);
        expect(out.LED_SUM).toBe(a ^ b);
        expect(out.LED_CARRY).toBe(a & b);
        expect(out.DISP).toBe(String(a + b));
      }
    }

    // Full Adder: all 8 input combinations (A + B + Cin = 0..3)
    for (let a = 0; a <= 1; a++) {
      for (let b = 0; b <= 1; b++) {
        for (let cin = 0; cin <= 1; cin++) {
          let c = BB.createCircuit('full_adder');
          c = BB.setInput(c, 'A', a);
          c = BB.setInput(c, 'B', b);
          c = BB.setInput(c, 'CIN', cin);
          c = BB.runUntilSettled(c, 16);
          expect(c.settled).toBe(true);
          const sum = a + b + cin;
          const out = BB.readOutputs(c);
          expect(out.LED_SUM).toBe(sum & 1);
          expect(out.LED_COUT).toBe((sum >> 1) & 1);
          expect(out.DISP).toBe(String(sum));
        }
      }
    }
  });

  it('simulates 2:1 Mux routing and SR NAND Latch Set / Hold / Reset + race oscillation detection', () => {
    resetStemLab();
    const BB = loadTool('stem_lab/stem_tool_logiclab.js', 'logicLab')._breadboard;

    // 2:1 Mux selects D0 when SEL=0 and D1 when SEL=1
    let mux = BB.createCircuit('mux_2to1');
    mux = BB.setInput(BB.setInput(BB.setInput(mux, 'D0', 1), 'D1', 0), 'SEL', 0);
    mux = BB.runUntilSettled(mux, 12);
    expect(BB.readOutputs(mux).LED_Y).toBe(1);
    mux = BB.setInput(mux, 'SEL', 1);
    mux = BB.runUntilSettled(mux, 12);
    expect(BB.readOutputs(mux).LED_Y).toBe(0);

    // SR NAND Latch: active-low Set (S_N=0,R_N=1), Hold (1,1), Reset (1,0), Hold (1,1)
    let sr = BB.createCircuit('sr_nand_latch');
    sr = BB.setInput(BB.setInput(sr, 'S_N', 1), 'R_N', 0); // Reset
    sr = BB.runUntilSettled(sr, 12);
    expect(sr.settled).toBe(true);
    expect(BB.readOutputs(sr)).toMatchObject({ Q: 0, QN: 1, LED_Q: 0, LED_QN: 1 });

    sr = BB.setInput(sr, 'R_N', 1); // Hold (1,1) keeps Q=0
    sr = BB.runUntilSettled(sr, 12);
    expect(BB.readOutputs(sr)).toMatchObject({ Q: 0, QN: 1 });

    sr = BB.setInput(sr, 'S_N', 0); // Set (0,1) -> Q=1, QN=0
    sr = BB.runUntilSettled(sr, 12);
    expect(BB.readOutputs(sr)).toMatchObject({ Q: 1, QN: 0, LED_Q: 1, LED_QN: 0 });

    sr = BB.setInput(sr, 'S_N', 1); // Hold (1,1) remembers Q=1!
    sr = BB.runUntilSettled(sr, 12);
    expect(BB.readOutputs(sr)).toMatchObject({ Q: 1, QN: 0 });

    // Race oscillation detection: forbidden S_N=0, R_N=0 then simultaneous release to 1,1
    sr = BB.setInput(BB.setInput(sr, 'S_N', 0), 'R_N', 0);
    sr = BB.runUntilSettled(sr, 12);
    expect(BB.readOutputs(sr)).toMatchObject({ Q: 1, QN: 1 });
    sr = BB.setInput(BB.setInput(sr, 'S_N', 1), 'R_N', 1);
    sr = BB.runUntilSettled(sr, 16);
    expect(sr.oscillating).toBe(true);
    expect(sr.oscPeriod).toBe(2);
    expect(sr.oscNodes).toContain('Q');
    expect(sr.oscNodes).toContain('QN');
  });

  it('simulates Master-Slave D Flip-Flop edge capture and 4-bit Ripple Counter counting 0..F on 7-Segment display', () => {
    resetStemLab();
    const BB = loadTool('stem_lab/stem_tool_logiclab.js', 'logicLab')._breadboard;

    // Master-Slave D Flip-Flop: captures D on rising edge CLK 0->1, ignores D changes while CLK=1
    let dff = BB.createCircuit('d_flipflop');
    dff = BB.setInput(dff, 'D', 1);
    dff = BB.runUntilSettled(dff, 12);
    expect(BB.readOutputs(dff).LED_Q).toBe(0); // CLK still 0: Q must not change yet!

    dff = BB.setInput(dff, 'CLK', 1); // Rising edge -> Q latches 1
    dff = BB.runUntilSettled(dff, 12);
    expect(BB.readOutputs(dff).LED_Q).toBe(1);

    dff = BB.setInput(dff, 'D', 0); // D changes while CLK=1 -> Q stays locked at 1!
    dff = BB.runUntilSettled(dff, 12);
    expect(BB.readOutputs(dff).LED_Q).toBe(1);

    dff = BB.setInput(dff, 'CLK', 0); // Falling edge -> Master loads D=0, Slave still holds Q=1
    dff = BB.runUntilSettled(dff, 12);
    expect(BB.readOutputs(dff).LED_Q).toBe(1);

    dff = BB.setInput(dff, 'CLK', 1); // Next rising edge -> Q latches 0
    dff = BB.runUntilSettled(dff, 12);
    expect(BB.readOutputs(dff).LED_Q).toBe(0);

    // 4-bit Ripple Counter: 16 clock pulses count 0,1,2,...,9,A,B,C,D,E,F,0 cleanly!
    let rc = BB.createCircuit('ripple_counter_4bit');
    const hexSeq = [];
    for (let step = 0; step < 16; step++) {
      hexSeq.push(BB.readOutputs(rc).DISP);
      rc = BB.pulseClock(rc, 14);
    }
    expect(hexSeq.join('')).toBe('0123456789ABCDEF');
    expect(BB.readOutputs(rc).DISP).toBe('0'); // wrapped cleanly back to 0

    // Wireable node editing: add a custom NOT gate & LED and wire them to an input
    let custom = BB.createCircuit('half_adder');
    custom = BB.addNode(custom, { id: 'INV_A', type: 'NOT', label: '!A' });
    custom = BB.addNode(custom, { id: 'LED_INV', type: 'LED', label: 'OUT' });
    custom = BB.connectWire(custom, 'A', 'INV_A', 0);
    custom = BB.connectWire(custom, 'INV_A', 'LED_INV', 0);
    custom = BB.setInput(custom, 'A', 1);
    custom = BB.runUntilSettled(custom, 10);
    expect(BB.readOutputs(custom).LED_INV).toBe(0);
    custom = BB.setInput(custom, 'A', 0);
    custom = BB.runUntilSettled(custom, 10);
    expect(BB.readOutputs(custom).LED_INV).toBe(1);
  });

  it('renders Digital Breadboard workspace and removes hardcoded W*2 and 60fps idle drawTt loop', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_logiclab.js', 'logicLab');
    const html = renderTool('logicLab', { logicLab: { mode: 'gates', gatesSubMode: 'breadboard' } });
    expect(html).toContain('data-ll-breadboard="sr_nand_latch"');
    expect(html).toContain('data-ll-bb-timing="true"');
    expect(html).toContain('Digital Breadboard');
    const src = readSrc('stem_lab/stem_tool_logiclab.js');
    expect(src).not.toContain('cvEl.width = W * 2; cvEl.height = H * 2;');
    expect(src).toContain('window.devicePixelRatio');
    expect(src).toContain('document.hidden');
  });
});

// ═══════════════════════════════════════════════════════════════
// 2. GAME STUDIO — 60fps Real-Time Physics, Iterative BFS floodFill & DPR FX
// ═══════════════════════════════════════════════════════════════
describe('Game Studio Wave 4: 60fps Real-Time Engine, Iterative floodFill & DPR FX Overlay', () => {
  it('executes smooth 60fps parabolic jump arc, coyote time, variable jump height, and AABB collision', () => {
    resetStemLab();
    const cfg = loadTool('stem_lab/stem_tool_gamestudio.js', 'gameStudio');
    const RT = cfg._realtime;
    expect(RT).toBeTruthy();
    expect(window.__alloGameStudioRealtime).toBe(RT);
    expect(RT.FIXED_DT).toBeCloseTo(1 / 60, 8);

    // Build flat platform floor at y=8 with player at (2,7), coin at (4,5), flag at (6,7)
    const tiles = { '2,7': 'player', '4,5': 'coin', '6,7': 'flag' };
    for (let x = 0; x < 12; x++) tiles[x + ',8'] = 'platform';

    // Full-hold jump arc vs short-tap variable jump height
    const full = RT.createState(tiles, 12, 10, { gravity: true });
    RT.step(full, {}, RT.FIXED_DT); // settle on ground
    expect(full.onGround).toBe(true);
    let minYFull = full.y;
    for (let f = 0; f < 40; f++) {
      RT.step(full, { jump: true, right: true }, RT.FIXED_DT);
      if (full.y < minYFull) minYFull = full.y;
    }

    const shortHop = RT.createState(tiles, 12, 10, { gravity: true });
    RT.step(shortHop, {}, RT.FIXED_DT);
    let minYShort = shortHop.y;
    for (let f = 0; f < 40; f++) {
      // Hold jump for only 4 frames then release -> variable jump cut!
      RT.step(shortHop, { jump: f < 4, right: true }, RT.FIXED_DT);
      if (shortHop.y < minYShort) minYShort = shortHop.y;
    }
    expect(minYFull, 'full jump reaches significantly higher apex (smaller y)').toBeLessThan(minYShort - 0.6);
    expect(full.x, 'horizontal motion carried player rightward during parabolic arc').toBeGreaterThan(4.5);

    // Coyote time: step off ledge (gap at x=3..5), still able to jump 3 frames after leaving floor
    const ledgeTiles = { '2,7': 'player', '1,8': 'platform', '2,8': 'platform' };
    const coy = RT.createState(ledgeTiles, 10, 10, { gravity: true });
    RT.step(coy, {}, RT.FIXED_DT);
    expect(coy.onGround).toBe(true);
    // Walk right off the ledge until airborne
    let stepsOff = 0;
    while (coy.onGround && stepsOff < 40) {
      RT.step(coy, { right: true }, RT.FIXED_DT);
      stepsOff++;
    }
    expect(coy.onGround).toBe(false);
    expect(coy.coyoteTimer).toBeGreaterThan(0);
    // Press jump 2 frames after walking off ledge -> coyote jump fires!
    RT.step(coy, { right: true }, RT.FIXED_DT);
    RT.step(coy, { right: true, jump: true }, RT.FIXED_DT);
    expect(coy.vy).toBeLessThan(-8);
  });

  it('iterative BFS floodFill fills a 120x120 (14,400-cell) grid without stack overflow', () => {
    resetStemLab();
    const cfg = loadTool('stem_lab/stem_tool_gamestudio.js', 'gameStudio');
    const fill = cfg._floodFill;
    expect(typeof fill).toBe('function');
    const grid = {};
    fill(grid, 0, 0, 'empty', 'grass', 120, 120);
    expect(Object.keys(grid).length).toBe(14400);
    expect(grid['0,0']).toBe('grass');
    expect(grid['119,119']).toBe('grass');
  });

  it('renders Real-Time 60fps mode toggle and upgrades GsPlayFxOverlay to clamped DPR + ResizeObserver', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_gamestudio.js', 'gameStudio');
    const html = renderTool('gameStudio', { gameStudio: { tab: 'play', playEngineMode: 'realtime', gameType: 'platformer', tiles: { '1,5': 'player', '1,6': 'platform', '4,5': 'flag' } } });
    expect(html).toContain('data-gs-realtime-stage="true"');
    expect(html).toContain('data-gs-realtime-canvas="true"');
    expect(html).toContain('Fullscreen Playtest');
    const src = readSrc('stem_lab/stem_tool_gamestudio.js');
    expect(src).toContain('window.devicePixelRatio');
    expect(src).toContain('new ResizeObserver');
  });
});

// ═══════════════════════════════════════════════════════════════
// 3. COMPANION PLANTING — 3-Layer Soil-N, Canopy LAI/PAR, Holling II IPM & DPR/PBR
// ═══════════════════════════════════════════════════════════════
describe('Companion Planting Wave 4: Soil-N Pool, Canopy PAR, Holling Type II IPM & HiDPI/PBR', () => {
  it('models multi-year Soil-N monoculture depletion vs legume fixation + compost recovery', () => {
    resetStemLab();
    const cfg = loadTool('stem_lab/stem_tool_companionplanting.js', 'companionPlanting');
    const M = cfg._agroModel;
    expect(M).toBeTruthy();
    expect(window.__alloCompanionAgroModel).toBe(M);

    const mono = M.simulateMultiYearSoilN(6, { heavyFeeders: 0.95, legumeShare: 0, mulchShare: 0, compostRate: 0, tillage: 0.8 });
    const poly = M.simulateMultiYearSoilN(6, { heavyFeeders: 0.4, legumeShare: 0.35, mulchShare: 0.35, compostRate: 0.85, tillage: 0.2 });
    expect(mono[6].mineralN).toBeLessThan(mono[0].mineralN);
    expect(mono[6].totalOM).toBeLessThan(mono[0].totalOM);
    expect(poly[6].mineralN).toBeGreaterThan(mono[6].mineralN * 1.5);
    expect(poly[6].totalOM).toBeGreaterThan(mono[6].totalOM);
    expect(poly[6].yieldFactor).toBeGreaterThan(mono[6].yieldFactor);
  });

  it('models Beer-Lambert canopy LAI understory PAR shading and living-mulch evaporation suppression', () => {
    resetStemLab();
    const M = loadTool('stem_lab/stem_tool_companionplanting.js', 'companionPlanting')._agroModel;
    const bare = M.computeCanopyMicroclimate([], { organicMatter: 2.0 });
    const sisters = M.computeCanopyMicroclimate([
      { plantId: 'corn', growthFrac: 0.95 }, { plantId: 'corn', growthFrac: 0.95 },
      { plantId: 'corn', growthFrac: 0.95 }, { plantId: 'corn', growthFrac: 0.95 },
      { plantId: 'beans', growthFrac: 0.9 }, { plantId: 'beans', growthFrac: 0.9 },
      { plantId: 'squash', growthFrac: 0.95 }, { plantId: 'squash', growthFrac: 0.95 },
      { plantId: 'squash', growthFrac: 0.95 }, { plantId: 'squash', growthFrac: 0.95 }
    ], { organicMatter: 4.5 });

    expect(bare.totalLAI).toBe(0);
    expect(bare.parTransmittance).toBe(1);
    expect(sisters.totalLAI).toBeGreaterThan(1.2);
    expect(sisters.understoryPAR).toBeLessThan(bare.understoryPAR);
    expect(sisters.soilEvapMm).toBeLessThan(bare.soilEvapMm);
    expect(sisters.waterSavedPct).toBeGreaterThan(20);
  });

  it('models Holling Type II predator-prey satiation (sub-linear intake ceiling 1/h)', () => {
    resetStemLab();
    const M = loadTool('stem_lab/stem_tool_companionplanting.js', 'companionPlanting')._agroModel;
    const a = 0.055, h = 0.35;
    const rLow = M.hollingTypeIIRate(5, a, h);
    const rMid = M.hollingTypeIIRate(40, a, h);
    const rHigh = M.hollingTypeIIRate(500, a, h);
    const ceiling = 1 / h;

    // Monotonic concave saturation approaching 1/h
    expect(rLow).toBeLessThan(rMid);
    expect(rMid).toBeLessThan(rHigh);
    expect(rHigh).toBeLessThan(ceiling);
    expect(rHigh).toBeGreaterThan(ceiling * 0.85);
    // Nonlinearity: 100x pest density yields far less than 100x intake
    expect(rHigh / rLow).toBeLessThan(15);

    const stepOut = M.stepHollingIPM({ pests: 40, predators: 6, day: 0 }, { attackRate: a, handlingTime: h });
    expect(stepOut.satiationPct).toBeGreaterThan(20);
    expect(stepOut.satiationPct).toBeLessThan(100);
    expect(stepOut.consumed).toBeGreaterThan(0);
  });

  it('upgrades all 4 Canvas2D viewports to clamped DPR + ResizeObserver and PBR 3D Rhizobium diorama', () => {
    const src = readSrc('stem_lab/stem_tool_companionplanting.js');
    expect(src).toContain('function cpCanvasDpr()');
    expect(src).toContain('window.devicePixelRatio');
    expect(src).not.toContain('canvasEl.width = canvasEl.offsetWidth * 2');
    expect(src).not.toContain('mcvEl.width = mcvEl.offsetWidth * 2');
    expect(src).not.toContain('cvEl.width = cvEl.offsetWidth * 2');
    expect(src).toContain('Pink Rhizobium nodules');
    expect(src).toContain('0xf472b6'); // pink leghemoglobin nodules
    expect(src).toContain('vineCurve'); // helical climbing bean vines around corn stalks
    expect(src).toContain('shadeDisc'); // broad squash living-mulch shade casting
  });
});

// ═══════════════════════════════════════════════════════════════
// 4. PLAYLAB — Exponential Sprint Kinematics, Cornering Cuts & 3D Parabolic Ballistics
// ═══════════════════════════════════════════════════════════════
describe('PlayLab Wave 4: Sprint Acceleration, Cornering Deceleration & 3D Parabolic Pass Ballistics', () => {
  it('computes exponential sprint acceleration v(t) = vmax(1 - e^-t/tau) and curvature-limited cornering cuts', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_playlab.js', 'playlab');
    const M = window.StemLab.PlayLabModel;
    expect(typeof M.sprintKinematics).toBe('function');
    expect(typeof M.parabolicBallistics).toBe('function');

    // Straight 20-yard go route: takes strictly longer than instant-teleport 20 / vmax due to accel ramp
    const straight = M.sprintKinematics([{ x: 35, y: 20 }, { x: 55, y: 20 }], 8.5);
    expect(straight.routeYd).toBeCloseTo(20, 6);
    expect(straight.cuts.length).toBe(0);
    expect(straight.routeT).toBeGreaterThan(straight.baselineT + 0.4);
    expect(straight.pointAt(0).speedYd).toBe(0);
    expect(straight.pointAt(1.5).speedYd).toBeGreaterThan(6.5);
    expect(straight.pointAt(straight.routeT).x).toBeCloseTo(55, 2);

    // Same 20-yard total length with a sharp 90-degree out-cut decelerates at vertex -> strictly slower than straight!
    const sharpCut = M.sprintKinematics([{ x: 35, y: 20 }, { x: 45, y: 20 }, { x: 45, y: 10 }], 8.5);
    expect(sharpCut.routeYd).toBeCloseTo(20, 6);
    expect(sharpCut.cuts.length).toBe(1);
    expect(sharpCut.cuts[0].angleDeg).toBeCloseTo(90, 1);
    expect(sharpCut.cuts[0].vLimitYd).toBeLessThan(8.5);
    expect(sharpCut.routeT).toBeGreaterThan(straight.routeT);
  });

  it('solves 3D parabolic pass ballistics z(t) = z0 + vz0*t - 0.5*g*t^2 and distinguishes bullet interception vs touch lob clearance', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_playlab.js', 'playlab');
    const M = window.StemLab.PlayLabModel;

    const qb = { x: 30, y: 26.6 };
    const spot = { x: 48, y: 26.6 }; // 18-yard seam throw
    const bullet = M.parabolicBallistics(qb, spot, { loft: 'bullet' });
    const lob = M.parabolicBallistics(qb, spot, { loft: 'lob' });

    // Exact boundary heights z(0) = z0, z(flight) = zCatch, and parabolic apex > z0
    expect(bullet.zAt(0)).toBeCloseTo(bullet.z0M, 4);
    expect(bullet.zAt(bullet.flight)).toBeCloseTo(bullet.zCatchM, 2);
    expect(lob.zAt(0)).toBeCloseTo(lob.z0M, 4);
    expect(lob.zAt(lob.flight)).toBeCloseTo(lob.zCatchM, 2);
    expect(lob.apexM).toBeGreaterThan(bullet.apexM + 1.0);
    expect(lob.flight).toBeGreaterThan(bullet.flight);

    // Place an underneath hook linebacker directly in the passing lane at x=36 (6 yd from QB, 12 yd short of catch):
    // Bullet pass stays below jump reach (2.95 m) at x=36 -> swatted/intercepted!
    // Touch lob arcs high over x=36 (>4 m) and arrives before the LB can close 12 yd -> clears!
    const lb = [{ id: 'MLB', role: 'LB', x: 36, y: 26.6, mode: 'zone', zoneName: 'Hook' }];
    const off = [{ id: 'QB', role: 'QB', x: 30, y: 26.6, route: [{ x: 30, y: 26.6 }] }];
    const intBullet = bullet.evalInterception(lb, 1.0, off, 3.5);
    const intLob = lob.evalInterception(lb, 1.0, off, 3.5);
    expect(intBullet.intercepted).toBe(true);
    expect(intBullet.threat.ballHeightM).toBeLessThanOrEqual(bullet.jumpReachM);
    expect(intLob.intercepted).toBe(false);
    expect(intLob.clearanceAtMidM).toBeGreaterThan(1.0);

    // Full kinematics mode inside simulate() wires sprint routeT + ballistic flight + frameAt zM
    const kSim = M.simulate({ playId: 'slant', coverageId: 'cover1', targetId: 'SLOT', kinematics: true });
    expect(kSim.read.routeT).toBeCloseTo(kSim.read.kinematics.routeT, 6);
    expect(kSim.read.flight).toBeCloseTo(kSim.read.ballistics.flight, 6);
    const midFrame = M.frameAt(kSim, kSim.read.release + kSim.read.flight * 0.5);
    expect(midFrame.ball.zM).toBeGreaterThan(1.8);
  });
});
