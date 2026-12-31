// ═══════════════════════════════════════════════════════════════════════
// stem_tool_arccity.js — Arc City (Phase 1: Line District → Arc Heights)
// ═══════════════════════════════════════════════════════════════════════
// A cooperative, turn-based math game where THE FUNCTION IS THE WEAPON.
// You author a function whose light-beam threads gates, clears walls, and
// reaches dark "nodes" to re-light a neon city. Full design: docs/arc_city_design.md.
// CURRENT IMPLEMENTATION (2026-07-22): 13 campaign levels, seven function
// families, transformations, the adaptive Gauntlet, teacher summaries, versioned
// save state, and Circuit Clash (CPU/hot-seat) with an authoritative tactical SVG
// plus an optional lifecycle-managed Three.js peer projection.
//
// Phase 1 ships a 3-level progression across two function families:
//   L1 "First Light"   — line y=mx+b, slope-only (b locked: the isolation on-ramp)
//   L2 "Cross-Street"  — line y=mx+b, slope + intercept through a window
//   L3 "Clear the Wall"— parabola y=a(x-h)²+k, arc over a wall through a gate
// Worlds unlock on COMPLETION (design §5.1) — never on a "clean" solve, which
// protects productive failure. A proactive hint appears after repeated misses.
//
// Design invariants honored:
//   - Parameter-space aiming (sliders + buttons + arrow keys); NO mandatory drag.
//   - Orthographic SVG only (zero shear); no Three.js; no `new Function`
//     (every family is a typed lambda — sidesteps the eval gate).
//   - All state in ctx.toolData._arccity (no React hooks → no host hook-order
//     risk); render wrapped in try/catch returning a VISIBLE fallback (never null).
//   - Pure game logic is DOM-free and exported for the golden-master test.
// ═══════════════════════════════════════════════════════════════════════

(function () {
  'use strict';

  // ══════════════════════════════════════════════════════════════════════
  // PURE GAME LOGIC — no DOM, no window. Node-requirable for tests.
  // ══════════════════════════════════════════════════════════════════════

  var LEVELS = [
    {
      id: 'L1', title: 'First Light', family: 'line',
      world: { x0: 0, x1: 10, y0: 0, y1: 8 },
      walls: [], gates: [], node: { x: 8, y: 4, r: 0.5 }, dx: 0.05,
      paramOrder: ['m', 'b'],
      params: {
        m: { min: -1, max: 2, step: 0.05, default: 0.1, label: 'm  (slope — your aim)' },
        b: { min: 0, max: 8, step: 0.5, default: 0, locked: true, label: 'b  (start height — locked here)' }
      },
      hint: 'Tip: this beam starts at the origin (b is locked at 0). Raise the slope m until the beam climbs to meet the node.'
    },
    {
      id: 'L2', title: 'Cross-Street', family: 'line',
      world: { x0: 0, x1: 10, y0: 0, y1: 8 },
      walls: [], gates: [{ x: 4, lo: 3, hi: 5 }], node: { x: 9, y: 2, r: 0.5 }, dx: 0.05,
      paramOrder: ['m', 'b'],
      params: {
        m: { min: -1.5, max: 1.5, step: 0.05, default: 0, label: 'm  (slope)' },
        b: { min: 0, max: 8, step: 0.5, default: 1, label: 'b  (start height)' }
      },
      hint: 'Tip: a line has two knobs. Use b to set where the beam starts, and m to angle it down through the window and onto the node.'
    },
    {
      id: 'L3', title: 'Clear the Wall', family: 'parabola',
      world: { x0: 0, x1: 10, y0: 0, y1: 8 },
      walls: [{ x: 5, height: 4 }], gates: [{ x: 6.5, lo: 3.4, hi: 4.3 }], node: { x: 8, y: 0.5, r: 0.6 }, dx: 0.05,
      paramOrder: ['a', 'h', 'k'],
      params: {
        a: { min: -1.5, max: 1.5, step: 0.05, default: -0.2, label: 'a  (arc direction & tightness)' },
        h: { min: 0, max: 10, step: 0.25, default: 5, label: 'h  (vertex horizontal)' },
        k: { min: 0, max: 8, step: 0.25, default: 2, label: 'k  (vertex height)' }
      },
      hint: 'Tip: raise k so the arc clears the wall, then adjust a so the beam comes back down through the gate and onto the node.'
    },
    {
      id: 'L4', title: 'Switchback', family: 'absval',
      world: { x0: 0, x1: 10, y0: 0, y1: 8 },
      walls: [], gates: [{ x: 2, lo: 4, hi: 6 }, { x: 8, lo: 4, hi: 6 }], node: { x: 5, y: 1, r: 0.6 }, dx: 0.05,
      paramOrder: ['a', 'h', 'k'],
      params: {
        a: { min: 0, max: 2, step: 0.05, default: 0.5, label: 'a  (how steep the V bends)' },
        h: { min: 0, max: 10, step: 0.25, default: 5, label: 'h  (vertex horizontal)' },
        k: { min: 0, max: 8, step: 0.25, default: 3, label: 'k  (vertex height — bottom of the V)' }
      },
      hint: 'Tip: this beam bends into a sharp V. Lower the vertex height k down onto the node, then raise a until the V is steep enough that its two arms still pass through both high windows.'
    },
    {
      id: 'L5', title: 'Sine Boulevard', family: 'sine',
      world: { x0: 0, x1: 10, y0: 0, y1: 8 },
      // §3.1 refinement (high-school REACH, not 8th-grade core): the full 3-parameter
      // sine, made tractable. PERIOD snaps to whole numbers (b = 2π/P, P ∈ {4,5,6,8})
      // so the player thinks "one wave every N units"; PHASE c is authored by a
      // crest-grabber drag handle (drag a peak onto a window — phase is spatial, not a
      // number hunt); k (midline) is locked. ε is generous (windows ±0.45, node r 0.6).
      // Intended period 6 (b≈1.047), amplitude 2.5, phase 1.0: crests at x≈0.5 & 6.5,
      // trough at x≈3.5, ending in the trough node. Verified solvable + load-bearing
      // (27/1300 ≈ 2% on the authored grid) in arc_city_solvability.test.js.
      walls: [], gates: [{ x: 0.5, lo: 6.05, hi: 6.95 }, { x: 3.5, lo: 1.05, hi: 1.95 }, { x: 6.5, lo: 6.05, hi: 6.95 }], node: { x: 9.5, y: 1.5, r: 0.6 }, dx: 0.05,
      paramOrder: ['a', 'b', 'c', 'k'],
      params: {
        a: { min: 0.5, max: 3.5, step: 0.25, default: 1, label: 'a  (amplitude — how tall the wave)' },
        // b is authored as PERIOD: the slider snaps to b = 2π/P for whole-number P and
        // shows "one wave every N units" (asPeriod). 1.5708=P4, 1.2566=P5, 1.0472=P6, 0.7854=P8.
        b: { min: 0.7854, max: 1.5708, step: 0.05, snapValues: [1.5708, 1.2566, 1.0472, 0.7854], asPeriod: true, default: 1.5708, label: 'period  (one full wave every N units)' },
        c: { min: 0, max: 6, step: 0.25, default: 0, label: 'c  (phase — slides the wave sideways; drag a crest to set it)' },
        k: { min: 4, max: 4, step: 1, default: 4, locked: true, label: 'k  (midline — locked at 4)' }
      },
      hint: 'High-school reach: the full sine. Drag a crest (the glowing handle) onto a high window to set the phase, set the PERIOD so the next crest/trough lands on the other windows, and the amplitude a so it reaches them. Midline is locked at y = 4.'
    },
    {
      id: 'L6', title: 'Tilt Gates', family: 'parabola',
      world: { x0: 0, x1: 10, y0: 0, y1: 8 },
      walls: [],
      // Two gates demand OPPOSITE slopes (climbing +1.5, then descending -1.5).
      // A straight beam has one constant slope and cannot satisfy both; the slope
      // DIFFERENCE forces a concave-down arc (a < 0) of a specific curvature. So
      // the derivative is genuinely load-bearing — verified in
      // tests/arc_city_solvability.test.js: every grid win has a < 0 (the §13.2.4
      // forcing certificate). Intended solution ≈ a=-0.4, h=5, k=5.5.
      gates: [{ x: 3, lo: 2.5, hi: 4.5, slope: { value: 1.5, tol: 0.5 } }, { x: 7, lo: 2.5, hi: 4.5, slope: { value: -1.5, tol: 0.5 } }],
      node: { x: 8.5, y: 0.5, r: 0.6 }, dx: 0.05,
      paramOrder: ['a', 'h', 'k'],
      params: {
        a: { min: -1.5, max: 1.5, step: 0.05, default: -0.2, label: 'a  (arc direction & tightness)' },
        h: { min: 0, max: 10, step: 0.25, default: 5, label: 'h  (vertex horizontal)' },
        k: { min: 0, max: 8, step: 0.25, default: 2, label: 'k  (vertex height)' }
      },
      hint: 'Tip: two TILTED gates demand opposite angles — the beam must be CLIMBING through the first and DESCENDING through the second. A straight beam can’t do both; only an arc whose slope changes will thread them. Raise k to lift the arc, then set a so it bends from rising to falling between the gates.'
    },
    {
      id: 'L7', title: 'Exponent Reach', family: 'exp',
      world: { x0: 0, x1: 10, y0: 0, y1: 8 },
      // Five NARROW windows lie on a single decay curve y = k + a·e^(b·x). Five
      // points over-determine any 3-parameter family, so no line, V, or parabola
      // can thread them all — only an exponential, whose (y−k) ratio is constant,
      // rides the whole sequence down toward the floor it never crosses; the node
      // hugs that asymptote at the far right. Verified forcing certificate (only
      // exp wins) in tests/arc_city_solvability.test.js. Intended ≈ a=5, b=-0.4, k=1.
      walls: [],
      gates: [{ x: 1, lo: 4.2, hi: 4.5 }, { x: 3, lo: 2.36, hi: 2.66 }, { x: 5, lo: 1.53, hi: 1.83 }, { x: 7, lo: 1.15, hi: 1.45 }, { x: 9, lo: 1.0, hi: 1.3 }],
      node: { x: 9.5, y: 1.1, r: 0.4 }, dx: 0.05,
      paramOrder: ['a', 'b', 'k'],
      params: {
        a: { min: 3, max: 6, step: 0.25, default: 3, label: 'a  (starting height above the floor)' },
        b: { min: -0.6, max: -0.25, step: 0.025, default: -0.25, label: 'b  (decay rate — more negative drops faster)' },
        k: { min: 0.5, max: 1.0, step: 0.1, default: 1.0, label: 'k  (the floor / asymptote it approaches but never crosses — always below the node)' }
      },
      hint: 'Tip: this beam decays toward a floor (k) it never touches. The five narrow windows all sit on one decay curve — set the floor k, the start height a, and the decay rate b so the curve threads every window on its way down.'
    },
    {
      id: 'L8', title: 'Logarithm Heights', family: 'log',
      world: { x0: 0, x1: 10, y0: 0, y1: 8 },
      // SIX narrow windows lie on one logarithmic climb y = k + a·ln(x + c) — a
      // concave, ever-slowing rise. Six points over-determine any 3-parameter
      // family; no line, V, parabola, or EXPONENTIAL (opposite, convex curvature)
      // can thread them all — only a logarithm fits its own slowing climb, with
      // the node at the flat far-right end. Verified forcing certificate (only log
      // wins) in tests/arc_city_solvability.test.js. Intended ≈ a=2, c=1, k=1.
      // (Logs are above the 8th-grade core — a reach/enrichment level.)
      walls: [],
      gates: [{ x: 0.5, lo: 1.68, hi: 1.94 }, { x: 1, lo: 2.26, hi: 2.52 }, { x: 3, lo: 3.64, hi: 3.9 }, { x: 5, lo: 4.45, hi: 4.71 }, { x: 7, lo: 5.03, hi: 5.29 }, { x: 9, lo: 5.47, hi: 5.73 }],
      node: { x: 9.5, y: 5.7, r: 0.3 }, dx: 0.05,
      paramOrder: ['a', 'c', 'k'],
      params: {
        a: { min: 1.5, max: 3, step: 0.1, default: 1.5, label: 'a  (climb strength — how high it rises)' },
        c: { min: 0.5, max: 2, step: 0.1, default: 2, label: 'c  (shift — smaller = steeper early rise)' },
        k: { min: 0, max: 2, step: 0.1, default: 0, label: 'k  (vertical offset)' }
      },
      hint: 'Tip: a logarithm climbs fast at first, then slows — concave, the mirror of exponential GROWTH (not the decay you just saw). Six narrow windows sit on one such climb: set the climb strength a, the shift c, and the offset k so the slowing curve threads them all.'
    },
    {
      // ── L9: Cubic Switchback — the POLYNOMIAL (cubic) family, turning-point form. ──
      // y = a[x³/3 − ½(p+q)x² + p·q·x] + k. The player AUTHORS THE TURNING POINTS:
      // p = where the curve crests (local max), q = where it dips (local min), a =
      // steepness; k is fixed by the level. FIVE windows trace an asymmetric
      // up-crest-down-dip-up wiggle that ONLY a two-turning-point cubic can thread —
      // a line/V (≤1 kink), a parabola (1 turn), an exponential/logarithm (monotonic
      // curvature), and even a sine (the wiggle is asymmetric, not periodic) all fail.
      // Verified forcing certificate (only poly wins) in arc_city_solvability.test.js.
      // Intended ≈ a=0.12, p=2.5, q=6.5, k=4. (Cubics are above the 8th-grade core —
      // a reach/enrichment level, like the logarithm.)
      id: 'L9', title: 'Cubic Switchback', family: 'poly',
      world: { x0: 0, x1: 10, y0: 0, y1: 8 },
      walls: [],
      gates: [{ x: 1, lo: 5.11, hi: 5.79 }, { x: 2.5, lo: 5.79, hi: 6.47 }, { x: 4.5, lo: 5.15, hi: 5.82 }, { x: 6, lo: 4.56, hi: 5.24 }, { x: 8.5, lo: 5.79, hi: 6.47 }],
      node: { x: 9.4, y: 7.84, r: 0.34 }, dx: 0.05,
      paramOrder: ['a', 'p', 'q', 'k'],
      params: {
        a: { min: 0.06, max: 0.2, step: 0.01, default: 0.06, label: 'a  (steepness — how sharp the bends are)' },
        p: { min: 1.5, max: 3.5, step: 0.25, default: 1.5, label: 'p  (where it crests — the first turning point)' },
        q: { min: 5.5, max: 7.5, step: 0.25, default: 7.5, label: 'q  (where it dips — the second turning point)' },
        k: { min: 4, max: 4, step: 1, default: 4, locked: true, label: 'k  (vertical offset — fixed this level)' }
      },
      hint: 'Tip: a cubic has TWO turning points — it rises, crests, dips, then rises again. Place the crest p and the dip q under the windows, then set the steepness a so the wiggle threads them all on its way to the node.'
    },
    {
      // ── L10: The Gauntlet — adaptive, integrative capstone (design §11 boss world). ──
      // Not a function level itself: it SEQUENCES one challenge from every family
      // (line, parabola, V, sine, exponential, logarithm, cubic) in an order ADAPTED
      // to the player — the families they've practiced LEAST come first, surfaced out
      // loud (gauntletWhy). "Adaptive" = honest re-sequencing by demonstrated practice,
      // NOT a hidden difficulty knob (§9 integrity). Each stage reuses an already
      // forcing-certified level's geometry via a namespaced clone (id 'G-Lx'), so it
      // inherits that level's solvability proof — no new forcing risk. Re-light a node
      // with EVERY function type to finish. The stub geometry below is never played
      // directly (render always resolves to the current stage clone); it only keeps
      // LEVELS-iterating code (level bar, unlock chain) total.
      id: 'L10', title: 'The Gauntlet', family: 'gauntlet',
      stages: ['L1', 'L3', 'L4', 'L5', 'L7', 'L8', 'L9'],
      world: { x0: 0, x1: 10, y0: 0, y1: 8 }, walls: [], gates: [], node: { x: 5, y: 4, r: 0.5 }, dx: 0.05,
      paramOrder: [], params: {},
      hint: 'The Gauntlet: one challenge from each function family you have already solved, ordered to put your weakest first. Re-light a node with each to win. Solve more families on their own — exponential, logarithm, cubic — and a fresh run will include those too.'
    },
    {
      // ── Re-Target Yards (Transformations world, design §5 / HSF-BF.B.3). A new
      // GOAL TYPE: 'match' — overlay your curve onto a faint GHOST (a transformed
      // parent in the same family) instead of threading gates. No walls/gates; the
      // stub node is never adjudicated (classifyShot branches early on goal:'match').
      // L11 isolates TRANSLATION: a is locked, the player slides h & k onto the ghost.
      // Forcing certificate (basin small + load-bearing + default is a clear miss)
      // verified in arc_city_solvability.test.js. Unlocks once ≥4 families are solved.
      id: 'L11', title: 'Re-Target: Slide', family: 'parabola', goal: 'match',
      world: { x0: 0, x1: 10, y0: 0, y1: 8 }, walls: [], gates: [], node: { x: 5, y: 4, r: 0.5 }, dx: 0.05,
      ghost: { params: { a: 0.3, h: 5, k: 3 } }, matchTol: 0.3,
      paramOrder: ['a', 'h', 'k'],
      params: {
        a: { min: -1.5, max: 1.5, step: 0.05, default: 0.3, locked: true, label: 'a  (arc tightness — fixed this level)' },
        h: { min: 0, max: 10, step: 0.25, default: 2, label: 'h  (slide left/right)' },
        k: { min: 0, max: 8, step: 0.25, default: 1, label: 'k  (slide up/down)' }
      },
      hint: 'Re-target the ghost: it is the SAME parabola, just moved. Slide it into place — set h to shift left/right and k to shift up/down until your curve lies on top of the ghost. The arc tightness a is fixed this round.'
    },
    {
      // L12 adds REFLECTION + VERTICAL STRETCH: a is now free (and goes negative).
      id: 'L12', title: 'Re-Target: Flip & Stretch', family: 'parabola', goal: 'match',
      world: { x0: 0, x1: 10, y0: 0, y1: 8 }, walls: [], gates: [], node: { x: 5, y: 4, r: 0.5 }, dx: 0.05,
      ghost: { params: { a: -0.6, h: 5, k: 6 } }, matchTol: 0.35,
      paramOrder: ['a', 'h', 'k'],
      params: {
        a: { min: -1.5, max: 1.5, step: 0.05, default: 0.3, label: 'a  (flip with a negative sign; stretch with a bigger size)' },
        h: { min: 0, max: 10, step: 0.25, default: 5, label: 'h  (slide left/right)' },
        k: { min: 0, max: 8, step: 0.25, default: 3, label: 'k  (slide up/down)' }
      },
      hint: 'This ghost opens the other way and is stretched. Make a NEGATIVE to flip the curve over, then change its size to match the steepness, and slide h/k so it sits on the ghost.'
    },
    {
      // L13 moves to SINE so HORIZONTAL STRETCH (period, b) is honest — on a parabola
      // it would collapse into a (a·b²(x−h)²), so it's only taught here. k (midline)
      // is locked so the player must engage amplitude/period/phase, not slide vertically.
      id: 'L13', title: 'Re-Target: The Wave', family: 'sine', goal: 'match',
      world: { x0: 0, x1: 10, y0: 0, y1: 8 }, walls: [], gates: [], node: { x: 5, y: 4, r: 0.5 }, dx: 0.05,
      ghost: { params: { a: 2.5, b: 1.0472, c: 1, k: 4 } }, matchTol: 0.3,
      paramOrder: ['a', 'b', 'c', 'k'],
      params: {
        a: { min: 0.5, max: 3.5, step: 0.25, default: 1, label: 'a  (amplitude — how tall)' },
        b: { min: 0.7854, max: 1.5708, step: 0.05, snapValues: [1.5708, 1.2566, 1.0472, 0.7854], asPeriod: true, default: 1.5708, label: 'period  (stretch the wave wider/narrower)' },
        c: { min: 0, max: 6, step: 0.25, default: 0, label: 'c  (phase — slide the wave sideways)' },
        k: { min: 4, max: 4, step: 1, default: 4, locked: true, label: 'k  (midline — fixed this level)' }
      },
      hint: 'Re-target the wave. Set the amplitude a (height), the PERIOD (how wide each wave is — a stretch you can only make on a wave, not a parabola), and the phase c (slide sideways) until your wave overlays the ghost. The midline is fixed.'
    }
  ];

  function levelById(id) { for (var i = 0; i < LEVELS.length; i++) { if (LEVELS[i].id === id) return LEVELS[i]; } return LEVELS[0]; }
  function levelIndex(id) { for (var i = 0; i < LEVELS.length; i++) { if (LEVELS[i].id === id) return i; } return 0; }

  function round1(n) { return Math.round(n * 10) / 10; }
  // Format a value at the precision of its slider STEP, so the readout/equation/
  // aria never freeze while a sub-0.1-step param (e.g. exp's b, step 0.025) is
  // tuned. (round1 stayed at 1 decimal and collapsed distinct states to one string.)
  function fmtVal(val, step) { var s = String(step); var d = s.indexOf('.') >= 0 ? s.length - s.indexOf('.') - 1 : 0; return Number(val).toFixed(d); }

  // Family evaluators — the only "weapons" in Phase 1.
  function fnY(family, p, x) {
    if (family === 'line') return p.m * x + p.b;
    if (family === 'absval') return p.a * Math.abs(x - p.h) + p.k; // absolute value (vertex form)
    if (family === 'sine') return p.a * Math.sin(p.b * x + p.c) + p.k; // sine: amplitude/frequency/phase/midline
    if (family === 'exp') return p.k + p.a * Math.exp(p.b * x); // exponential: floor k + a·e^(b·x); b<0 decays toward k
    if (family === 'log') return p.k + p.a * Math.log(x + p.c); // logarithm: concave slow climb; c>0 keeps x+c>0 over the world
    // cubic in TURNING-POINT form: y'(x) = a(x−p)(x−q), so the curve has its two
    // turning points exactly at x = p and x = q (local max then local min for a>0).
    // Integrating: y = a[ x³/3 − ½(p+q)x² + p·q·x ] + k. The player authors the two
    // turn positions (p, q) and the steepness (a); k is fixed per level.
    if (family === 'poly') return p.a * (x * x * x / 3 - (p.p + p.q) / 2 * x * x + p.p * p.q * x) + p.k;
    return p.a * (x - p.h) * (x - p.h) + p.k; // parabola (vertex form)
  }

  // The structure each family teaches: the axis a parabola folds across, the midline
  // a wave oscillates about and how far its crest reaches, the floor or ceiling an
  // exponential approaches and never crosses, the two turning points a cubic author
  // places. Pure data with the labels baked, so every surface draws the same claim.
  // Caller owns the visibility gate — these are curve-derived, so showing them on a
  // hidden-preview tier would leak what that tier deliberately hides.
  function arcStructureGuides(level, params, tier, t) {
    t = t || function (k, d) { return d; };
    var out = [], fam = level.family, P = params, w = level.world;
    function inY(y) { return isFinite(y) && y >= w.y0 && y <= w.y1; }
    if ((fam === 'parabola' || fam === 'absval') && P.h >= w.x0 && P.h <= w.x1) {
      out.push({ kind: 'axis', name: 'axis-sym', x: P.h, label: 'x = ' + fmtVal(P.h, level.params.h.step) });
      // The practice tier already has a labelled vertex handle; a second marker there
      // would be two names for one point.
      if (tier !== 'practice' && inY(P.k)) out.push({ kind: 'vertex', name: 'vertex', x: P.h, y: P.k, label: t('arccity.guide_vertex', 'vertex') });
    } else if (fam === 'sine' && inY(P.k)) {
      out.push({ kind: 'midline', name: 'midline', y: P.k, label: t('arccity.guide_midline', 'midline') + ' y = ' + fmtVal(P.k, level.params.k.step) });
      if (inY(P.k + P.a)) out.push({ kind: 'amp', name: 'amp', y0: P.k, y1: P.k + P.a, label: 'a = ' + fmtVal(P.a, level.params.a.step) });
    } else if (fam === 'exp' && inY(P.k)) {
      out.push({
        kind: 'asymptote', name: 'asymptote', y: P.k, ceiling: P.a < 0,
        label: (P.a < 0 ? t('arccity.guide_ceiling', 'ceiling') : t('arccity.guide_floor', 'floor')) + ' y = ' + fmtVal(P.k, level.params.k.step) + ' \u2014 ' + t('arccity.guide_never_crossed', 'never crossed')
      });
    } else if (fam === 'poly') {
      [['p', P.p, t('arccity.guide_crest', 'crest')], ['q', P.q, t('arccity.guide_dip', 'dip')]].forEach(function (tp, ti) {
        var tx = tp[1], ty = fnY(fam, P, tx);
        if (tx < w.x0 || tx > w.x1 || !inY(ty)) return;
        out.push({ kind: 'turn', name: 'turn-' + tp[0], param: tp[0], x: tx, y: ty, index: ti, label: tp[2] + ' ' + tp[0] + '=' + fmtVal(tx, level.params[tp[0]].step) });
      });
    }
    return out;
  }

  // What a fired shot measured: the tangent you arrived at beside the one the gate
  // demanded, the worst disagreement with a match target, and how far short of the
  // node you finished. Every number here is READ OFF the adjudication result — none
  // of it is re-derived, so a drawn measurement can never contradict the sentence
  // the player is told. Caller passes only a shot that has actually been fired.
  function arcShotAnalysis(level, res, samples, isMatch, t) {
    t = t || function (k, d) { return d; };
    var out = [];
    if (res.result === 'slope' && res.obstacle && res.obstacle.slope && isFinite(res.yAt) && isFinite(res.slopeAt)) {
      out.push({
        kind: 'slope', x: res.at, y: res.yAt, dx: 0.9, actual: res.slopeAt, needed: res.obstacle.slope.value,
        labelYours: t('arccity.guide_yours', 'yours') + ' ' + round1(res.slopeAt),
        labelNeeds: t('arccity.guide_needs', 'needs') + ' ' + res.obstacle.slope.value
      });
    }
    if (isMatch && res.result === 'miss' && isFinite(res.matchWorstX) && isFinite(res.playerYAtWorst) && isFinite(res.ghostYAtWorst)) {
      out.push({
        kind: 'matchgap', x: res.matchWorstX, yPlayer: res.playerYAtWorst, yGhost: res.ghostYAtWorst,
        label: t('arccity.guide_off_by', 'off by') + ' ' + round1(res.matchErr)
      });
    }
    if (!isMatch && res.result === 'miss' && isFinite(res.nodeDist)) {
      // The closest the beam ever came to the node, measured on the same sample array
      // the adjudication used — so the drawn gap is the gap that was judged.
      var nearest = null, nbest = Infinity;
      for (var i = 0; i < samples.length; i++) {
        var dx = samples[i].x - level.node.x, dy = samples[i].y - level.node.y;
        if (!isFinite(dy)) continue;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < nbest) { nbest = d; nearest = samples[i]; }
      }
      if (nearest) {
        out.push({
          kind: 'missgap', from: { x: nearest.x, y: nearest.y }, to: { x: level.node.x, y: level.node.y },
          label: round1(res.nodeDist) + ' ' + t('arccity.units_short', 'units short')
        });
      }
    }
    return out;
  }

  // Numeric central-difference derivative f'(x) for slope-gates (§3.2): the SAME
  // analytic-style slope the gate checks, the tangent tick draws, and the SR
  // readout announces — never a crude adjacent-sample secant.
  function fPrime(family, p, x) {
    var e = 0.001;
    return (fnY(family, p, x + e) - fnY(family, p, x - e)) / (2 * e);
  }

  function defaultParams(level) {
    var o = {};
    for (var i = 0; i < level.paramOrder.length; i++) { var n = level.paramOrder[i]; o[n] = level.params[n].default; }
    return o;
  }

  // Rebuild a level's params from what a SAVED record claims, keeping only values
  // that are actually usable. Driven by paramOrder (the level's own declaration), so
  // a saved object that is empty, an array, or partly the wrong type can only ever
  // contribute the fields that survive — never the shape. Locked params always win,
  // matching the adjudication-layer clamp in classifyShot.
  function arcSafeParams(level, raw) {
    var src = (raw && typeof raw === 'object') ? raw : {};
    var out = {}, order = level.paramOrder || [], specs = level.params || {};
    for (var i = 0; i < order.length; i++) {
      var n = order[i], spec = specs[n] || {}, v = Number(src[n]);
      out[n] = (spec.locked || !isFinite(v)) ? spec.default : v;
    }
    return out;
  }

  function sampleCurve(level, params) {
    var pts = [];
    var n = Math.round((level.world.x1 - level.world.x0) / level.dx);
    for (var i = 0; i <= n; i++) {
      var x = level.world.x0 + i * level.dx;
      pts.push({ x: x, y: fnY(level.family, params, x) });
    }
    return pts;
  }

  // ── Transformations world (§5 "Re-Target"): the "match the ghost" goal. The
  // player overlays their curve onto a faint TARGET curve (a transformed parent in
  // the SAME family) by authoring h/k/a (and b/c on sine). Success = the curves
  // agree to within level.matchTol everywhere on the match domain (L∞, sampled on
  // the shared x-grid so there is no interpolation/aliasing). ──
  function normalizeForMatch(family, p) {
    // sine: a·sin(bx+c) ≡ −a·sin(bx + c+π). Fold a<0 into a positive amplitude so an
    // equivalent authoring (−a, c+π) is judged a MATCH, not a near-miss. Parabola
    // vertex form is unique → no normalization.
    if (family === 'sine' && p.a < 0) {
      var TAU = 2 * Math.PI;
      return Object.assign({}, p, { a: -p.a, c: ((p.c + Math.PI) % TAU + TAU) % TAU });
    }
    return p;
  }
  function classifyMatch(level, params) {
    var g = normalizeForMatch(level.family, Object.assign({}, level.ghost.params)); // defensive copy — never mutate the stored ghost
    var pp = normalizeForMatch(level.family, params);
    var dom = level.matchDomain || [level.world.x0, level.world.x1];
    var lo = Math.max(dom[0], level.world.x0), hi = Math.min(dom[1], level.world.x1);
    var n = Math.round((hi - lo) / level.dx);
    var maxGap = 0, worstX = null, pw = null, gw = null;
    for (var i = 0; i <= n; i++) {
      var x = lo + i * level.dx;
      var pe = fnY(level.family, pp, x), ge = fnY(level.family, g, x);
      if (!isFinite(pe) || !isFinite(ge)) { maxGap = Infinity; worstX = x; pw = pe; gw = ge; break; }
      var d = Math.abs(pe - ge);
      if (d > maxGap) { maxGap = d; worstX = x; pw = pe; gw = ge; }
    }
    return { result: maxGap <= level.matchTol ? 'hit' : 'miss', matchErr: maxGap, matchWorstX: worstX, playerYAtWorst: pw, ghostYAtWorst: gw, at: null, yAt: null, obstacle: null, nodeDist: null, killedAt: null };
  }

  // Adjudicate a shot. The beam travels left→right and dies at the first
  // obstacle (by x) it fails; otherwise we measure nearest approach to the node.
  function classifyShot(level, params) {
    // Enforce LOCKED params at the adjudication layer (the UI hides their sliders,
    // but a bypass must not soften the math or break a level's isolation). Pin each
    // locked param to its default — on a non-mutating copy, only if something differs.
    var lparams = level.params || {}, clamped = null;
    (level.paramOrder || []).forEach(function (n) {
      var sp = lparams[n];
      if (sp && sp.locked && params[n] !== sp.default) { if (!clamped) clamped = Object.assign({}, params); clamped[n] = sp.default; }
    });
    if (clamped) params = clamped;
    if (level.goal === 'match') return classifyMatch(level, params); // Transformations world
    function y(x) { return fnY(level.family, params, x); }
    var obstacles = [];
    (level.walls || []).forEach(function (w) { obstacles.push({ kind: 'wall', x: w.x, w: w }); });
    (level.gates || []).forEach(function (g) { obstacles.push({ kind: 'gate', x: g.x, g: g }); });
    obstacles.sort(function (a, b) { return a.x - b.x; });

    for (var i = 0; i < obstacles.length; i++) {
      var o = obstacles[i];
      var yo = y(o.x);
      if (o.kind === 'wall') {
        if (yo <= o.w.height) {
          return { result: 'wall', at: o.x, yAt: yo, obstacle: o.w, nodeDist: null, killedAt: { x: o.x, y: Math.max(0, Math.min(yo, o.w.height)) } };
        }
      } else {
        if (yo < o.g.lo || yo > o.g.hi) {
          return { result: 'gate', at: o.x, yAt: yo, obstacle: o.g, nodeDist: null, killedAt: { x: o.x, y: yo } };
        }
        if (o.g.slope) {
          var slopeAt = fPrime(level.family, params, o.x);
          if (Math.abs(slopeAt - o.g.slope.value) > o.g.slope.tol) {
            return { result: 'slope', at: o.x, yAt: yo, slopeAt: slopeAt, obstacle: o.g, nodeDist: null, killedAt: { x: o.x, y: yo } };
          }
        }
      }
    }

    var pts = sampleCurve(level, params);
    var best = Infinity;
    for (var j = 0; j < pts.length; j++) {
      var dx = pts[j].x - level.node.x, dy = pts[j].y - level.node.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d < best) best = d;
    }
    if (best <= level.node.r) return { result: 'hit', at: null, yAt: null, obstacle: null, nodeDist: best, killedAt: null };
    return { result: 'miss', at: null, yAt: null, obstacle: null, nodeDist: best, killedAt: null };
  }

  // ── Circuit Clash: deterministic turn-based battle rules. ──────────────────
  // Each lane reuses a forcing-certified level. classifyShot remains authoritative,
  // and both the accessible SVG and optional Three.js view consume the same samples.
  var ARC_STATE_VERSION = 2;
  var BATTLE_STATE_VERSION = 7;
  var BATTLE_LANE_IDS = ['L1', 'L3', 'L5'];
  var BATTLE_LANE_META = [
    { id: 'direct', title: 'Direct Circuit', short: 'Line', color: '#22d3ee', solution: { m: 0.5, b: 0 } },
    { id: 'arc', title: 'Arc Circuit', short: 'Parabola', color: '#f472b6', solution: { a: -0.5, h: 5, k: 5 } },
    { id: 'wave', title: 'Wave Circuit', short: 'Sine', color: '#facc15', solution: { a: 2.5, b: 1.0472, c: 1, k: 4 } }
  ];

  var BATTLE_ARENAS = {
    classic: {
      id: 'classic', title: 'Neon Basics',
      blurb: 'Line, parabola, and sine circuits from the Arc City foundations.',
      lanes: BATTLE_LANE_META.map(function (meta, index) { return Object.assign({ levelId: BATTLE_LANE_IDS[index] }, meta); })
    },
    remix: {
      id: 'remix', title: 'Function Remix',
      blurb: 'V-shape, exponential decay, and cubic switchback circuits.',
      lanes: [
        { levelId: 'L4', id: 'switchback', title: 'Switchback Circuit', short: 'V-shape', color: '#a78bfa', solution: { a: 1, h: 5, k: 1 } },
        { levelId: 'L7', id: 'decay', title: 'Decay Circuit', short: 'Exponential', color: '#34d399', solution: { a: 5, b: -0.4, k: 1 } },
        { levelId: 'L9', id: 'cubic', title: 'Cubic Circuit', short: 'Cubic', color: '#fb923c', solution: { a: 0.12, p: 2.5, q: 6.5, k: 4 } }
      ]
    }
  };

  function battleArena(id) {
    return BATTLE_ARENAS[id] || BATTLE_ARENAS.classic;
  }

  function battleLane(index, arenaId) {
    var arena = battleArena(arenaId);
    var i = Math.max(0, Math.min(arena.lanes.length - 1, Number(index) || 0));
    return levelById(arena.lanes[i].levelId);
  }

  function battleDrafts(arenaId) {
    var arena = battleArena(arenaId);
    return [0, 1].map(function () {
      return arena.lanes.map(function (lane) { return defaultParams(levelById(lane.levelId)); });
    });
  }

  function createBattleState(mode, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var arenaId = battleArena(opts.arena).id;
    return {
      schemaVersion: BATTLE_STATE_VERSION, mode: mode === 'hotseat' ? 'hotseat' : 'cpu',
      assist: opts.assist === 'challenge' ? 'challenge' : 'guided',
      trailRule: mode === 'hotseat' && opts.trailRule === 'walls' ? 'walls' : 'visual',
      weapon: ['standard', 'standard'],
      phaseCharges: mode === 'hotseat' && opts.trailRule === 'walls' ? [1, 1] : [0, 0],
      arena: arenaId,
      cpuLevel: opts.cpuLevel === 'practice' ? 'practice' : 'standard',
      status: 'playing', turn: 0, round: 1, winner: null,
      selectedLane: [0, 0], drafts: battleDrafts(arenaId),
      shields: [[true, true, true], [true, true, true]],
      trails: [], shots: 0, handoff: false, stats: [{ shots: 0, captures: 0 }, { shots: 0, captures: 0 }], replayIndex: 0,
      log: ['Circuit Clash ready. Player 1 begins. Choose an active circuit, shape the function, then fire.']
    };
  }

  function normalizeBattleState(raw) {
    var base = createBattleState(raw && raw.mode, raw || {});
    if (!raw || typeof raw !== 'object') return base;
    var out = Object.assign({}, base, raw, { schemaVersion: BATTLE_STATE_VERSION });
    out.assist = raw.assist === 'challenge' ? 'challenge' : 'guided';
    out.trailRule = out.mode === 'hotseat' && raw.trailRule === 'walls' ? 'walls' : 'visual';
    out.phaseCharges = [0, 1].map(function (seat) {
      if (out.trailRule !== 'walls') return 0;
      if (!raw.phaseCharges || raw.phaseCharges[seat] == null) return base.phaseCharges[seat];
      return Number(raw.phaseCharges[seat]) > 0 ? 1 : 0;
    });
    out.weapon = [0, 1].map(function (seat) {
      return out.trailRule === 'walls' && out.phaseCharges[seat] > 0 && raw.weapon && raw.weapon[seat] === 'phase' ? 'phase' : 'standard';
    });
    out.arena = battleArena(raw.arena).id;
    out.cpuLevel = raw.cpuLevel === 'practice' ? 'practice' : 'standard';
    out.selectedLane = [0, 1].map(function (seat) {
      var v = raw.selectedLane && raw.selectedLane[seat];
      return Math.max(0, Math.min(2, Number(v) || 0));
    });
    out.handoff = out.mode === 'hotseat' && out.status !== 'won' && raw.handoff === true;
    out.shields = [0, 1].map(function (seat) {
      return [0, 1, 2].map(function (lane) {
        return !(raw.shields && raw.shields[seat] && raw.shields[seat][lane] === false);
      });
    });
    var defaults = battleDrafts(out.arena);
    out.drafts = [0, 1].map(function (seat) {
      return [0, 1, 2].map(function (lane) {
        return Object.assign({}, defaults[seat][lane], raw.drafts && raw.drafts[seat] && raw.drafts[seat][lane]);
      });
    });
    // Keep only trails that are records. A saved file carrying `trails: [1, 2, 3]`
    // passed the array check and crashed the board when a number's missing `lane`
    // reached the lane-colour lookup. Every consumer already tolerates a record
    // with no samples (`trail.samples || []`), so the shape rule is "object", not
    // "object with samples" — the lane lookup itself is guarded separately.
    out.trails = (Array.isArray(raw.trails) ? raw.trails : [])
      .filter(function (trail) { return !!trail && typeof trail === 'object'; })
      .slice(-12);
    var maxReplayIndex = Math.max(0, out.trails.length - 1);
    var requestedReplayIndex = raw.replayIndex == null ? maxReplayIndex : Math.floor(Number(raw.replayIndex));
    out.replayIndex = isFinite(requestedReplayIndex) ? Math.max(0, Math.min(maxReplayIndex, requestedReplayIndex)) : maxReplayIndex;
    out.log = Array.isArray(raw.log) && raw.log.length ? raw.log.slice(-12) : base.log;
    out.stats = [0, 1].map(function (seat) {
      var persisted = raw.stats && raw.stats[seat];
      var trailShots = out.trails.filter(function (trail) { return trail && trail.seat === seat; }).length;
      var defender = seat === 0 ? 1 : 0;
      var captures = 3 - out.shields[defender].filter(function (active) { return active; }).length;
      captures = Math.min(3, Math.max(captures, Number(persisted && persisted.captures) || 0));
      return {
        shots: Math.max(captures, Number(persisted && persisted.shots) || trailShots),
        captures: captures
      };
    });
    if (out.turn !== 1) out.turn = 0;
    if (out.status !== 'won') { out.status = 'playing'; out.winner = null; }
    return out;
  }

  function migrateArcState(raw) {
    var base = { schemaVersion: ARC_STATE_VERSION, levelId: 'L1', fired: false, byLevel: {}, tier: 'practice', badges: [] };
    if (!raw || typeof raw !== 'object') return base;
    var out = Object.assign({}, base, raw, { schemaVersion: ARC_STATE_VERSION });
    out.byLevel = raw.byLevel && typeof raw.byLevel === 'object' ? raw.byLevel : {};
    out.badges = Array.isArray(raw.badges) ? raw.badges : [];
    if (raw.battle) out.battle = normalizeBattleState(raw.battle);
    return out;
  }

  function battlePlayerLabel(battle, seat) {
    if (battle.mode === 'cpu' && seat === 1) return 'CPU';
    return 'Player ' + (seat + 1);
  }

  function battleBeginTurn(rawBattle) {
    var battle = normalizeBattleState(rawBattle);
    if (battle.mode !== 'hotseat' || battle.status === 'won' || !battle.handoff) {
      return { battle: battle, message: 'No hot-seat handoff is pending.' };
    }
    var message = battlePlayerLabel(battle, battle.turn) + ' turn confirmed. Choose a circuit and shape the function.';
    var next = Object.assign({}, battle, { handoff: false, log: [message].concat(battle.log).slice(0, 12) });
    return { battle: next, message: message };
  }

  function firstActiveBattleLane(battle, defenderSeat) {
    for (var i = 0; i < 3; i++) if (battle.shields[defenderSeat][i]) return i;
    return 0;
  }

  function battleCpuChoice(rawBattle) {
    var battle = normalizeBattleState(rawBattle);
    var lane = firstActiveBattleLane(battle, 0);
    var alreadyProbed = battle.trails.some(function (trail) { return trail && trail.seat === 1 && trail.lane === lane; });
    var probing = battle.cpuLevel === 'practice' && !alreadyProbed;
    var laneMeta = battleArena(battle.arena).lanes[lane];
    return {
      lane: lane,
      strategy: probing ? 'probe' : 'solution',
      params: probing ? defaultParams(battleLane(lane, battle.arena)) : Object.assign({}, laneMeta.solution)
    };
  }

  function battleTrailYAt(trail, localX) {
    var samples = trail && Array.isArray(trail.samples) ? trail.samples : [];
    var killX = trail && trail.killedAt && isFinite(trail.killedAt.x) ? trail.killedAt.x : Infinity;
    if (!isFinite(localX) || localX > killX + 0.001) return null;
    for (var i = 1; i < samples.length; i++) {
      var a = samples[i - 1], b = samples[i];
      if (!a || !b || !isFinite(a.x) || !isFinite(a.y) || !isFinite(b.x) || !isFinite(b.y)) continue;
      if (a.x > killX + 0.001) break;
      if (localX < a.x - 0.001 || localX > b.x + 0.001) continue;
      var span = b.x - a.x;
      var mix = Math.abs(span) < 0.000001 ? 0 : (localX - a.x) / span;
      return a.y + (b.y - a.y) * mix;
    }
    return null;
  }

  // Trail Walls uses the mirrored battle field, not the authored level's local
  // coordinates. Failed opposing trails remain as deterministic light walls;
  // successful trails dissipate so every relay always retains counterplay.
  function battleTrailCollision(level, samples, rawBattle, seat, lane, baseResult) {
    var battle = normalizeBattleState(rawBattle);
    if (battle.trailRule !== 'walls' || battle.mode !== 'hotseat') return null;
    var current = Array.isArray(samples) ? samples : [];
    var killX = baseResult && baseResult.killedAt && isFinite(baseResult.killedAt.x) ? baseResult.killedAt.x : Infinity;
    var tolerance = Math.max(0.16, Math.min(0.28, (Number(level && level.dx) || 0.05) * 2.5));
    var hazards = battle.trails.filter(function (trail) {
      return trail && trail.seat !== seat && trail.lane === lane && trail.result !== 'hit' && Array.isArray(trail.samples);
    });
    for (var ci = 0; ci < current.length; ci++) {
      var point = current[ci];
      if (!point || !isFinite(point.x) || !isFinite(point.y) || point.x > killX + 0.001) continue;
      var globalX = seat === 0 ? point.x : 10 - point.x;
      for (var hi = hazards.length - 1; hi >= 0; hi--) {
        var hazard = hazards[hi];
        var hazardLocalX = hazard.seat === 0 ? globalX : 10 - globalX;
        var hazardY = battleTrailYAt(hazard, hazardLocalX);
        if (hazardY == null || Math.abs(point.y - hazardY) > tolerance) continue;
        return {
          result: 'trail', at: point.x, yAt: point.y, globalX: globalX,
          obstacle: { id: hazard.id, seat: hazard.seat, tolerance: tolerance },
          trailId: hazard.id, trailSeat: hazard.seat, nodeDist: null,
          killedAt: { x: point.x, y: point.y }, baseResult: baseResult && baseResult.result
        };
      }
    }
    return null;
  }

  function battleFire(rawBattle, paramsOverride, laneOverride) {
    var battle = normalizeBattleState(rawBattle);
    if (battle.status === 'won') return { battle: battle, result: null, message: 'The match is already complete.' };
    if (battle.handoff) return { battle: battle, result: null, message: 'Turn handoff pending. Confirm the next player before firing.' };
    var seat = battle.turn, defender = seat === 0 ? 1 : 0;
    var lane = laneOverride == null ? battle.selectedLane[seat] : Number(laneOverride);
    lane = Math.max(0, Math.min(2, lane || 0));
    var level = battleLane(lane, battle.arena);
    var params = Object.assign({}, battle.drafts[seat][lane], paramsOverride || {});
    var samples = sampleCurve(level, params).map(function (pt) {
      return { x: Math.round(pt.x * 100) / 100, y: Math.round(pt.y * 100) / 100 };
    });
    var baseResult = classifyShot(level, params);
    var weapon = battle.trailRule === 'walls' && battle.weapon[seat] === 'phase' && battle.phaseCharges[seat] > 0 ? 'phase' : 'standard';
    var result = weapon === 'phase' ? baseResult : (battleTrailCollision(level, samples, battle, seat, lane, baseResult) || baseResult);
    var captured = result.result === 'hit' && battle.shields[defender][lane];
    var shields = battle.shields.map(function (row) { return row.slice(); });
    if (captured) shields[defender][lane] = false;
    var trail = {
      id: 'trail-' + (battle.shots + 1), seat: seat, lane: lane,
      family: level.family, params: Object.assign({}, params), result: result.result, captured: captured,
      weapon: weapon,
      trailSeat: result.trailSeat == null ? null : result.trailSeat,
      collisionTrailId: result.trailId || null,
      killedAt: result.killedAt ? { x: result.killedAt.x, y: result.killedAt.y } : null,
      samples: samples
    };
    var trails = battle.trails.concat([trail]).slice(-12);
    var attackerName = battlePlayerLabel(battle, seat), laneName = battleArena(battle.arena).lanes[lane].title;
    var message;
    if (result.result === 'trail') message = attackerName + ' collided with ' + battlePlayerLabel(battle, result.trailSeat) + '\'s failed trail in the ' + laneName + '.';
    else if (captured) message = attackerName + ' captured the ' + laneName + ' relay.';
    else if (result.result === 'hit') message = attackerName + ' reached the ' + laneName + ', but that relay was already offline.';
    else message = attackerName + ' missed the ' + laneName + ': ' + describeResult(level, result, 1);
    var won = shields[defender].every(function (active) { return !active; });
    var nextTurn = won ? seat : defender;
    if (won) message += ' ' + attackerName + ' wins Circuit Clash!';
    else message += ' ' + battlePlayerLabel(battle, nextTurn) + ' is next.';
    if (weapon === 'phase') message = 'Phase Pulse: ' + message;
    var drafts = battle.drafts.map(function (seatDrafts) {
      return seatDrafts.map(function (p) { return Object.assign({}, p); });
    });
    drafts[seat][lane] = Object.assign({}, params);
    var stats = battle.stats.map(function (row) { return { shots: row.shots, captures: row.captures }; });
    stats[seat].shots += 1;
    if (captured) stats[seat].captures += 1;
    var weapons = battle.weapon.slice(), phaseCharges = battle.phaseCharges.slice();
    weapons[seat] = 'standard';
    if (weapon === 'phase') phaseCharges[seat] = Math.max(0, phaseCharges[seat] - 1);
    var next = Object.assign({}, battle, {
      replayIndex: won ? trails.length - 1 : battle.replayIndex,
      status: won ? 'won' : 'playing', winner: won ? seat : null, handoff: !won && battle.mode === 'hotseat',
      turn: nextTurn, round: battle.round + (!won && seat === 1 ? 1 : 0),
      weapon: weapons, phaseCharges: phaseCharges,
      shields: shields, drafts: drafts, trails: trails, shots: battle.shots + 1, stats: stats,
      log: [message].concat(battle.log).slice(0, 12)
    });
    return { battle: next, result: result, message: message, captured: captured, trail: trail, weapon: weapon };
  }

  function battleTrailSummary(rawBattle, trail) {
    var battle = normalizeBattleState(rawBattle);
    if (!trail) return null;
    var arena = battleArena(battle.arena);
    var laneIndex = Math.max(0, Math.min(2, Number(trail.lane) || 0));
    var level = battleLane(laneIndex, battle.arena);
    var params = trail.params || defaultParams(level);
    var result = classifyShot(level, params);
    var laneMeta = arena.lanes[laneIndex] || arena.lanes[0];
    var outcome;
    if (trail.captured) outcome = 'captured the relay';
    else if (trail.result === 'trail') outcome = 'collided with ' + battlePlayerLabel(battle, trail.trailSeat == null ? (trail.seat === 0 ? 1 : 0) : trail.trailSeat) + '\'s failed trail at x = ' + round1(trail.killedAt && trail.killedAt.x);
    else if (result.result === 'hit') outcome = 'reached an offline relay';
    else outcome = describeResult(level, result, 1);
    if (trail.weapon === 'phase') outcome = 'Phase Pulse: ' + outcome;
    return {
      player: battlePlayerLabel(battle, trail.seat),
      lane: laneIndex,
      laneTitle: laneMeta.title,
      equation: describeEquation(level, params),
      outcome: outcome
    };
  }

  function battleReplayFrame(rawBattle, requestedIndex) {
    var battle = normalizeBattleState(rawBattle);
    var total = battle.trails.length;
    if (!total) return null;
    var rawIndex = requestedIndex == null ? battle.replayIndex : Math.floor(Number(requestedIndex));
    var index = isFinite(rawIndex) ? Math.max(0, Math.min(total - 1, rawIndex)) : battle.replayIndex;
    var trail = battle.trails[index];
    var summary = battleTrailSummary(battle, trail);
    return Object.assign({}, summary, {
      index: index,
      number: index + 1,
      total: total,
      trail: trail,
      announcement: 'Replay shot ' + (index + 1) + ' of ' + total + '. ' + summary.player + ', ' + summary.laneTitle + '. ' + summary.equation + '. Result: ' + summary.outcome + '.'
    });
  }

  function battleReplayParamValue(level, name, value) {
    var spec = level.params[name] || {};
    return spec.asPeriod ? periodOf(value) + ' units per wave' : fmtVal(value, spec.step == null ? 0.01 : spec.step);
  }

  function battleReplayComparison(rawBattle, requestedIndex) {
    var battle = normalizeBattleState(rawBattle);
    var frame = battleReplayFrame(battle, requestedIndex);
    if (!frame) return null;
    var previousIndex = -1;
    for (var i = frame.index - 1; i >= 0; i--) {
      var candidate = battle.trails[i];
      if (candidate && candidate.seat === frame.trail.seat && Number(candidate.lane) === frame.lane) {
        previousIndex = i;
        break;
      }
    }
    if (previousIndex < 0) {
      return {
        comparable: false,
        previousIndex: null,
        changes: [],
        summary: 'First recorded attempt by ' + frame.player + ' in the ' + frame.laneTitle + '; no earlier comparable shot.'
      };
    }
    var previousTrail = battle.trails[previousIndex];
    var level = battleLane(frame.lane, battle.arena);
    var currentParams = frame.trail.params || defaultParams(level);
    var previousParams = previousTrail.params || defaultParams(level);
    var changes = [];
    (level.paramOrder || []).forEach(function (name) {
      var spec = level.params[name] || {};
      var fromValue = Number(previousParams[name]);
      var toValue = Number(currentParams[name]);
      if (!isFinite(fromValue) || !isFinite(toValue) || Math.abs(toValue - fromValue) <= 0.000001) return;
      var fromComparable = spec.asPeriod ? periodOf(fromValue) : fromValue;
      var toComparable = spec.asPeriod ? periodOf(toValue) : toValue;
      var direction = toComparable > fromComparable ? 'increased' : (toComparable < fromComparable ? 'decreased' : 'changed');
      var label = spec.asPeriod ? 'period' : name;
      changes.push({
        name: name,
        label: label,
        from: battleReplayParamValue(level, name, fromValue),
        to: battleReplayParamValue(level, name, toValue),
        direction: direction,
        text: label + ' ' + direction + ' from ' + battleReplayParamValue(level, name, fromValue) + ' to ' + battleReplayParamValue(level, name, toValue)
      });
    });
    var previousSummary = battleTrailSummary(battle, previousTrail);
    var improved = !previousTrail.captured && !!frame.trail.captured;
    var changeText = changes.length ? changes.map(function (change) { return change.text; }).join('; ') + '.' : 'Equation parameters were unchanged.';
    var outcomeText = improved
      ? 'The revision captured the relay.'
      : (previousSummary.outcome === frame.outcome ? 'The recorded outcome stayed the same.' : 'The recorded outcome changed from ' + previousSummary.outcome + ' to ' + frame.outcome + '.');
    return {
      comparable: true,
      previousIndex: previousIndex,
      previousNumber: previousIndex + 1,
      previousTrail: previousTrail,
      previousOutcome: previousSummary.outcome,
      changes: changes,
      improved: improved,
      changeText: changeText,
      outcomeText: outcomeText,
      summary: 'Compared with shot ' + (previousIndex + 1) + ' by the same player in the same circuit. ' + changeText + ' ' + outcomeText
    };
  }

  function battleRecap(rawBattle) {
    var battle = normalizeBattleState(rawBattle);
    var arena = battleArena(battle.arena);
    var missCounts = [0, 0, 0];
    battle.trails.forEach(function (trail) {
      if (trail && trail.result !== 'hit' && missCounts[trail.lane] != null) missCounts[trail.lane] += 1;
    });
    var hardestLane = null;
    for (var lane = 0; lane < 3; lane++) if (missCounts[lane] && (hardestLane == null || missCounts[lane] > missCounts[hardestLane])) hardestLane = lane;
    var players = [0, 1].map(function (seat) {
      var stat = battle.stats[seat];
      return {
        seat: seat,
        label: battlePlayerLabel(battle, seat),
        captures: stat.captures,
        shots: stat.shots,
        accuracy: stat.shots ? Math.round(stat.captures / stat.shots * 100) : 0
      };
    });
    var recent = battle.trails.slice(-6).reverse().map(function (trail) { return battleTrailSummary(battle, trail); });
    var recommendation = 'No missed trajectories in the recorded shots. Try Predict Then Fire or the other arena next.';
    if (hardestLane != null) {
      var hardestTrail = null;
      for (var i = battle.trails.length - 1; i >= 0; i--) {
        var trail = battle.trails[i];
        if (trail && trail.lane === hardestLane && trail.result !== 'hit') { hardestTrail = trail; break; }
      }
      if (hardestTrail) {
        if (hardestTrail.result === 'trail') {
          recommendation = arena.lanes[hardestLane].title + ' caused the most misses. Change the curve so it separates from the opposing trail before x = ' + round1(hardestTrail.killedAt && hardestTrail.killedAt.x) + '.';
        } else {
          var hardestLevel = battleLane(hardestLane, battle.arena);
          var hardestResult = classifyShot(hardestLevel, hardestTrail.params || defaultParams(hardestLevel));
          recommendation = arena.lanes[hardestLane].title + ' caused the most misses. ' + actionHint(hardestLevel, hardestResult);
        }
      }
    }
    return {
      arena: arena.id,
      arenaTitle: arena.title,
      winner: battle.winner,
      winnerLabel: battle.winner == null ? null : battlePlayerLabel(battle, battle.winner),
      totalShots: battle.shots,
      players: players,
      hardestLane: hardestLane,
      hardestLaneTitle: hardestLane == null ? null : arena.lanes[hardestLane].title,
      recent: recent,
      recommendation: recommendation
    };
  }

  function actionHint(level, res) {
    var fam = level.family;
    if (res.result === 'trail') {
      return 'Change at least one parameter so your curve separates from the opposing light wall before x = ' + round1(res.at) + '.';
    }
    if (res.result === 'wall') {
      if (fam === 'line') return 'Lift the beam over the wall — increase the slope (or the start height) so it clears y = ' + res.obstacle.height + '.';
      if (fam === 'absval') return 'Bend the V over the wall — raise the vertex height k, or move the vertex h toward x = ' + res.at + '.';
      if (fam === 'sine') return 'Reshape the wave — raise the amplitude a so a crest rises over the wall.';
      if (fam === 'exp') return 'Raise the start height a or the floor k so the curve clears the wall.';
      if (fam === 'log') return 'Raise the climb strength a or the offset k so the curve clears the wall.';
      if (fam === 'poly') return 'Reshape the cubic — increase the steepness a, or move the crest p / dip q so a rise clears the wall.';
      return 'Arc higher over the wall: raise the vertex height k, or move the vertex h toward x = ' + res.at + '.';
    }
    if (res.result === 'gate') {
      var tooHigh = res.yAt > res.obstacle.hi;
      if (fam === 'line') return tooHigh ? 'The beam is too high there — lower the start height b or reduce the slope.' : 'The beam is too low there — raise the start height b or increase the slope.';
      if (fam === 'absval') return tooHigh ? 'The beam is too high there — lower the vertex k, or move the vertex h so the V dips into the window.' : 'The beam is too low there — raise the vertex k, or steepen a so the arm climbs through the window.';
      // Name the controls the student can actually SEE. Both sine levels expose b as
      // "period" (asPeriod: true, read out as "N units per wave"), so coaching them to
      // "change the frequency b" names a control that is not on screen — and points the
      // opposite way, since raising b SHORTENS the period. Phase c is usually the right
      // answer for "land a crest at THIS window", so it leads; the match-coaching branch
      // below already words it this way.
      if (fam === 'sine') return tooHigh ? 'The wave is too high at this window — slide the wave sideways with the phase c so a dip lands here, reduce the amplitude a, or change the period.' : 'The wave is too low at this window — slide the wave sideways with the phase c so a crest lands here, increase the amplitude a, or change the period.';
      if (fam === 'exp') return tooHigh ? 'The curve is too high here — lower the start height a, decay faster (more negative b), or lower the floor k.' : 'The curve is too low here — raise the start height a, decay slower (less negative b), or raise the floor k.';
      if (fam === 'log') return tooHigh ? 'The climb is too high here — lower the climb strength a, lower the shift c, or lower the offset k.' : 'The climb is too low here — raise the climb strength a, raise the shift c, or raise the offset k.';
      if (fam === 'poly') return tooHigh ? 'The wiggle sits too high here — nudge the crest p or the dip q toward this window, or ease the steepness a.' : 'The wiggle sits too low here — nudge the crest p or the dip q toward this window, or increase the steepness a.';
      return tooHigh ? 'The beam is too high there — tighten the arc (more negative a) or lower k.' : 'The beam is too low there — widen the arc or raise k.';
    }
    // Transformations world — directional match coaching, by family + which side
    // the worst gap is on (never disclose the ghost's exact params).
    if (res.result === 'miss' && level.goal === 'match') {
      var above = res.playerYAtWorst > res.ghostYAtWorst;
      if (fam === 'sine') return above ? 'Your wave sits above the ghost there — lower the amplitude a, slide sideways with the phase c, or widen the period.' : 'Your wave sits below the ghost there — raise the amplitude a, slide with the phase c, or narrow the period.';
      return above ? 'Your curve sits above the ghost there — slide it down with k, change the size or sign of a, or shift h.' : 'Your curve sits below the ghost there — slide it up with k, change the size or sign of a, or shift h.';
    }
    return '';
  }

  // Outcome narration — direction AND magnitude of the error (design §8.2).
  function describeResult(level, res, shots) {
    if (res.result === 'trail') {
      return 'Trail collision at x = ' + round1(res.at) + '. Your beam met Player ' + ((Number(res.trailSeat) || 0) + 1) + '\'s failed trail and stopped. ' + actionHint(level, res);
    }
    if (level.goal === 'match') {
      if (res.result === 'hit') return 'Matched! Your curve overlays the ghost — within ' + level.matchTol + ' units the whole way. Solved in ' + shots + (shots === 1 ? ' shot.' : ' shots.');
      return 'Not matched yet — your curve and the ghost differ most at x ≈ ' + round1(res.matchWorstX) + ', where yours is ' + round1(res.playerYAtWorst) + ' and the target is ' + round1(res.ghostYAtWorst) + '. ' + actionHint(level, res);
    }
    if (res.result === 'hit') {
      return 'Lit! The beam reached the node at (' + level.node.x + ', ' + level.node.y + '). Solved in ' +
        shots + (shots === 1 ? ' shot.' : ' shots.');
    }
    if (res.result === 'wall') {
      return 'Blocked — the beam hit the wall at x = ' + res.at + '. It only reached y = ' + round1(res.yAt) +
        ', but the wall is ' + res.obstacle.height + ' tall. ' + actionHint(level, res);
    }
    if (res.result === 'gate') {
      return 'Blocked at the gate (x = ' + res.at + '): the beam passed at y = ' + round1(res.yAt) +
        ', but the opening is y = ' + res.obstacle.lo + ' to ' + res.obstacle.hi + '. ' + actionHint(level, res);
    }
    if (res.result === 'slope') {
      return 'Through the opening at x = ' + res.at + ', but at the wrong angle — your beam’s slope there was ' + round1(res.slopeAt) +
        ', and this tilted gate needs about ' + res.obstacle.slope.value + ' (± ' + res.obstacle.slope.tol + '). ' +
        (res.slopeAt > res.obstacle.slope.value ? 'Make the beam descend more steeply as it passes through.' : 'Make the beam flatter (or climbing) as it passes through.');
    }
    return 'You reached the node’s street, but the beam missed it by ' + round1(res.nodeDist) +
      ' units. Fine-tune the controls so the beam meets (' + level.node.x + ', ' + level.node.y + ').';
  }

  // Escalating, ACTION-based celebration word for the big on-hit pop (never an
  // ability/mastery claim — it's about how clean THIS shot was). Decorative only;
  // the screen reader hears the full describeResult, not this.
  function successWord(shots) {
    return (shots || 0) <= 1 ? 'FIRST TRY!' : ((shots || 0) <= 3 ? 'NAILED IT!' : 'LIT!');
  }

  function describeEquation(level, p) {
    if (level.family === 'line') {
      return 'y = m·x + b, with m = ' + fmtVal(p.m, level.params.m.step) + ', b = ' + fmtVal(p.b, level.params.b.step) +
        '. A straight beam, slope ' + fmtVal(p.m, level.params.m.step) + ', starting at height ' + fmtVal(p.b, level.params.b.step) + '.';
    }
    if (level.family === 'absval') {
      var vshape = p.a < 0 ? 'an upside-down V' : (p.a > 0 ? 'a V' : 'a flat line');
      return 'y = a·|x − h| + k, with a = ' + fmtVal(p.a, level.params.a.step) + ', h = ' + fmtVal(p.h, level.params.h.step) + ', k = ' + fmtVal(p.k, level.params.k.step) +
        '. ' + vshape + '-shaped beam that bends at the vertex (' + fmtVal(p.h, level.params.h.step) + ', ' + fmtVal(p.k, level.params.k.step) + ').';
    }
    if (level.family === 'sine') {
      return 'y = a·sin(b·x + c) + k, with a = ' + fmtVal(p.a, level.params.a.step) + ', b = ' + fmtVal(p.b, level.params.b.step) + ', c = ' + fmtVal(p.c, level.params.c.step) + ', k = ' + fmtVal(p.k, level.params.k.step) +
        '. A wave of amplitude ' + fmtVal(p.a, level.params.a.step) + ' centered on the midline y = ' + fmtVal(p.k, level.params.k.step) +
        (p.b ? ', one full wave every ' + periodOf(p.b) + ' units.' : '.');
    }
    if (level.family === 'exp') {
      var ek = fmtVal(p.k, level.params.k.step);
      var etail = (p.b < 0)
        ? (p.a < 0 ? 'rising toward the ceiling y = ' + ek + ', which it approaches but never crosses' : 'decaying toward the floor y = ' + ek + ', which it approaches but never crosses')
        : 'growing away from the baseline y = ' + ek + ' (its starting level, not a limit it reaches)';
      return 'y = a·e^(b·x) + k, with a = ' + fmtVal(p.a, level.params.a.step) + ', b = ' + fmtVal(p.b, level.params.b.step) + ', k = ' + ek +
        '. An exponential ' + etail + '.';
    }
    if (level.family === 'log') {
      // Copy assumes a > 0 (L8's a slider is positive). Branch on sign like the
      // exp case if a future log level ever exposes a <= 0 (then it falls, not climbs).
      return 'y = a·ln(x + c) + k, with a = ' + fmtVal(p.a, level.params.a.step) + ', c = ' + fmtVal(p.c, level.params.c.step) + ', k = ' + fmtVal(p.k, level.params.k.step) +
        '. A logarithm — a concave climb that rises fast then slows (the mirror of exponential growth).';
    }
    if (level.family === 'poly') {
      return 'y = a·[x³⁄3 − ½(p+q)x² + p·q·x] + k, with a = ' + fmtVal(p.a, level.params.a.step) + ', p = ' + fmtVal(p.p, level.params.p.step) + ', q = ' + fmtVal(p.q, level.params.q.step) + ', k = ' + fmtVal(p.k, level.params.k.step) +
        '. A cubic with two turning points — it crests at x = ' + fmtVal(p.p, level.params.p.step) + ', dips at x = ' + fmtVal(p.q, level.params.q.step) + ', then rises again.';
    }
    var dir = p.a < 0 ? 'opening downward' : (p.a > 0 ? 'opening upward' : 'a flat line');
    return 'y = a(x − h)² + k, with a = ' + fmtVal(p.a, level.params.a.step) + ', h = ' + fmtVal(p.h, level.params.h.step) + ', k = ' + fmtVal(p.k, level.params.k.step) +
      '. A parabola ' + dir + ', vertex at (' + fmtVal(p.h, level.params.h.step) + ', ' + fmtVal(p.k, level.params.k.step) + ').';
  }

  function describeBoard(level) {
    if (level.family === 'gauntlet') return 'Arc City, ' + level.title + ': an adaptive capstone — one challenge from each function family you have solved, weakest first.';
    if (level.goal === 'match') {
      var freeP = (level.paramOrder || []).filter(function (n) { return !(level.params[n] && level.params[n].locked); });
      var lockedP = (level.paramOrder || []).filter(function (n) { return level.params[n] && level.params[n].locked; });
      var shape = level.family === 'sine' ? 'sine wave' : 'parabola';
      var dom = level.matchDomain;
      var domMsg = (dom && (dom[0] !== level.world.x0 || dom[1] !== level.world.x1)) ? ' (judged from x ' + dom[0] + ' to ' + dom[1] + ')' : '';
      return 'Arc City, ' + level.title + ': match the ghost curve — overlay your ' + shape + ' onto the faint target by adjusting ' + freeP.join(', ') + (lockedP.length ? ' (' + lockedP.join(', ') + ' is fixed this level)' : '') + '. Keep your curve within ' + level.matchTol + ' units of the ghost the whole way across' + domMsg + '.' + (level.family === 'sine' ? ' You can stretch this wave left-to-right by changing its period — a move that is invisible on a parabola, so it is taught here on a wave.' : '');
    }
    var s = 'Arc City, level: ' + level.title + '. ';
    s += level.family === 'line' ? 'Author a straight-line beam. ' : (level.family === 'absval' ? 'Author a V-shaped, absolute-value beam. ' : (level.family === 'sine' ? 'Author a sine-wave beam. ' : (level.family === 'exp' ? 'Author an exponential beam that curves toward a floor it never touches. ' : (level.family === 'log' ? 'Author a logarithmic beam — a concave climb that rises fast then slows. ' : (level.family === 'poly' ? 'Author a cubic beam — an S-shaped curve with two turning points, a crest then a dip, set by placing p and q. ' : 'Author a parabola beam. ')))));
    s += 'The dark node to light is at x ' + level.node.x + ', y ' + level.node.y + '. ';
    (level.walls || []).forEach(function (w) { s += 'A wall ' + w.height + ' units tall stands at x ' + w.x + '. '; });
    (level.gates || []).forEach(function (g) { s += 'A gate with an opening from y ' + g.lo + ' to ' + g.hi + ' is at x ' + g.x + (g.slope ? ', which the beam must pass while ' + (g.slope.value < 0 ? 'descending' : (g.slope.value > 0 ? 'climbing' : 'level')) + ' at a slope near ' + g.slope.value + ' (give or take ' + g.slope.tol + ')' : '') + '. '; });
    s += 'Aim the beam through any gates, over any walls, to reach the node.';
    return s;
  }

  // A level is unlocked if it's the first, or the previous level is solved. The
  // Gauntlet (capstone) is the exception: it unlocks once the player has solved
  // GAUNTLET_MIN_FAMILIES families — so the core path reaches it without first
  // clearing the reach levels (exp/log/cubic). It then sequences only what's solved.
  function isLevelUnlocked(byLevel, idx) {
    if (idx <= 0) return true;
    var lvl = LEVELS[idx];
    if (lvl && lvl.family === 'gauntlet') return solvedFamilies(byLevel, lvl.stages).length >= GAUNTLET_MIN_FAMILIES;
    // Re-Target Yards (L11) is capstone content, same gate as the Gauntlet: unlock
    // on ≥4 solved families (NOT byLevel['L10'].solved — the Gauntlet never sets it).
    // L12/L13 fall through to the linear prev-solved rule (their prev is L11/L12).
    if (lvl && lvl.id === 'L11') return solvedFamilies(byLevel, levelById('L10').stages).length >= GAUNTLET_MIN_FAMILIES;
    var prev = LEVELS[idx - 1];
    var ps = byLevel && byLevel[prev.id];
    return !!(ps && ps.solved);
  }

  // ── Authoring tiers (design §2.4 / §5.2): the anti-slider-fishing gate. ──
  // On guided/independent the live preview is HIDDEN until Fire — you must
  // PREDICT before firing. A solve under a hidden-preview tier is the honest
  // "solved independently" signal (design §9.2): success required a model of
  // the function, not slider-fishing against a live curve.
  var TIERS = ['practice', 'guided', 'independent'];
  function tierLabel(tier) { return tier === 'practice' ? 'Practice' : (tier === 'guided' ? 'Guided' : 'Independent'); }
  function tierBlurb(tier) {
    return tier === 'practice'
      ? 'Live preview on — see the curve as you tune.'
      : 'Preview hidden — predict where the beam goes, then Fire.';
  }
  function previewVisible(tier, fired) { return tier === 'practice' || !!fired; }
  function solveIsIndependent(tier) { return tier !== 'practice'; }

  // ── Action-named badges (design §9.4) — never "mastery"/ability claims. ──
  var BADGES = [
    { id: 'first-light', label: 'First Light — lit your first node' },
    { id: 'window-threader', label: 'Window Threader — threaded a gate and lit a node' },
    { id: 'arc-architect', label: 'Arc Architect — re-lit a node using a parabola' },
    { id: 'switchback', label: 'Switchback — re-lit a node using an absolute-value V' },
    { id: 'wave-rider', label: 'Wave Rider — re-lit a node using a sine wave' },
    { id: 'decay-rider', label: 'Decay Rider — re-lit a node riding an exponential to its asymptote' },
    { id: 'log-climber', label: 'Log Climber — re-lit a node riding a logarithm’s slowing climb' },
    { id: 'twin-turn', label: 'Twin Turn — re-lit a node by threading a cubic’s two turning points' },
    { id: 're-targeter', label: 'Re-Targeter — overlaid a curve onto its ghost by transforming it' },
    { id: 'tilt-threader', label: 'Tilt Threader — passed a tilted slope-gate at the right angle' },
    { id: 'sharp-shooter', label: 'Sharp Shooter — lit a node on the first shot' },
    { id: 'independent', label: 'Independent — solved with the preview hidden' },
    // "every family you had solved", NOT "every family". The Gauntlet is
    // deliberately right-sized: gauntletOrder() sequences only the families the
    // player has already solved standalone (>= GAUNTLET_MIN_FAMILIES = 4), so a
    // core-path student who skips the above-grade reach levels (exp, log, poly)
    // completes a genuine 4-of-7 run. The award logic is right; the old wording
    // -- "every function family" -- claimed the other three, which is an
    // overclaim on a badge a teacher may read as evidence.
    { id: 'grand-tour', label: 'Grand Tour — completed a Gauntlet run, re-lighting a node with every function family you had solved' }
  ];
  function badgeLabel(id) { for (var i = 0; i < BADGES.length; i++) { if (BADGES[i].id === id) return BADGES[i].label; } return id; }
  // Returns the NEW badge ids earned by this solve (excludes already-earned).
  function badgesForSolve(level, res, shots, tier, earned) {
    if (res.result !== 'hit') return [];
    var out = [];
    function add(id) { if ((earned || []).indexOf(id) === -1 && out.indexOf(id) === -1) out.push(id); }
    if (level.id === 'L1') add('first-light');
    if ((level.gates || []).length) add('window-threader');
    if (level.goal === 'match') {
      add('re-targeter'); // Transformations world — a transform, not a node-lighting
    } else {
      // family "re-lit a node using X" badges apply only to node-goal levels
      if (level.family === 'parabola') add('arc-architect');
      if (level.family === 'absval') add('switchback');
      if (level.family === 'sine') add('wave-rider');
      if (level.family === 'exp') add('decay-rider');
      if (level.family === 'log') add('log-climber');
      if (level.family === 'poly') add('twin-turn');
    }
    if ((level.gates || []).some(function (g) { return g.slope; })) add('tilt-threader');
    if (shots === 1) add('sharp-shooter');
    if (solveIsIndependent(tier)) add('independent');
    return out;
  }

  // ── Snap a value to a param's grid (shared by sliders + drag). If the spec lists
  // snapValues, snap to the NEAREST of those (used for sine's whole-number periods,
  // §3.1 — b = 2π/P only ever lands on clean periods); otherwise snap to the step. ──
  function snapToRange(val, r) {
    // A non-finite input must never become a param. `<input type=number>` hands back
    // the raw string, and a lone '-' / 'e' / '.' (every legal PREFIX of a number, so
    // this is ordinary typing, not abuse) makes Number() NaN. Unguarded, that NaN
    // survived Object.assign normalisation into the saved battle draft, redisplayed
    // in the box as the literal "NaN", sampled 201 non-finite points, and reported
    // "missed by Infinity units" — while still consuming the turn. Clamping is
    // meaningless for NaN (Math.min/max propagate it), so fall back to the range's
    // own default, else its midpoint: the value the control was already showing.
    if (!isFinite(val)) {
      if (r.snapValues && r.snapValues.length) return isFinite(r.default) ? r.default : r.snapValues[0];
      return isFinite(r.default) ? r.default : (r.min + r.max) / 2;
    }
    if (r.snapValues && r.snapValues.length) {
      var best = r.snapValues[0], bd = Math.abs(val - best);
      for (var i = 1; i < r.snapValues.length; i++) { var d = Math.abs(val - r.snapValues[i]); if (d < bd) { bd = d; best = r.snapValues[i]; } }
      return best;
    }
    var v = Math.max(r.min, Math.min(r.max, val));
    var snapped = Math.round(v / r.step) * r.step;
    return Math.round(snapped * 1000) / 1000;
  }
  // The period (in world units) of a snapped sine frequency b = 2π/P, for display.
  function periodOf(b) { return b ? Math.round((2 * Math.PI) / b) : 0; }
  // Crest-grabber (§3.1): drag a peak → back-solve amplitude (height above midline)
  // and PHASE c so a crest lands at the dragged x (phase is spatial, not a number
  // hunt). b (period) and k (midline) stay as authored. Pure + testable.
  function sineCrestParams(worldX, worldY, level, b, k) {
    var a = snapToRange(worldY - k, level.params.a);
    var TAU = 2 * Math.PI;
    var c = ((Math.PI / 2 - b * worldX) % TAU + TAU) % TAU; // crest at worldX ⇒ b·x + c ≡ π/2
    return { a: a, c: snapToRange(c, level.params.c) };
  }

  // ── Drag → params (pure, testable): the concrete end of the drag↔equation
  // binding (design §4.2). A dragged handle mutates the SAME params the sliders
  // and the equation read — one source of truth, three editors. ──
  function parabolaVertexParams(worldX, worldY, level) {
    return { h: snapToRange(worldX, level.params.h), k: snapToRange(worldY, level.params.k) };
  }
  function linePivotParams(dragX, dragY, anchorX, anchorY, level) {
    var m = (dragX === anchorX) ? 0 : (dragY - anchorY) / (dragX - anchorX);
    var b = dragY - m * dragX;
    var out = { m: snapToRange(m, level.params.m), b: snapToRange(b, level.params.b) };
    if (level.params.b && level.params.b.locked) out.b = level.params.b.default; // L1: intercept stays put
    return out;
  }

  // ── Theme-aware accent palette (design §7.1): functional colors must pass
  // WCAG on each theme's canvas. The DEFAULT theme is LIGHT (#ffffff), so the
  // old fixed dark-substrate accents failed there — these palettes fix it.
  // Pure + testable; the golden master asserts each palette passes contrast. ──
  var THEME_CANVAS = { light: '#ffffff', dark: '#0f172a', contrast: '#000000' };
  function arcPalette(theme) {
    if (theme === 'contrast') return { accent: '#ffff00', nodeOff: '#ffffff', nodeOn: '#00ff00', gate: '#00ffff', wall: '#ffffff', warn: '#ffff00', danger: '#ff5555', btnText: '#000000' };
    if (theme === 'dark') return { accent: '#22d3ee', nodeOff: '#f0abfc', nodeOn: '#34d399', gate: '#a78bfa', wall: '#64748b', warn: '#fbbf24', danger: '#f87171', btnText: '#06262b' };
    return { accent: '#0e7490', nodeOff: '#c026d3', nodeOn: '#047857', gate: '#6d28d9', wall: '#475569', warn: '#b45309', danger: '#b91c1c', btnText: '#ffffff' }; // light (default :root / .theme-default)
  }

  // ── Teacher summary (design §9.5 / §9.2 / §9.4): deterministic, template-built
  // from logged events (NO AI verdict), anonymous, honest-language only. Captures
  // observed BEHAVIOR — never ability/mastery/score. The caveat is non-removable. ──
  var TEACHER_CAVEAT = 'These are observations of what this player did inside Arc City — which functions they used and how. They are NOT a test score, a grade, a measure of ability, or a prediction. Use them as one piece of formative evidence alongside your own observation.';
  function familyStatus(byLevel, family) {
    byLevel = byLevel || {};
    var anyIndep = false, anySolved = false, anyTried = false;
    for (var i = 0; i < LEVELS.length; i++) {
      // Skip Transformations (match-goal) levels: matching a parabola/sine GHOST is
      // not the same as "using" that family to light a node, and conflating them
      // would let a transform level satisfy the gauntlet's family-solved gate.
      var l = LEVELS[i]; if (l.family !== family || l.goal === 'match') continue;
      var st = byLevel[l.id]; if (!st) continue;
      if (st.solved) { anySolved = true; if (st.independent) anyIndep = true; }
      if ((st.shots || 0) > 0 || (st.misses || 0) > 0) anyTried = true;
    }
    if (anyIndep) return 'used independently';
    if (anySolved) return 'used with scaffold';
    if (anyTried) return 'explored';
    return 'not started';
  }

  // ── The Gauntlet (L9): adaptive ORDER over the family stages (design §11). ──
  // "Adaptive" here = honest, transparent re-sequencing by demonstrated practice,
  // NOT a hidden difficulty knob (§9 integrity: no black-box manipulation, no
  // overclaim). Rank each stage by how far the player has gotten with its family
  // (never solved → explored → solved-with-scaffold → solved-independently) and
  // present the LEAST-practiced first, so the run leans into where the player is
  // weakest — and gauntletWhy() says so out loud. Deterministic; stable for ties.
  function gauntletRank(byLevel, stageId) {
    var lv = levelById(stageId); if (!lv) return 9;
    var st = familyStatus(byLevel, lv.family);
    return st === 'used independently' ? 3 : (st === 'used with scaffold' ? 2 : (st === 'explored' ? 1 : 0));
  }
  // A family belongs in the gauntlet only once the player has SOLVED it standalone —
  // the capstone replays what you've LEARNED, never a family you haven't met. This
  // keeps the run honest AND (with the unlock rule below) lets a core-path student
  // reach a right-sized gauntlet without first clearing the above-grade reach levels.
  var GAUNTLET_MIN_FAMILIES = 4; // the gauntlet unlocks once this many families are solved
  function solvedFamilies(byLevel, stageIds) {
    return (stageIds || []).filter(function (id) {
      var st = familyStatus(byLevel, levelById(id).family);
      return st === 'used with scaffold' || st === 'used independently';
    });
  }
  function gauntletOrder(byLevel, stageIds) {
    // only the families solved standalone, ordered weakest-of-those first (stable);
    // grows on a fresh run as the player learns more families.
    return solvedFamilies(byLevel, stageIds)
      .map(function (id, i) { return { id: id, r: gauntletRank(byLevel, id), i: i }; })
      .sort(function (a, b) { return a.r - b.r || a.i - b.i; })
      .map(function (o) { return o.id; });
  }
  function gauntletWhy(byLevel, stageId) {
    var lv = levelById(stageId); if (!lv) return '';
    var st = familyStatus(byLevel, lv.family);
    return st === 'used independently' ? 'you’ve solved this independently — here’s one more'
      : (st === 'used with scaffold' ? 'you’ve used this with the preview on — now try it your way'
        : (st === 'explored' ? 'you’d only explored this — let’s solidify it'
          : 'a family you haven’t solved yet — here’s your shot'));
  }
  // True once every stage's namespaced clone (byLevel['G-' + stageId]) is solved.
  // 'G-' is a fixed gauntlet-stage namespace, deliberately decoupled from the
  // gauntlet level's id so renumbering the level never disturbs saved run state.
  function gauntletComplete(byLevel, stageIds) {
    byLevel = byLevel || {};
    return (stageIds || []).length > 0 && (stageIds || []).every(function (sid) {
      var st = byLevel['G-' + sid]; return !!(st && st.solved);
    });
  }

  // ── Mastery stars (design §9.4): rewards INDEPENDENCE, never ability. ──
  //  ★   solved (any tier — you lit the node)
  //  ★★  solved with the preview hidden + no hint ("independent")
  //  ★★★ ...AND aced it with no misses that run ("flawless"). Re-earnable: Reset
  //      clears the attempt counters (not the earned stars), so anyone can try for 3.
  // Visually hidden but announced. Inline so it cannot depend on host CSS.
  var ARC_SR_ONLY = { position: 'absolute', width: '1px', height: '1px', padding: 0, margin: '-1px', overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: 0 };

  function levelStars(st) {
    if (!st || !st.solved) return 0;
    // ★★★ is "...AND", so read it as one: the write path only ever sets flawless
    // on an independent solve, but this reads a SAVED record, and a corrupted or
    // cross-version save carrying flawless WITHOUT independent produced a teacher
    // row that said "independent: false" and "stars: 3" in the same breath —
    // against a legend that defines ★★★ as "first try, preview-hidden". One
    // derivation of the claim, so the row cannot contradict itself.
    if (st.flawless && st.independent) return 3;
    if (st.independent) return 2;
    return 1;
  }
  var STAR_LEGEND = '★ solved · ★★ solved preview-hidden · ★★★ first try, preview-hidden';

  function teacherSummary(byLevel, badges) {
    byLevel = byLevel || {}; badges = badges || [];
    // The Gauntlet (family 'gauntlet') is a meta-level that replays the others
    // under namespaced 'G-*' state — it is NOT a node or a function family, so it
    // is excluded from the per-level list, the family roster, and the node count
    // (its completion is reported via the 'grand-tour' badge instead). Including it
    // would otherwise read "The Gauntlet: not started" forever and skew "N of M".
    // Exclude the Gauntlet (meta) AND the Transformations (goal:'match') levels:
    // matching a ghost is not "re-lighting a node", so counting it under "Levels
    // solved" would conflate two different objectives. Transformations progress is
    // surfaced via the 're-targeter' badge instead.
    var fnLevels = LEVELS.filter(function (l) { return l.family !== 'gauntlet' && l.goal !== 'match'; });
    var levels = fnLevels.map(function (l) {
      var st = byLevel[l.id] || {};
      var status = st.solved ? 'completed' : (((st.shots || 0) > 0 || (st.misses || 0) > 0) ? 'explored' : 'not started');
      return { id: l.id, title: l.title, family: l.family, status: status, independent: !!st.independent, shots: st.shots || 0, exploredAdjustments: st.misses || 0, stars: levelStars(st) };
    });
    var families = {};
    fnLevels.map(function (l) { return l.family; }).filter(function (f, i, a) { return a.indexOf(f) === i; }).forEach(function (f) { families[f] = familyStatus(byLevel, f); });
    var nodesReLit = levels.filter(function (l) { return l.status === 'completed'; }).length;
    var starsEarned = levels.reduce(function (n, l) { return n + l.stars; }, 0);
    // Transformations (goal:'match') stay OUT of "Levels solved" — overlaying a ghost
    // is not re-lighting a node, and conflating the two objectives would misreport
    // both. But excluding them from the COUNT is not a reason to omit them from the
    // REPORT: a student can spend a whole session in Re-Target Yards and the summary
    // read "0 of 9, not started" on every line, with a single binary badge as the only
    // trace. That contradicts the caveat's own promise to show "what this player did".
    // Reported as its own countable observation, in the same never-a-score wording.
    var tfLevels = LEVELS.filter(function (l) { return l.goal === 'match'; }).map(function (l) {
      var st = byLevel[l.id] || {};
      return {
        id: l.id, title: l.title, family: l.family,
        status: st.solved ? 'completed' : (((st.shots || 0) > 0 || (st.misses || 0) > 0) ? 'explored' : 'not started'),
        independent: !!st.independent, shots: st.shots || 0, exploredAdjustments: st.misses || 0, stars: levelStars(st)
      };
    });
    return { caveat: TEACHER_CAVEAT, families: families, levels: levels, nodesReLit: nodesReLit, totalLevels: fnLevels.length, stars: starsEarned, starsMax: fnLevels.length * 3, starLegend: STAR_LEGEND, badges: badges.map(badgeLabel), transformations: tfLevels, transformationsMatched: tfLevels.filter(function (l) { return l.status === 'completed'; }).length, transformationsTotal: tfLevels.length };
  }
  function teacherSummaryText(summary) {
    var lines = ['Arc City — progress summary', '', summary.caveat, '', 'Levels solved: ' + summary.nodesReLit + ' of ' + summary.totalLevels, '', 'Functions:'];
    Object.keys(summary.families).forEach(function (f) { lines.push('  - ' + f + ': ' + summary.families[f]); });
    lines.push(''); lines.push('Levels:');
    summary.levels.forEach(function (l) {
      var bit = l.status;
      if (l.status === 'completed') bit += l.independent ? ' (independently)' : ' (with live preview)';
      if (l.status !== 'not started') bit += ' — ' + l.shots + ' shot' + (l.shots === 1 ? '' : 's') + ' (' + l.exploredAdjustments + ' missed)';
      if (l.stars) bit += ' — ' + l.stars + '/3 stars';
      lines.push('  - ' + l.title + ': ' + bit);
    });
    // Transformations are a SEPARATE objective (overlay a ghost, don't light a node),
    // so they get their own heading and their own count rather than being folded into
    // "Levels solved" — reported, never conflated. Omitted entirely when untouched, so
    // a player who never opened them does not get a wall of "not started".
    if ((summary.transformations || []).some(function (l) { return l.status !== 'not started'; })) {
      lines.push(''); lines.push('Transformations (match the ghost — a separate goal, not node-lighting):');
      lines.push('  Matched: ' + summary.transformationsMatched + ' of ' + summary.transformationsTotal);
      summary.transformations.forEach(function (l) {
        var bit = l.status;
        if (l.status === 'completed') bit += l.independent ? ' (independently)' : ' (with live preview)';
        if (l.status !== 'not started') bit += ' — ' + l.shots + ' shot' + (l.shots === 1 ? '' : 's') + ' (' + l.exploredAdjustments + ' missed)';
        if (l.stars) bit += ' — ' + l.stars + '/3 stars';
        lines.push('  - ' + l.title + ': ' + bit);
      });
    }
    lines.push(''); lines.push('Stars: ' + summary.stars + ' of ' + summary.starsMax + ' (' + summary.starLegend + ')');
    if (summary.badges.length) { lines.push(''); lines.push('Badges: ' + summary.badges.join(', ')); }
    return lines.join('\n');
  }

  var ArcCityCore = {
    LEVELS: LEVELS,
    ARC_STATE_VERSION: ARC_STATE_VERSION,
    BATTLE_STATE_VERSION: BATTLE_STATE_VERSION,
    migrateArcState: migrateArcState,
    BATTLE_LANE_IDS: BATTLE_LANE_IDS,
    BATTLE_ARENAS: BATTLE_ARENAS,
    battleArena: battleArena,
    BATTLE_LANE_META: BATTLE_LANE_META,
    battleLane: battleLane,
    createBattleState: createBattleState,
    normalizeBattleState: normalizeBattleState,
    battlePlayerLabel: battlePlayerLabel,
    battleBeginTurn: battleBeginTurn,
    firstActiveBattleLane: firstActiveBattleLane,
    battleCpuChoice: battleCpuChoice,
    battleTrailCollision: battleTrailCollision,
    battleFire: battleFire,
    battleRecap: battleRecap,
    battleReplayFrame: battleReplayFrame,
    battleReplayComparison: battleReplayComparison,
    levelById: levelById,
    levelIndex: levelIndex,
    round1: round1,
    fnY: fnY, arcStructureGuides: arcStructureGuides, arcShotAnalysis: arcShotAnalysis,
    defaultParams: defaultParams,
    sampleCurve: sampleCurve,
    classifyShot: classifyShot,
    classifyMatch: classifyMatch,
    normalizeForMatch: normalizeForMatch,
    fPrime: fPrime,
    describeEquation: describeEquation,
    describeResult: describeResult,
    successWord: successWord,
    describeBoard: describeBoard,
    isLevelUnlocked: isLevelUnlocked,
    solvedFamilies: solvedFamilies,
    TIERS: TIERS,
    tierLabel: tierLabel,
    tierBlurb: tierBlurb,
    previewVisible: previewVisible,
    solveIsIndependent: solveIsIndependent,
    BADGES: BADGES,
    badgeLabel: badgeLabel,
    badgesForSolve: badgesForSolve,
    snapToRange: snapToRange,
    parabolaVertexParams: parabolaVertexParams,
    linePivotParams: linePivotParams,
    sineCrestParams: sineCrestParams,
    periodOf: periodOf,
    fmtVal: fmtVal,
    THEME_CANVAS: THEME_CANVAS,
    arcPalette: arcPalette,
    TEACHER_CAVEAT: TEACHER_CAVEAT,
    familyStatus: familyStatus,
    gauntletOrder: gauntletOrder,
    gauntletWhy: gauntletWhy,
    gauntletComplete: gauntletComplete,
    levelStars: levelStars,
    STAR_LEGEND: STAR_LEGEND,
    teacherSummary: teacherSummary,
    teacherSummaryText: teacherSummaryText,
    computeArchThrustLine: computeArchThrustLine
  };

  function _arcFinite(v, fb) {
    var n = Number(v);
    return (typeof n === 'number' && isFinite(n)) ? n : fb;
  }

  function _arcSolveCatenaryA(halfSpan, rise) {
    // Solve a * (cosh(halfSpan / a) - 1) = rise for a > 0.
    // f(a) is strictly decreasing in a > 0: as a -> 0+, f(a) -> +inf; as a -> +inf, f(a) -> 0+.
    var s = Math.max(0.1, halfSpan);
    var h = Math.max(0.05, rise);
    var lo = s / 40;
    while (lo * (Math.cosh(s / lo) - 1) < h && lo > 1e-6) lo *= 0.5;
    var hi = Math.max(s, (s * s) / (2 * h) * 2);
    while (hi * (Math.cosh(s / hi) - 1) > h && hi < 1e8) hi *= 2;
    for (var iter = 0; iter < 80; iter++) {
      var mid = 0.5 * (lo + hi);
      var val = mid * (Math.cosh(s / mid) - 1);
      if (Math.abs(val - h) < 1e-12) return mid;
      if (val > h) lo = mid;
      else hi = mid;
    }
    return 0.5 * (lo + hi);
  }

  function _arcEvalArchProfile(shape, x, halfSpan, rise, catA) {
    var s = halfSpan;
    var h = rise;
    var u = x / s;
    var uClamped = Math.max(-1, Math.min(1, u));
    if (shape === 'catenary') {
      var yCat = h + catA - catA * Math.cosh(x / catA);
      var dyCat = -Math.sinh(x / catA);
      return { y: Math.max(0, yCat), dy: dyCat };
    }
    if (shape === 'parabolic') {
      var yPar = h * (1 - uClamped * uClamped);
      var dyPar = (-2 * h * x) / (s * s);
      return { y: Math.max(0, yPar), dy: dyPar };
    }
    if (shape === 'pointed') {
      var absU = Math.abs(uClamped);
      var yPt = h * (1 - Math.pow(absU, 1.55));
      var dyPt = absU < 1e-6 ? 0 : (-Math.sign(x) * 1.55 * h * Math.pow(absU, 0.55) / s);
      return { y: Math.max(0, yPt), dy: dyPt };
    }
    if (h <= s + 1e-9) {
      var R = (h * h + s * s) / (2 * h);
      var cy = h - R;
      var radSq = Math.max(0, R * R - x * x);
      var sq = Math.sqrt(radSq);
      var yCirc = cy + sq;
      var dyCirc = sq > 1e-6 ? (-x / sq) : (-Math.sign(x) * 20);
      return { y: Math.max(0, yCirc), dy: dyCirc };
    }
    var sqE = Math.sqrt(Math.max(0, 1 - uClamped * uClamped));
    var yEll = h * sqE;
    var dyEll = sqE > 1e-6 ? (-h * x / (s * s * sqE)) : (-Math.sign(x) * 20);
    return { y: Math.max(0, yEll), dy: dyEll };
  }

  function computeArchThrustLine(opts) {
    var cfg = (opts && typeof opts === 'object') ? opts : {};
    var spanM = Math.max(2, Math.min(120, _arcFinite(cfg.spanM, 20)));
    var riseM = Math.max(0.5, Math.min(60, _arcFinite(cfg.riseM, 8)));
    var validShapes = ['catenary', 'parabolic', 'semicircular', 'pointed'];
    var archShape = (typeof cfg.archShape === 'string' && validShapes.indexOf(cfg.archShape) !== -1) ? cfg.archShape : 'catenary';
    var uniformLoadKNm = Math.max(1, Math.min(500, _arcFinite(cfg.uniformLoadKNm, 25)));
    var crownThicknessM = Math.max(0.15, Math.min(6, _arcFinite(cfg.crownThicknessM, 1.2)));

    var halfSpan = spanM / 2;
    var horizontalThrustKN = (uniformLoadKNm * spanM * spanM) / (8 * riseM);
    var verticalReactionKN = (uniformLoadKNm * spanM) / 2;
    var resultantAbutmentKN = Math.hypot(horizontalThrustKN, verticalReactionKN);
    var thrustAngleDeg = Math.atan2(verticalReactionKN, horizontalThrustKN) * 180 / Math.PI;

    var catenaryParamA = _arcSolveCatenaryA(halfSpan, riseM);
    var catenaryArcLengthM = 2 * catenaryParamA * Math.sinh(halfSpan / catenaryParamA);
    var hookeChainThrustKN = uniformLoadKNm * catenaryParamA;

    var middleThirdLimitM = crownThicknessM / 6;
    var halfThicknessM = crownThicknessM / 2;

    var samples = [];
    var maxEccentricityM = 0;
    var maxEccentricityX = 0;
    var parabolicEccentricityMaxM = 0;
    var N = 40;
    for (var i = 0; i <= N; i++) {
      var u = -1 + (2 * i) / N;
      var x = u * halfSpan;
      var archPt = _arcEvalArchProfile(archShape, x, halfSpan, riseM, catenaryParamA);
      var catPt = _arcEvalArchProfile('catenary', x, halfSpan, riseM, catenaryParamA);
      var parPt = _arcEvalArchProfile('parabolic', x, halfSpan, riseM, catenaryParamA);

      var yThrust = catPt.y;
      var invNorm = 1 / Math.sqrt(1 + archPt.dy * archPt.dy);
      var signedNormalEccM = (yThrust - archPt.y) * invNorm;
      var absEccM = Math.abs(signedNormalEccM);
      var absParEccM = Math.abs(parPt.y - archPt.y) * invNorm;

      if (absEccM > maxEccentricityM) {
        maxEccentricityM = absEccM;
        maxEccentricityX = x;
      }
      if (absParEccM > parabolicEccentricityMaxM) {
        parabolicEccentricityMaxM = absParEccM;
      }

      samples.push({
        x: x,
        u: u,
        yArch: archPt.y,
        yThrust: yThrust,
        yCatenary: catPt.y,
        yParabolic: parPt.y,
        yExtrados: archPt.y + halfThicknessM,
        yIntrados: Math.max(0, archPt.y - halfThicknessM),
        yMiddleThirdUpper: archPt.y + middleThirdLimitM,
        yMiddleThirdLower: Math.max(0, archPt.y - middleThirdLimitM),
        normalEccentricityM: absEccM,
        signedEccentricityM: signedNormalEccM,
        inMiddleThird: absEccM <= middleThirdLimitM + 1e-9,
        inRing: absEccM <= halfThicknessM + 1e-9
      });
    }

    var withinMiddleThird = maxEccentricityM <= middleThirdLimitM + 1e-9;
    var withinArchRing = maxEccentricityM <= halfThicknessM + 1e-9;
    var factorOfSafety = maxEccentricityM < 1e-9 ? 10 : Math.min(10, halfThicknessM / maxEccentricityM);
    var middleThirdSafetyRatio = maxEccentricityM < 1e-9 ? 10 : Math.min(10, middleThirdLimitM / maxEccentricityM);
    var stabilityStatus = withinMiddleThird ? 'compression-only' : (withinArchRing ? 'cracked-stable' : 'hinge-collapse');
    var riseToSpanRatio = riseM / spanM;

    return {
      spanM: spanM,
      riseM: riseM,
      riseToSpanRatio: riseToSpanRatio,
      archShape: archShape,
      uniformLoadKNm: uniformLoadKNm,
      crownThicknessM: crownThicknessM,
      horizontalThrustKN: horizontalThrustKN,
      verticalReactionKN: verticalReactionKN,
      resultantAbutmentKN: resultantAbutmentKN,
      thrustAngleDeg: thrustAngleDeg,
      catenaryParamA: catenaryParamA,
      catenaryArcLengthM: catenaryArcLengthM,
      hookeChainThrustKN: hookeChainThrustKN,
      middleThirdLimitM: middleThirdLimitM,
      halfThicknessM: halfThicknessM,
      maxEccentricityM: maxEccentricityM,
      maxEccentricityX: maxEccentricityX,
      parabolicEccentricityMaxM: parabolicEccentricityMaxM,
      withinMiddleThird: withinMiddleThird,
      withinArchRing: withinArchRing,
      factorOfSafety: factorOfSafety,
      middleThirdSafetyRatio: middleThirdSafetyRatio,
      stabilityStatus: stabilityStatus,
      hookePrinciple: 'As hangs the flexible chain, so but inverted will stand the rigid masonry arch.',
      samples: samples
    };
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = ArcCityCore; }
  if (typeof window !== 'undefined') { window.ArcCityCore = ArcCityCore; }

  // ══════════════════════════════════════════════════════════════════════
  // BROWSER-ONLY below — bail out cleanly under Node (no window/document).
  // ══════════════════════════════════════════════════════════════════════
  if (typeof window === 'undefined' || typeof document === 'undefined') { return; }

  var HINT_AFTER = 3; // proactive, opt-out hint after N misses on a level (design §8.3)

  window.StemLab = window.StemLab || {
    _registry: {}, _order: [],
    registerTool: function (id, config) {
      config.id = id; config.ready = config.ready !== false;
      this._registry[id] = config;
      if (this._order.indexOf(id) === -1) this._order.push(id);
    },
    getRegisteredTools: function () { var s = this; return this._order.map(function (id) { return s._registry[id]; }).filter(Boolean); },
    isRegistered: function (id) { return !!this._registry[id]; },
    renderTool: function (id, ctx) { var t = this._registry[id]; if (!t || !t.render) return null; try { return t.render(ctx); } catch (e) { console.error('[StemLab] Error rendering ' + id, e); return null; } }
  };

  // Contrast theme: hovered buttons, owned by this tool (allo-arccity-hc-extra-css).
  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-arccity-hc-extra-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-arccity-hc-extra-css';
    st.textContent = "@media screen{.theme-contrast [data-stem-tool-shell=\"arccity\"] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h){background-color:#00ff00!important;background-image:none!important;color:#000!important;-webkit-text-fill-color:#000!important}.theme-contrast [data-stem-tool-shell=\"arccity\"] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h) *{color:#000!important;-webkit-text-fill-color:#000!important}.theme-contrast [data-stem-tool-shell=\"arccity\"] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h) *:not(:empty):not(svg,svg *,canvas,img,video){background-color:#00ff00!important;background-image:none!important}.theme-contrast [data-stem-tool-shell=\"arccity\"] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h):is([aria-label],[title]):not(:has(*)){text-shadow:0 0 1px #000,0 0 1px #000,0 0 1px #000!important}}";
    document.head.appendChild(st);
    if (!document.getElementById('allo-arccity-a11y-css')) {
      var a11ySt = document.createElement('style');
      a11ySt.id = 'allo-arccity-a11y-css';
      a11ySt.textContent = "[data-stem-tool-shell=\"arccity\"] :is(button,input,select,summary){touch-action:manipulation}@media (forced-colors:active){[data-stem-tool-shell=\"arccity\"] :is(button,input,select,summary,[tabindex]):focus-visible{outline:3px solid Highlight!important;outline-offset:2px}}";
      document.head.appendChild(a11ySt);
    }
  })();
  (function () {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-stem-motion-reduce-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-stem-motion-reduce-css';
    st.textContent = '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }';
    document.head.appendChild(st);
  })();

  (function () {
    if (typeof document === 'undefined' || !document.body || document.getElementById('allo-live-arccity')) return;
    var lr = document.createElement('div');
    lr.id = 'allo-live-arccity';
    lr.setAttribute('aria-live', 'polite');
    lr.setAttribute('aria-atomic', 'true');
    lr.setAttribute('role', 'status');
    lr.className = 'sr-only';
    lr.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(lr);
  })();

  // ── Pin the STEM palette to its LIGHT values on this tool's own root ──
  // The MIRROR of the skatelab/throwlab pin, and for the opposite reason. Arc City
  // paints no ground of its own, so its substrate is the host card -- which is white
  // in the light theme AND white in the dark theme, because stem_lab_module.js
  // deliberately wraps every tool in a white card when the shell is dark (see its
  // comment at ~1633: tools are authored for a light substrate). But --allo-stem-*
  // live on <html>.theme-dark and keep resolving DARK there, so this tool's
  // `INK = var(--allo-stem-text, #0f172a)` came out #e2e8f0 on white: 52 nodes at
  // 1.07-1.23:1, the tool title among them. A tool that does not paint its own
  // ground must not read the themed ink. One inherited definition fixes all 52.
  (function () {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-arccity-palette-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-arccity-palette-css';
    // ★ The `html:not(.theme-contrast)` guard this rule used to carry never
    // excluded anything: stem_lab_module.js stamps `theme-${theme}` on <main>
    // (see its comment at ~102), never on <html>, so the negation matched in
    // EVERY theme and pinned this light ink over the contrast theme's black
    // canvas — the whole tool at 1.05:1, title included. Scope the light pin
    // plainly and let a higher-specificity rule hand contrast back its own
    // tokens. Same failed guard as microbiology, nutritionLab, skatelab, throwlab.
    st.textContent = '#allo-arccity-root{'
      + '--allo-stem-canvas:#ffffff;--allo-stem-panel:#f8fafc;--allo-stem-deeper:#e2e8f0;'
      + '--allo-stem-text:#0f172a;--allo-stem-text-soft:#475569;--allo-stem-border:#cbd5e1;'
      + '--allo-stem-button-bg:#f1f5f9;--allo-stem-button-text:#0f172a;--allo-stem-button-border:#cbd5e1;}'
      + '.theme-dark #allo-arccity-root{'
      + '--allo-stem-canvas:#0f172a;--allo-stem-panel:#1e293b;--allo-stem-deeper:#0b1220;'
      + '--allo-stem-text:#e2e8f0;--allo-stem-text-soft:#94a3b8;--allo-stem-border:#334155;'
      + '--allo-stem-button-bg:#1e293b;--allo-stem-button-text:#e2e8f0;--allo-stem-button-border:#475569;}'
      + '@media screen{.theme-contrast #allo-arccity-root{'
      + '--allo-stem-canvas:#000000;--allo-stem-panel:#000000;--allo-stem-deeper:#000000;'
      + '--allo-stem-text:#ffff00;--allo-stem-text-soft:#ffff00;--allo-stem-border:#ffff00;'
      + '--allo-stem-button-bg:#000000;--allo-stem-button-text:#00ff00;--allo-stem-button-border:#00ff00;}}';
    document.head.appendChild(st);
  })();

  (function () {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-arccity-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-arccity-css';
    st.textContent =
      '#allo-arccity-root [role="slider"]{cursor:pointer;}' +
      '#allo-arccity-root [role="slider"]:focus{outline:3px solid #22d3ee;outline-offset:2px;border-radius:6px;}' +
      '#allo-arccity-root [role="slider"]:focus-visible{outline:3px solid #22d3ee;outline-offset:2px;border-radius:6px;}' +
      '#allo-arccity-root button:focus-visible{outline:2px solid #22d3ee;outline-offset:2px;border-radius:6px;}' +
      '#allo-arccity-root,#allo-arccity-root *{box-sizing:border-box;}' +
      '#allo-arccity-root .arc-battle-options>summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:800;}' +
      '#allo-arccity-root .arc-battle-options>summary::before{content:"\\25B8";margin-right:8px;font-size:11px;line-height:1;opacity:.85;}' +
      '#allo-arccity-root .arc-battle-options[open]>summary::before{content:"\\25BE";}' +
      '#allo-arccity-root .arc-battle-option-group button,#allo-arccity-root .arc-battle-lanes button,#allo-arccity-root .arc-battle-loadout button,#allo-arccity-root .arc-battle-replay button{min-height:40px;}' +
      // ── Play layout. On a wide viewport the board and the authoring controls sit
      // side by side and the board STICKS while you scroll the controls — so
      // "change a number" and "see the curve move" are never separated by a scroll.
      // Below 900px it collapses to the original single column (unchanged order).
      '#allo-arccity-root .arc-play-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start;}' +
      '#allo-arccity-root .arc-board-col,#allo-arccity-root .arc-ctl-col{min-width:0;}' +
      '@media (min-width:900px){' +
      '#allo-arccity-root .arc-play-grid{grid-template-columns:minmax(0,1.35fr) minmax(300px,1fr);}' +
      '#allo-arccity-root .arc-board-col{position:sticky;top:8px;}' +
      '}' +
      // Level chips keep a common width so the strip reads as a route, not ragged text.
      '#allo-arccity-root .arc-level-strip button{min-width:106px;}' +
      // Affordance feedback: depth/brightness only — never a colour-only signal, and
      // every transition is short enough to stay under the reduced-motion bar.
      '#allo-arccity-root button:not(:disabled){transition:filter .12s ease,transform .1s ease,box-shadow .12s ease;}' +
      '#allo-arccity-root button:not(:disabled):hover{filter:brightness(1.12);}' +
      '#allo-arccity-root button:not(:disabled):active{transform:translateY(1px);}' +
      '#allo-arccity-root .arc-fire-btn:not(:disabled):hover{box-shadow:0 0 0 3px rgba(34,211,238,.28);}' +
      '#allo-arccity-root [role="slider"]{transition:background .12s ease;}' +
      '#allo-arccity-root [role="slider"]:hover{background:rgba(148,163,184,.4)!important;}' +
      '#allo-arccity-root .arc-card{border-radius:10px;padding:10px 12px;border:1px solid;}' +
      '#allo-arccity-root .arc-hero-shell{border-radius:16px;padding:14px 16px;margin-bottom:12px;border:1px solid var(--allo-stem-border,#94a3b8);}' +
      '#allo-arccity-root .arc-telemetry-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:800;font-variant-numeric:tabular-nums;}' +
      '#allo-arccity-root .arc-mission-strip{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 11px;border-radius:10px;margin-bottom:8px;border:1px solid var(--allo-stem-border,#94a3b8);}' +
      '#allo-arccity-root .arc-district-group{padding:7px 9px;border-radius:10px;border:1px solid rgba(148,163,184,0.28);}' +
      '@media screen{.theme-contrast #allo-arccity-root .arc-hero-shell,.theme-contrast #allo-arccity-root .arc-mission-strip,.theme-contrast #allo-arccity-root .arc-district-group{background:#000000!important;border:2px solid #ffff00!important;box-shadow:none!important;}}' +
      '@media screen{.theme-contrast #allo-arccity-root .arc-telemetry-pill{background:#000000!important;color:#ffff00!important;border:1px solid #ffff00!important;}}' +
      '@media screen{.theme-contrast #allo-arccity-root [role="tab"][aria-selected="true"]{background:#ffff00!important;color:#000000!important;border-color:#ffff00!important;}}' +
      // Calm board: the idle, always-running animations stop. Everything that only
      // runs in response to an action (the beam draw, the celebration, the co-highlight
      // pop) is left alone — calm reduces ambient noise, it does not mute feedback.
      '#allo-arccity-root.arc-calm .arccity-node-unlit,' +
      '#allo-arccity-root.arc-calm .arccity-halo,' +
      '#allo-arccity-root.arc-calm .arccity-ghost-remainder{animation:none!important;}' +
      '@media (max-width:520px){' +
      '#allo-arccity-root{width:100%;padding:10px!important;overflow-x:hidden;}' +
      '#allo-arccity-root .arc-battle-panel{min-width:0;}' +
      '#allo-arccity-root .arc-battle-option-group{align-items:stretch!important;}' +
      '#allo-arccity-root .arc-battle-option-group button{flex:1 1 135px;margin-left:0!important;}' +
      '#allo-arccity-root .arc-battle-score>*{min-width:0!important;flex:1 1 100%!important;}' +
      '#allo-arccity-root .arc-battle-param-snap{grid-template-columns:minmax(0,1fr)!important;}' +
      '#allo-arccity-root .arc-battle-param-inputs{grid-template-columns:minmax(0,1fr) 76px!important;}' +
      '#allo-arccity-root .arc-battle-lanes button{flex:1 1 90px;min-height:44px;}' +
      '#allo-arccity-root .arc-battle-actions{position:sticky;bottom:0;z-index:4;padding:8px 0 10px;background:var(--allo-stem-surface,#0f172a);border-top:1px solid var(--allo-stem-border,#475569);}' +
      '#allo-arccity-root .arc-battle-actions button{min-height:44px;}' +
      '#allo-arccity-root .arc-param-btn{min-width:44px;min-height:44px;}' +
      '#allo-arccity-root .arc-level-strip button{min-width:0;flex:1 1 132px;}' +
      '#allo-arccity-root .arc-battle-secondary{font-size:12px!important;line-height:1.45;}' +
      '#allo-arccity-root .arc-battle-board{max-height:none!important;}' +
      '}' +
      '@media (max-width:360px){#allo-arccity-root .arc-battle-param-inputs{grid-template-columns:minmax(0,1fr) 72px!important;}}' +
      // success-celebration elements are invisible / un-transformed unless the
      // (reduced-motion-gated) animation reveals them — so reduced-motion is calm.
      '#allo-arccity-root .arccity-burst,#allo-arccity-root .arccity-sparks,#allo-arccity-root .arccity-shock,#allo-arccity-root .arccity-pop{transform-box:fill-box;transform-origin:center;opacity:0;}' +
      '#allo-arccity-root .arccity-flash{opacity:0;pointer-events:none;}' +
      '#allo-arccity-root .arccity-ember{transform-box:fill-box;transform-origin:center;opacity:0;}' +
      '#allo-arccity-root .arccity-node-lit{transform-box:fill-box;transform-origin:center;}' +
      '@keyframes arccityPulse{0%,100%{opacity:1;}50%{opacity:.5;}}' +
      '@keyframes arccityBurst{0%{transform:scale(.3);opacity:.9;}100%{transform:scale(2.7);opacity:0;}}' +
      '@keyframes arccityShock{0%{transform:scale(.4);opacity:.6;}100%{transform:scale(4.2);opacity:0;}}' +
      '@keyframes arccityFlash{0%{opacity:.22;}100%{opacity:0;}}' +
      '@keyframes arccityHalo{0%,100%{opacity:.28;}50%{opacity:.12;}}' +
      '@keyframes arccityStar{0%,100%{opacity:.5;}50%{opacity:.15;}}' +
      '@keyframes arccityBeacon{0%,100%{opacity:.85;}55%{opacity:.12;}}' +
      '@keyframes arccitySparks{0%{transform:scale(.4);opacity:.95;}100%{transform:scale(1.9);opacity:0;}}' +
      '@keyframes arccityEmber{0%{transform:translateY(0) scale(1);opacity:.9;}100%{transform:translateY(-32px) scale(.3);opacity:0;}}' +
      // node power-on punch (squash → overshoot → settle) the instant it lights
      '@keyframes arccityNodePop{0%{transform:scale(.55);}55%{transform:scale(1.22);}100%{transform:scale(1);}}' +
      // big celebration word: snap in, hold, fade
      '@keyframes arccityPop{0%{transform:scale(.5);opacity:0;}22%{transform:scale(1.18);opacity:1;}72%{transform:scale(1);opacity:1;}100%{transform:scale(1);opacity:0;}}' +
      // gates flash bright the moment the beam threads them all
      '@keyframes arccityGateLit{0%{opacity:.35;}45%{opacity:1;}100%{opacity:.85;}}' +
      // beam draws on from the source when fired (dashoffset along its own length)
      '@keyframes arccityBeamDraw{from{stroke-dashoffset:100;}to{stroke-dashoffset:0;}}' +
      // the "would-have-gone" remainder past a block: dashes drift forward, so the
      // path the beam was DENIED reads as motion that stopped, not as a second beam
      '@keyframes arccityGhostFlow{from{stroke-dashoffset:0;}to{stroke-dashoffset:-28;}}' +
      // beam head only appears once the beam has drawn its length
      '@keyframes arccityHeadIn{from{opacity:0;}to{opacity:1;}}' +
      // co-highlight: the equation number you just took hold of gives one pop. The
      // beam-coloured underline that marks it is a STATIC inline style, so this
      // animation is pure emphasis — reduced-motion players lose nothing.
      '@keyframes arccityEqHot{0%{transform:scale(1.32);}60%{transform:scale(.97);}100%{transform:scale(1);}}' +
      // ALL motion is opt-in: nothing animates when the user prefers reduced motion.
      '@media (prefers-reduced-motion: no-preference){' +
      '#allo-arccity-root .arccity-node-unlit{animation:arccityPulse 1.8s ease-in-out infinite;}' +
      '#allo-arccity-root .arccity-node-lit{animation:arccityNodePop .5s cubic-bezier(.34,1.56,.64,1);}' +
      '#allo-arccity-root .arccity-burst{animation:arccityBurst .65s ease-out forwards;}' +
      '#allo-arccity-root .arccity-flash{animation:arccityFlash .5s ease-out forwards;}' +
      '#allo-arccity-root .arccity-shock{animation:arccityShock .6s ease-out forwards;}' +
      '#allo-arccity-root .arccity-sparks{animation:arccitySparks .55s ease-out forwards;}' +
      '#allo-arccity-root .arccity-ember{animation:arccityEmber .8s ease-out forwards;}' +
      '#allo-arccity-root .arccity-pop{animation:arccityPop 1.1s ease-out forwards;}' +
      '#allo-arccity-root .arccity-gate-lit{animation:arccityGateLit .5s ease-out;}' +
      '#allo-arccity-root .arccity-halo{animation:arccityHalo 2.6s ease-in-out infinite;}' +
      '#allo-arccity-root .arccity-star{animation:arccityStar 3.4s ease-in-out infinite;}' +
      '#allo-arccity-root .arccity-beacon{animation:arccityBeacon 2.2s ease-in-out infinite;}' +
      '#allo-arccity-root .arccity-beam-draw{animation:arccityBeamDraw .5s ease-out;}' +
      '#allo-arccity-root .arccity-ghost-remainder{animation:arccityGhostFlow 1.4s linear infinite;}' +
      '#allo-arccity-root .arccity-beam-head{animation:arccityHeadIn .25s ease-out both;}' +
      '#allo-arccity-root .arccity-eq-hot{animation:arccityEqHot .34s cubic-bezier(.34,1.56,.64,1);}' +
      '}';
    document.head.appendChild(st);
  })();

  function announceArc(ctx, msg) {
    try { var el = document.getElementById('allo-live-arccity'); if (el) el.textContent = msg; } catch (e) { }
    try { if (ctx && typeof ctx.announceToSR === 'function') ctx.announceToSR(msg); } catch (e) { }
  }

  function clampStep(val, r) { return snapToRange(val, r); }

  // Detect the active theme by class (default :root / .theme-default = light).
  function arcTheme() {
    try {
      if (document.querySelector('.theme-contrast')) return 'contrast';
      if (document.querySelector('.theme-dark')) return 'dark';
    } catch (e) { }
    return 'light';
  }

  var _arcActiveBeams = [];
  function beamRef(el) {
    if (!el) {
      _arcActiveBeams.forEach(function (beam) {
        try { if (beam && beam._arcAnimId) window.cancelAnimationFrame(beam._arcAnimId); } catch (e) { }
      });
      _arcActiveBeams = [];
      return;
    }
    try {
      var len = el.getTotalLength ? el.getTotalLength() : 0;
      if (!len) return;
      // The bright beam HEAD rides the same path the dash reveal is uncovering, so
      // the light reads as travelling rather than as a line that simply appears.
      // Purely decorative: if the host has no getPointAtLength (jsdom, old engines)
      // the head just stays where the render placed it — the end of the path.
      var head = null;
      try { head = el.ownerSVGElement ? el.ownerSVGElement.querySelector('.arccity-beam-head') : null; } catch (e) { head = null; }
      function moveHead(at) {
        if (!head || !el.getPointAtLength) return;
        try { var pt = el.getPointAtLength(at); head.setAttribute('cx', pt.x); head.setAttribute('cy', pt.y); } catch (e) { }
      }
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) { el.style.strokeDasharray = 'none'; el.style.strokeDashoffset = '0'; moveHead(len); return; }
      if (el._arcAnimated) return;
      _arcActiveBeams.push(el);
      el._arcAnimated = true;
      el.style.strokeDasharray = String(len);
      el.style.strokeDashoffset = String(len);
      var start = null, dur = 850;
      function step(ts) {
        if (!el || !el.isConnected) {
          el._arcAnimId = null;
          _arcActiveBeams = _arcActiveBeams.filter(function (beam) { return beam !== el; });
          return;
        }
        if (start === null) start = ts;
        var prog = Math.min(1, (ts - start) / dur);
        el.style.strokeDashoffset = String(len * (1 - prog));
        moveHead(len * prog);
        if (prog < 1) { el._arcAnimId = window.requestAnimationFrame(step); }
        else {
          el._arcAnimId = null;
          _arcActiveBeams = _arcActiveBeams.filter(function (beam) { return beam !== el; });
        }
      }
      el._arcAnimId = window.requestAnimationFrame(step);
    } catch (e) {
      _arcActiveBeams = _arcActiveBeams.filter(function (beam) { return beam !== el; });
      try { el.style.strokeDashoffset = '0'; } catch (e2) { }
    }
  }

  // ── Audio: OFF by default (§7.3), always redundant to the text/announce,
  // max gain ~0.1, never autoplay, fully try/catch (no AudioContext → no-op). ──
  var _arcAC = null;
  function getArcAC() {
    try {
      if (typeof window === 'undefined') return null;
      if ((typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) || !!window._alloGlobalMute) return null;
      if (!_arcAC && (window.AudioContext || window.webkitAudioContext)) _arcAC = (window.StemLab && window.StemLab.audioContext ? window.StemLab.audioContext() : new (window.AudioContext || window.webkitAudioContext)());
      if (_arcAC && _arcAC.state === 'suspended') { try { _arcAC.resume(); } catch (e) { } }
    } catch (e) { _arcAC = null; }
    return _arcAC;
  }
  function arcTone(freq, dur, type, vol, delay) {
    var ac = getArcAC(); if (!ac) return;
    try {
      var t0 = ac.currentTime + (delay || 0);
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(Math.min(0.1, vol == null ? 0.06 : vol), t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + (dur || 0.12));
      o.connect(g); g.connect(ac.destination);
      o.start(t0); o.stop(t0 + (dur || 0.12) + 0.02);
    } catch (e) { }
  }
  function sfxFire() {
    var ac = getArcAC(); if (!ac) return;
    try {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(420, ac.currentTime); o.frequency.exponentialRampToValueAtTime(720, ac.currentTime + 0.12);
      g.gain.setValueAtTime(0.06, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.16);
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.18);
    } catch (e) { }
  }
  function sfxHit() { arcTone(660, 0.12, 'sine', 0.07, 0.16); arcTone(990, 0.16, 'sine', 0.07, 0.27); }   // pleasant two-note chime
  function sfxBlock() { arcTone(150, 0.16, 'sine', 0.08, 0.16); }                                          // soft low thud

  // ── Optional Three.js Circuit Clash projection. ────────────────────────────
  // This component is a visual peer of the always-present tactical SVG. It never
  // adjudicates shots, never owns match state, and renders only when state/size
  // changes. That keeps idle Chromebook GPU use near zero.
  function clearArcBattle3DGroup(group) {
    if (!group) return;
    while (group.children.length) {
      var child = group.children.pop();
      if (child.geometry && child.geometry.dispose) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach(function (m) { if (m && m.dispose) m.dispose(); });
        else if (child.material.dispose) child.material.dispose();
      }
    }
  }

  function disposeArcBattle3D(pack) { arcDisposePack(pack); }

  function syncArcBattle3D(pack, rawBattle) {
    if (!pack || !pack.THREE) return;
    var THREE = pack.THREE, battle = normalizeBattleState(rawBattle);
    var arenaCfg = battleArena(battle.arena), laneMeta = arenaCfg.lanes, hiContrast = !!pack.hiContrast;
    var replayComparison3D = battle.status === 'won' ? battleReplayComparison(battle) : null;
    for (var seat = 0; seat < 2; seat++) {
      for (var lane = 0; lane < 3; lane++) {
        var relay = pack.relays[seat][lane], online = battle.shields[seat][lane];
        var color = arcLaneColor(arenaCfg, lane, hiContrast ? 'contrast' : 'dark');
        relay.material.color.set(online ? color : (hiContrast ? '#8a8a8a' : '#334155'));
        relay.material.emissive.set(online ? color : '#000000');
        relay.material.emissiveIntensity = online ? 0.8 : 0;
        relay.material.opacity = online ? 1 : 0.38;
        if (relay.userData.halo) relay.userData.halo.material.opacity = online ? 0.55 : 0.08;
      }
    }
    // The lane the active player is aiming down glows brighter than its neighbours.
    if (pack.laneGlows) {
      var activeLaneNo = (battle.status === 'won' || battle.handoff) ? -1 : battle.selectedLane[battle.turn];
      pack.laneGlows.forEach(function (g, li) { g.material.opacity = li === activeLaneNo ? 0.2 : 0.07; });
    }
    clearArcBattle3DGroup(pack.trailGroup);
    function addTrail(samples, shooter, laneNo, color, opacity, dashed, killX) {
      var pts = [];
      for (var i = 0; i < samples.length; i++) {
        var pt = samples[i];
        if (killX != null && pt.x > killX + 0.001) continue;
        if (!isFinite(pt.y) || pt.y < -1 || pt.y > 9) continue;
        var gx = shooter === 0 ? -5 + pt.x : 5 - pt.x;
        pts.push(new THREE.Vector3(gx, Math.max(0.03, pt.y * 0.52), [-3, 0, 3][laneNo]));
      }
      if (pts.length < 2) return;
      // The live preview and the selected replay are solid, bright beams: draw them as
      // glowing tubes (history and denied paths stay as thin dashed lines).
      if (!dashed && opacity >= 0.9) {
        var tube = arcTube(THREE, pts, 0.06, color, 1);
        if (tube) {
          pack.trailGroup.add(tube);
          var floor = arcTube(THREE, pts.map(function (p) { return new THREE.Vector3(p.x, 0.012, p.z); }), 0.13, color, 0.2);
          if (floor) { floor.material.blending = THREE.AdditiveBlending; floor.material.depthWrite = false; pack.trailGroup.add(floor); }
          return pts;
        }
      }
      var geo = new THREE.BufferGeometry().setFromPoints(pts);
      var mat = dashed
        ? new THREE.LineDashedMaterial({ color: color, transparent: true, opacity: opacity, dashSize: 0.25, gapSize: 0.16 })
        : new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: opacity });
      var line = new THREE.Line(geo, mat);
      if (dashed && line.computeLineDistances) line.computeLineDistances();
      pack.trailGroup.add(line);
      return pts;
    }
    battle.trails.forEach(function (trail, trailIndex) {
      var selectedReplay = battle.status === 'won' && trailIndex === battle.replayIndex;
      var comparedReplay = replayComparison3D && replayComparison3D.comparable && trailIndex === replayComparison3D.previousIndex;
      var trailColor = selectedReplay ? '#ffffff' : (comparedReplay ? '#94a3b8' : (trail.weapon === 'phase' ? '#ffffff' : arcLaneColor(arenaCfg, trail.lane, hiContrast ? 'contrast' : 'dark')));
      var trailOpacity = selectedReplay ? 1 : (comparedReplay ? 0.72 : (battle.status === 'won' ? 0.16 : (trail.weapon === 'phase' ? 0.95 : 0.58)));
      var trailDashed = selectedReplay ? false : (comparedReplay ? true : (trail.weapon === 'phase' ? false : trail.result !== 'hit'));
      var renderedPoints = addTrail(trail.samples || [], trail.seat, trail.lane, trailColor, trailOpacity, trailDashed, trail.killedAt && trail.killedAt.x);
      if (selectedReplay && renderedPoints && renderedPoints.length) {
        var endpoint = renderedPoints[renderedPoints.length - 1];
        var replayGeo = new THREE.SphereGeometry(0.12, 10, 8);
        var replayMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
        var replayMarker = new THREE.Mesh(replayGeo, replayMat);
        replayMarker.position.copy(endpoint);
        pack.trailGroup.add(replayMarker);
      }
    });
    if (battle.status !== 'won' && !battle.handoff && battle.assist !== 'challenge' && !(battle.mode === 'cpu' && battle.turn === 1)) {
      var activeSeat = battle.turn, activeLane = battle.selectedLane[activeSeat];
      var previewLevel = battleLane(activeLane, battle.arena);
      var preview = sampleCurve(previewLevel, battle.drafts[activeSeat][activeLane]);
      var previewBase = classifyShot(previewLevel, battle.drafts[activeSeat][activeLane]);
      var previewWeapon = battle.trailRule === 'walls' && battle.weapon[activeSeat] === 'phase' && battle.phaseCharges[activeSeat] > 0 ? 'phase' : 'standard';
      var previewResult = previewWeapon === 'phase' ? previewBase : (battleTrailCollision(previewLevel, preview, battle, activeSeat, activeLane, previewBase) || previewBase);
      addTrail(preview, activeSeat, activeLane, previewWeapon === 'phase' ? '#ffffff' : (activeSeat === 0 ? '#e0ffff' : '#ffe4f3'), 0.95, previewWeapon !== 'phase', previewResult.killedAt && previewResult.killedAt.x);
      if (previewResult.result === 'trail' && previewResult.killedAt) {
        var impact = previewResult.killedAt, impactX = activeSeat === 0 ? -5 + impact.x : 5 - impact.x;
        var impactGeo = new THREE.SphereGeometry(0.13, 10, 8);
        var impactMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
        var impactMarker = new THREE.Mesh(impactGeo, impactMat);
        impactMarker.position.set(impactX, Math.max(0.03, impact.y * 0.52), [-3, 0, 3][activeLane]);
        pack.trailGroup.add(impactMarker);
      }
    }
    arcRenderPack(pack);
  }

  function ArcCityBattle3D(props) {
    var React = props.React, h = React.createElement;
    var canvasRef = React.useRef(null), packRef = React.useRef(null);
    var statusHook = React.useState('loading'), status = statusHook[0], setStatus = statusHook[1];
    React.useEffect(function () {
      var disposed = false, resizeObserver = null;
      var canvas = canvasRef.current;
      if (!canvas || !window.StemLab || typeof window.StemLab.ensureThree !== 'function') {
        setStatus('unavailable');
        return function () { };
      }
      window.StemLab.ensureThree({ orbit: false, failMessage: 'The 3D engine could not load. The tactical battle view remains available.' }).then(function (THREE) {
        if (disposed || !canvas) return;
        if (!THREE || typeof THREE.Scene !== 'function') { setStatus('unavailable'); return; }
        var arenaConfig = battleArena(props.battle.arena);
        var scene = new THREE.Scene();
        var hiContrast = props.theme === 'contrast';
        scene.background = new THREE.Color(hiContrast ? 0x000000 : 0x050712);
        // No haze on the contrast theme — it washes far edges toward the background.
        if (!hiContrast) scene.fog = new THREE.Fog(0x050712, 14, 30);
        var camera = new THREE.PerspectiveCamera(48, 2, 0.1, 100);
        camera.position.set(11.5, 8.5, 13.5); camera.lookAt(0, 1.5, 0);
        var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
        // A context lost AFTER init used to leave the arena black with no message and
        // no way back. preventDefault is required or the context can never be restored;
        // then reuse the SAME 'unavailable' status the load-failure path sets, which
        // points the student at the complete 2D tactical view.
        if (!canvas._arcLossBound) {
          canvas._arcLossBound = true;
          canvas.addEventListener('webglcontextlost', function (ev) {
            // releaseGl force-loses a canvas after teardown removes it; that is a
            // normal exit, not a failure. A real loss happens on a canvas still on the page.
            if (!canvas.isConnected) return;
            ev.preventDefault();
            console.warn('[ArcCity] WebGL context lost — falling back to the tactical view');
            setStatus('unavailable');
          });
        }
        renderer.setPixelRatio(_arcClampedDpr());
        if ('outputEncoding' in renderer && THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
        scene.add(new THREE.HemisphereLight(0xbae6fd, 0x182234, 0.90));
        var keyLight = new THREE.DirectionalLight(0xffe0b2, 0.85); keyLight.position.set(6, 9, 7); scene.add(keyLight);
        var rimLight = new THREE.DirectionalLight(0x38bdf8, 0.42); rimLight.position.set(-7, 5, -6); scene.add(rimLight);
        var ground = new THREE.Mesh(new THREE.PlaneGeometry(12, 9), new THREE.MeshPhongMaterial({ color: hiContrast ? 0x000000 : 0x090d20, shininess: 25 }));
        ground.rotation.x = -Math.PI / 2; ground.position.y = -0.04; scene.add(ground);
        var grid = new THREE.GridHelper(12, 24, hiContrast ? 0xffffff : 0x22d3ee, hiContrast ? 0x9aa4b2 : 0x24304b); grid.scale.z = 0.72; scene.add(grid);
        if (!hiContrast) {
          scene.add(arcSkyDome(THREE, '#22d3ee'));
          scene.add(arcStarField(THREE, 21, 380, 60));
          scene.add(arcHorizonGlow(THREE, 0xf59e0b, 90, 5.5, -17));
        }
        var laneZ = [-3, 0, 3], laneGlows = [];
        for (var li = 0; li < 3; li++) {
          var laneGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-5.4, 0.03, laneZ[li]), new THREE.Vector3(5.4, 0.03, laneZ[li])]);
          scene.add(new THREE.Line(laneGeo, new THREE.LineBasicMaterial({ color: arcLaneColor(arenaConfig, li, hiContrast ? 'contrast' : 'dark'), transparent: true, opacity: hiContrast ? 0.7 : 0.28 })));
          var laneGlow = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.1), new THREE.MeshBasicMaterial({ color: arcLaneColor(arenaConfig, li, hiContrast ? 'contrast' : 'dark'), transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false }));
          laneGlow.rotation.x = -Math.PI / 2; laneGlow.position.set(0, 0.01, laneZ[li]); scene.add(laneGlow); laneGlows.push(laneGlow);
        }
        var relays = [[], []];
        for (var defender = 0; defender < 2; defender++) {
          for (var laneNo = 0; laneNo < 3; laneNo++) {
            var relayLevel = battleLane(laneNo, arenaConfig.id), shooter = defender === 1 ? 0 : 1;
            var rx = shooter === 0 ? -5 + relayLevel.node.x : 5 - relayLevel.node.x;
            var relayColor = arcLaneColor(arenaConfig, laneNo, hiContrast ? 'contrast' : 'dark');
            var relayMat = new THREE.MeshPhongMaterial({ color: relayColor, emissive: relayColor, emissiveIntensity: 0.8, transparent: true });
            var relay = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), relayMat);
            relay.position.set(rx, Math.max(0.28, relayLevel.node.y * 0.52), laneZ[laneNo]);
            scene.add(relay); relays[defender][laneNo] = relay;
            if (!hiContrast) { var relayHalo = arcHaloSprite(THREE, relayColor, 1.6, 0.55); relayHalo.position.copy(relay.position); scene.add(relayHalo); relay.userData.halo = relayHalo; }
          }
        }
        // Mirror each selected arena's wall and gate markers into both firing directions.
        for (var obstacleLane = 0; obstacleLane < 3; obstacleLane++) {
          var obstacleLevel = battleLane(obstacleLane, arenaConfig.id), obstacleColor = arcLaneColor(arenaConfig, obstacleLane, hiContrast ? 'contrast' : 'dark');
          (obstacleLevel.walls || []).forEach(function (wallSpec) {
            var wallHeight = Math.max(0.2, wallSpec.height * 0.52);
            var wallX = -5 + wallSpec.x;
            var wall = new THREE.Mesh(new THREE.BoxGeometry(0.24, wallHeight, 0.72), new THREE.MeshPhongMaterial({ color: 0x64748b, emissive: 0x101827 }));
            wall.position.set(wallX, wallHeight / 2, laneZ[obstacleLane]);
            scene.add(wall);
            var wallMirror = wall.clone(); wallMirror.material = wall.material.clone(); wallMirror.position.x = -wallX;
            scene.add(wallMirror);
          });
          (obstacleLevel.gates || []).forEach(function (gate) {
            var px = -5 + gate.x, center = (gate.lo + gate.hi) * 0.26;
            var post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.8, 0.32), new THREE.MeshPhongMaterial({ color: obstacleColor, emissive: obstacleColor, transparent: true, opacity: 0.62 }));
            post.position.set(px, center, laneZ[obstacleLane]);
            scene.add(post);
            var mirror = post.clone(); mirror.material = post.material.clone(); mirror.position.x = -px;
            scene.add(mirror);
          });
        }
        var trailGroup = new THREE.Group(); scene.add(trailGroup);
        // Neon skyline behind the far lane (decorative; the lanes, relays and beams are untouched).
        var arenaGround = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshPhongMaterial({ color: hiContrast ? 0x000000 : 0x06091a, shininess: 10, transparent: !hiContrast, opacity: hiContrast ? 1 : 0.88 }));
        arenaGround.rotation.x = -Math.PI / 2; arenaGround.position.y = -0.08; scene.add(arenaGround);
        var arenaCity = arcBuildCity(THREE, 77, [arcLaneColor(arenaConfig, 0, hiContrast ? 'contrast' : 'dark'), arcLaneColor(arenaConfig, 1, hiContrast ? 'contrast' : 'dark'), arcLaneColor(arenaConfig, 2, hiContrast ? 'contrast' : 'dark')], { count: 28, spread: 9, xShift: -4, zNear: -7, zFar: -14, hiContrast: hiContrast });
        scene.add(arenaCity);
        if (!hiContrast) scene.add(arcReflectCity(THREE, arenaCity));
        var pack = { THREE: THREE, scene: scene, camera: camera, renderer: renderer, relays: relays, trailGroup: trailGroup, laneGlows: laneGlows, hiContrast: hiContrast, disposed: false };
        packRef.current = pack;
        function resize() {
          if (disposed || !canvas.parentElement) return;
          var width = Math.max(280, canvas.parentElement.clientWidth || 640), height = Math.max(220, Math.min(380, width * 0.52));
          arcResizePack(pack, width, height);
          arcRenderPack(pack);
        }
        resize();
        if (window.ResizeObserver) { resizeObserver = new window.ResizeObserver(resize); resizeObserver.observe(canvas.parentElement); }
        syncArcBattle3D(pack, props.battle);
        if (!hiContrast) arcAttachBloom(pack, { threshold: 0.6, strength: 0.8, radius: 0.35 }, function () { resize(); });
        setStatus('ready');
      }).catch(function () { if (!disposed) setStatus('unavailable'); });
      return function () {
        disposed = true;
        if (resizeObserver) resizeObserver.disconnect();
        disposeArcBattle3D(packRef.current); packRef.current = null;
      };
    }, []);
    React.useEffect(function () { if (packRef.current) syncArcBattle3D(packRef.current, props.battle); }, [props.battle]);
    return h('div', { style: { position: 'relative', marginBottom: 10, border: '1px solid rgba(34,211,238,0.35)', borderRadius: 12, overflow: 'hidden', background: '#050712' } },
      h('canvas', { ref: canvasRef, 'aria-hidden': 'true', style: { display: 'block', width: '100%', minHeight: 220 } }),
      status !== 'ready' ? h('div', { role: 'status', style: { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', padding: 20, color: '#e2e8f0', background: 'rgba(5,7,18,0.88)', textAlign: 'center', fontSize: 12 } }, status === 'unavailable' ? '3D unavailable. Continue in the complete tactical view below.' : 'Loading the optional 3D arena…') : null,
      h('div', { style: { padding: '6px 10px', color: '#cbd5e1', fontSize: 11 } }, 'Visual 3D projection — match rules and controls remain in the tactical view below.'));
  }

  // ── Shared Three.js helpers for the optional 3D views (the Play "City view" and
  // the Circuit Clash arena). Everything here is sighted-only decoration: the SVG
  // boards stay the accessible, authoritative surfaces, and nothing in this block
  // adjudicates a shot or owns match state. Every GPU-facing call is try/caught so
  // a failing addon or a lost context can never take the tool down. ──────────
  var ARC_POSTFX_URLS = [
    'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/CopyShader.js',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/LuminosityHighPassShader.js',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/EffectComposer.js',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/RenderPass.js',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/ShaderPass.js',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/UnrealBloomPass.js'
  ];
  var _arcPostFXPromise = null;
  function arcPostFXReady() { return !!(window.THREE && window.THREE.EffectComposer && window.THREE.RenderPass && window.THREE.UnrealBloomPass); }
  // The r128 example addons depend on each other in order, so they load one at a
  // time; the shared promise means the Play view and the arena never double-load.
  function arcLoadPostFX() {
    if (arcPostFXReady()) return Promise.resolve(true);
    if (window._isDesktopBundledApp === true) return Promise.resolve(false);
    if (_arcPostFXPromise) return _arcPostFXPromise;
    _arcPostFXPromise = new Promise(function (resolve) {
      var i = 0;
      (function next() {
        if (i >= ARC_POSTFX_URLS.length) { resolve(arcPostFXReady()); return; }
        try {
          var s = document.createElement('script'); var _sri = ["sha384-nhO9toQuMo5osCuA0l+YFpSqscZWxDu251Bnho2gD3kSPv1neEwHg0LyEmrA+mPj","sha384-mY+ii969jnDCI2HjRHftH2NZVkIO5ZGUkcnGCg3oVJ3kVstWQXwerYWBg+nbUG4R","sha384-GkidzTYmQg24v13sa3xhBBbvOLbVLO1QxfyKLdOWweQqNqS/iWwUst2T1fER2Xrg","sha384-2EpLreWSFuZsk4hcSplXLhlHd/wzvDNF907bTGIXSXM0SlhJNzy4YK0DhBFvkFEs","sha384-I3lsvPeDJYFrEAzn/TA0yhc/SCYKwpyfyq8lKzHYKohu43H9f7xc/Q9ZWgSVUDl3","sha384-aVQ2QnWkoxhOefDB0YZB64OPVzujvccydpcC7UqMDJUK0ChwA382zOHmrWHGDRRa"]; s.src = ARC_POSTFX_URLS[i]; s.integrity = _sri[i]; s.crossOrigin = 'anonymous'; s.referrerPolicy = 'no-referrer'; s.async = false;
          s.onload = function () { i++; next(); }; s.onerror = function () { i++; next(); };
          document.head.appendChild(s);
        } catch (e) { resolve(false); }
      })();
    });
    return _arcPostFXPromise;
  }
  function arcReducedMotion() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  function arcLowPower() { return arcReducedMotion() || (!!navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4); }

  // Guarded bloom (the house pattern): plain render until the addons arrive, every
  // op try/caught with fallback to plain render, kill-switch
  // window.AlloPostFXEnabled === false, half-res + gentler strength on low power.
  function arcAttachBloom(pack, opts, onReady) {
    opts = opts || {};
    pack.composer = null;
    if (window.AlloPostFXEnabled === false) return;
    arcLoadPostFX().then(function (ok) {
      if (!ok || pack.disposed) return;
      try {
        var T = window.THREE, lp = arcLowPower(), rs = lp ? 0.5 : 1;
        var size = new T.Vector2(); pack.renderer.getSize(size);
        var cc = new T.EffectComposer(pack.renderer);
        cc.addPass(new T.RenderPass(pack.scene, pack.camera));
        var bloom = new T.UnrealBloomPass(new T.Vector2(Math.max(1, Math.round(size.x * rs)), Math.max(1, Math.round(size.y * rs))), (opts.strength || 0.9) * (lp ? 0.7 : 1), opts.radius || 0.4, opts.threshold || 0.72);
        cc.addPass(bloom);
        pack.composer = cc;
        if (onReady) onReady();
      } catch (e) { pack.composer = null; }
    });
  }
  function arcRenderPack(pack) {
    if (!pack || pack.disposed) return;
    if (pack.composer) {
      try { pack.composer.render(); return; } catch (e) { pack.composer = null; }
    }
    try { pack.renderer.render(pack.scene, pack.camera); } catch (e) { }
  }
  function arcResizePack(pack, width, height) {
    try {
      pack.renderer.setSize(width, height, false);
      pack.camera.aspect = width / height; pack.camera.updateProjectionMatrix();
      if (pack.composer) pack.composer.setSize(width, height);
    } catch (e) { }
  }
  function arcDisposeObject(obj) {
    if (obj.geometry && obj.geometry.dispose) obj.geometry.dispose();
    if (obj.material) {
      var mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach(function (m) {
        if (!m) return;
        ['map', 'bumpMap', 'normalMap', 'roughnessMap'].forEach(function (slot) {
          var tx = m[slot];
          if (tx && tx !== _arcGlowTex && tx !== _arcHazardTex && tx.dispose) tx.dispose();
        });
        if (m.dispose) m.dispose();
      });
    }
  }
  function arcClearGroup(group) {
    if (!group) return;
    while (group.children.length) {
      var child = group.children.pop();
      if (child.traverse) child.traverse(arcDisposeObject); else arcDisposeObject(child);
    }
  }
  function arcDisposePack(pack) {
    if (!pack) return;
    pack.disposed = true;
    try { if (pack.raf) cancelAnimationFrame(pack.raf); } catch (e) { }
    try {
      if (pack.composer) { (pack.composer.passes || []).forEach(function (p) { if (p && p.dispose) p.dispose(); }); if (pack.composer.dispose) pack.composer.dispose(); pack.composer = null; }
      pack.scene.traverse(arcDisposeObject);
      // Force the context loss BEFORE dispose(): dispose() alone does not release a
      // WebGL context, and a Chromebook allows only a handful of live ones.
      if (pack.renderer) { if (pack.renderer.forceContextLoss) pack.renderer.forceContextLoss(); pack.renderer.dispose(); }
    } catch (e) { }
  }
  // Deterministic PRNG so the skyline is the same city on every visit.
  function arcSeededRandom(seed) {
    var s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function arcSkyDome(THREE, tintHex) {
    var geo = new THREE.SphereGeometry(54, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.56);
    var dome;
    if (typeof THREE.ShaderMaterial === 'function') {
      var skyUniforms = {
        uTime: { value: 3.2 },
        uTint: { value: new THREE.Color(tintHex || '#22d3ee') },
        uSunDir: { value: new THREE.Vector3(0.42, 0.20, -0.88).normalize() }
      };
      var skyMat = new THREE.ShaderMaterial({
        uniforms: skyUniforms,
        vertexShader: [
          'varying vec3 vDir;',
          'void main() {',
          '  vDir = normalize(position);',
          '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
          '}'
        ].join('\n'),
        fragmentShader: [
          'uniform float uTime;',
          'uniform vec3 uTint;',
          'uniform vec3 uSunDir;',
          'varying vec3 vDir;',
          'float skyHash(vec2 p) {',
          '  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);',
          '}',
          'float skyNoise(vec2 p) {',
          '  vec2 i = floor(p);',
          '  vec2 f = fract(p);',
          '  vec2 u = f * f * (3.0 - 2.0 * f);',
          '  return mix(mix(skyHash(i), skyHash(i + vec2(1.0, 0.0)), u.x), mix(skyHash(i + vec2(0.0, 1.0)), skyHash(i + vec2(1.0, 1.0)), u.x), u.y);',
          '}',
          'float skyFbm(vec2 p) {',
          '  float v = 0.0;',
          '  float a = 0.5;',
          '  for (int i = 0; i < 3; i++) {',
          '    v += a * skyNoise(p);',
          '    p = p * 2.04 + vec2(19.3, 7.1);',
          '    a *= 0.5;',
          '  }',
          '  return v;',
          '}',
          'void main() {',
          '  vec3 d = normalize(vDir);',
          '  float h = clamp(d.y, 0.0, 1.0);',
          '  vec3 goldenHorizon = mix(vec3(0.88, 0.48, 0.24), uTint, 0.24);',
          '  vec3 twilightMid = mix(vec3(0.11, 0.14, 0.30), uTint * 0.42, 0.22);',
          '  vec3 zenith = vec3(0.02, 0.03, 0.08);',
          '  vec3 rayleigh = mix(goldenHorizon, twilightMid, smoothstep(0.0, 0.28, h));',
          '  rayleigh = mix(rayleigh, zenith, pow(smoothstep(0.20, 0.96, h), 0.85));',
          '  float sunCos = max(dot(d, normalize(uSunDir)), 0.0);',
          '  float mieHalo = pow(sunCos, 9.0) * 0.58 + pow(sunCos, 64.0) * 0.85;',
          '  vec3 mieCol = vec3(1.0, 0.72, 0.38) * mieHalo * (1.0 - smoothstep(0.45, 0.95, h));',
          '  vec2 cloudUv = d.xz / (d.y + 0.18) * 1.45 + vec2(uTime * 0.022, -uTime * 0.009);',
          '  float cDensity = skyFbm(cloudUv);',
          '  float cMask = smoothstep(0.46, 0.80, cDensity) * smoothstep(0.03, 0.20, h) * smoothstep(0.88, 0.26, h);',
          '  vec3 cloudLit = mix(twilightMid * 1.35 + uTint * 0.18, vec3(1.0, 0.76, 0.48), pow(sunCos, 3.0) * 0.82 + 0.15);',
          '  vec3 col = rayleigh + mieCol;',
          '  col = mix(col, cloudLit, cMask * 0.56);',
          '  float horizonMist = exp(-h * 11.0);',
          '  col += mix(vec3(0.95, 0.56, 0.28), uTint, 0.35) * horizonMist * 0.28;',
          '  gl_FragColor = vec4(col, 1.0);',
          '}'
        ].join('\n'),
        side: THREE.BackSide,
        depthWrite: false,
        fog: false
      });
      dome = new THREE.Mesh(geo, skyMat);
      dome.userData.shaderUniforms = skyUniforms;
    } else {
      var pos = geo.attributes.position;
      var cols = new Float32Array(pos.count * 3);
      var goldenHorizon = new THREE.Color(0xd97742).lerp(new THREE.Color(tintHex || '#22d3ee'), 0.28);
      var twilightMid = new THREE.Color(0x1b2144);
      var zenith = new THREE.Color(0x050712);
      var tmp = new THREE.Color();
      for (var i = 0; i < pos.count; i++) {
        var h = Math.max(0, Math.min(1, pos.getY(i) / 48));
        if (h < 0.24) tmp.copy(goldenHorizon).lerp(twilightMid, h / 0.24);
        else tmp.copy(twilightMid).lerp(zenith, Math.pow((h - 0.24) / 0.76, 0.85));
        cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      dome = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
        vertexColors: true, side: THREE.BackSide, depthWrite: false, fog: false
      }));
    }
    dome.position.y = -2;
    dome.renderOrder = -2;
    return dome;
  }
  function arcWaterfrontCanopy(THREE, seed, tintHex) {
    var rnd = arcSeededRandom(seed), group = new THREE.Group();
    // Gerstner / FBM specular golden-hour waterfront ribbon along the promenade
    var waterMat, waterGeo;
    if (typeof THREE.ShaderMaterial === 'function') {
      var waterUniforms = {
        uTime: { value: 2.8 },
        uTint: { value: new THREE.Color(tintHex || '#38bdf8') },
        uSunDir: { value: new THREE.Vector3(0.42, 0.22, -0.88).normalize() }
      };
      waterGeo = new THREE.PlaneGeometry(36, 1.65, 64, 12);
      waterMat = new THREE.ShaderMaterial({
        uniforms: waterUniforms,
        vertexShader: [
          'uniform float uTime;',
          'varying vec2 vUv;',
          'varying vec3 vWorldPos;',
          'varying vec3 vWaveN;',
          'void main() {',
          '  vUv = uv;',
          '  vec3 p = position;',
          '  float w1 = sin(p.x * 1.45 + uTime * 1.7 + p.y * 2.4) * 0.014;',
          '  float w2 = cos(p.x * 2.85 - uTime * 2.3 + p.y * 3.8) * 0.008;',
          '  float w3 = sin((p.x + p.y) * 4.4 + uTime * 1.3) * 0.005;',
          '  p.z += w1 + w2 + w3;',
          '  float dx = cos(p.x * 1.45 + uTime * 1.7 + p.y * 2.4) * 0.020 - sin(p.x * 2.85 - uTime * 2.3 + p.y * 3.8) * 0.022;',
          '  float dy = cos(p.x * 1.45 + uTime * 1.7 + p.y * 2.4) * 0.033 - sin(p.x * 2.85 - uTime * 2.3 + p.y * 3.8) * 0.030;',
          '  vec4 wp = modelMatrix * vec4(p, 1.0);',
          '  vWorldPos = wp.xyz;',
          '  vWaveN = normalize(vec3(-dx * 2.4, 1.0, -dy * 2.4));',
          '  gl_Position = projectionMatrix * viewMatrix * wp;',
          '}'
        ].join('\n'),
        fragmentShader: [
          'uniform float uTime;',
          'uniform vec3 uTint;',
          'uniform vec3 uSunDir;',
          'varying vec2 vUv;',
          'varying vec3 vWorldPos;',
          'varying vec3 vWaveN;',
          'float wHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
          'float wNoise(vec2 p) {',
          '  vec2 i = floor(p); vec2 f = fract(p);',
          '  vec2 u = f * f * (3.0 - 2.0 * f);',
          '  return mix(mix(wHash(i), wHash(i + vec2(1.0, 0.0)), u.x), mix(wHash(i + vec2(0.0, 1.0)), wHash(i + vec2(1.0, 1.0)), u.x), u.y);',
          '}',
          'float wFbm(vec2 p) {',
          '  float v = 0.0; float a = 0.5;',
          '  for (int k = 0; k < 3; k++) { v += a * wNoise(p); p = p * 2.05 + vec2(11.3, 23.7); a *= 0.5; }',
          '  return v;',
          '}',
          'void main() {',
          '  vec2 rUv = vWorldPos.xz * vec2(0.95, 2.6);',
          '  float n1 = wFbm(rUv + vec2(uTime * 0.32, -uTime * 0.18));',
          '  float n2 = wFbm(rUv * 1.9 - vec2(uTime * 0.24, uTime * 0.28));',
          '  vec3 N = normalize(vWaveN + vec3((n1 - 0.5) * 0.34, 0.0, (n2 - 0.5) * 0.42));',
          '  vec3 V = normalize(cameraPosition - vWorldPos);',
          '  float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.6);',
          '  vec3 L = normalize(uSunDir);',
          '  vec3 H = normalize(L + V);',
          '  float sunGlint = pow(max(dot(N, H), 0.0), 54.0) * (0.65 + 0.75 * n2);',
          '  float sunPath = smoothstep(7.5, 0.4, abs(vWorldPos.x - 4.2)) * pow(max(dot(N, H), 0.0), 14.0);',
          '  float caustic = pow(clamp(n1 * n2 * 2.1, 0.0, 1.0), 2.4);',
          '  vec3 deepWater = vec3(0.03, 0.13, 0.22);',
          '  vec3 skyReflect = mix(vec3(0.14, 0.24, 0.44), vec3(0.92, 0.58, 0.30), 0.38) + uTint * 0.22;',
          '  vec3 col = mix(deepWater, skyReflect, clamp(fres * 0.85 + 0.14, 0.0, 1.0));',
          '  col += mix(uTint, vec3(0.45, 0.92, 1.0), 0.5) * caustic * 0.28;',
          '  col += vec3(1.0, 0.84, 0.52) * (sunGlint * 1.25 + sunPath * 0.55);',
          '  float shoreEdge = smoothstep(0.18, 0.0, vUv.y) + smoothstep(0.82, 1.0, vUv.y);',
          '  col += vec3(0.65, 0.94, 1.0) * shoreEdge * (0.14 + 0.18 * n1);',
          '  gl_FragColor = vec4(col, 0.90);',
          '}'
        ].join('\n'),
        transparent: true
      });
      group.userData.shaderUniforms = waterUniforms;
    } else {
      waterGeo = new THREE.PlaneGeometry(36, 1.65);
      waterMat = typeof THREE.MeshPhysicalMaterial === 'function'
        ? new THREE.MeshPhysicalMaterial({ color: 0x0b2e44, roughness: 0.14, metalness: 0.55, clearcoat: 0.9, clearcoatRoughness: 0.10, transparent: true, opacity: 0.86 })
        : new THREE.MeshPhongMaterial({ color: 0x0b2e44, shininess: 95, specular: 0x7dd3fc, transparent: true, opacity: 0.86 });
    }
    var water = new THREE.Mesh(waterGeo, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -0.004, -3.55);
    group.add(water);
    // Warm promenade shoreline glow strip
    var shore = new THREE.Mesh(new THREE.PlaneGeometry(34, 0.08), new THREE.MeshBasicMaterial({
      color: 0xfde68a, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    shore.rotation.x = -Math.PI / 2; shore.position.set(0, 0.002, -2.72);
    group.add(shore);
    // Lush park canopy clusters bordering the sustainable waterfront
    var trunkMat = typeof THREE.MeshStandardMaterial === 'function' ? new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.9 }) : new THREE.MeshLambertMaterial({ color: 0x4b3621 });
    var leafMats = [0x15803d, 0x059669, 0x10b981].map(function (hex) {
      return typeof THREE.MeshStandardMaterial === 'function'
        ? new THREE.MeshStandardMaterial({ color: hex, roughness: 0.72, metalness: 0.05 })
        : new THREE.MeshLambertMaterial({ color: hex });
    });
    var trunkGeo = new THREE.CylinderGeometry(0.035, 0.05, 0.32, 6);
    var leafGeo = typeof THREE.DodecahedronGeometry === 'function' ? new THREE.DodecahedronGeometry(0.24, 0) : new THREE.SphereGeometry(0.24, 8, 6);
    for (var ti = 0; ti < 22; ti++) {
      var tx = -11.5 + (ti / 21) * 23 + (rnd() - 0.5) * 0.5;
      var tz = -4.55 - rnd() * 1.1;
      var sc = 0.72 + rnd() * 0.65;
      var trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.set(tx, 0.16 * sc, tz); trunk.scale.setScalar(sc);
      group.add(trunk);
      var canopy = new THREE.Mesh(leafGeo, leafMats[ti % leafMats.length]);
      canopy.position.set(tx, 0.42 * sc, tz); canopy.scale.set(sc * 1.1, sc * 0.95, sc);
      group.add(canopy);
    }
    return group;
  }
  function arcTransitArcs(THREE, tintHex) {
    var group = new THREE.Group(), pulses = [], tubeUniforms = [];
    var arcs = [
      { pts: [[-10.5, 1.4, -5.8], [-5.2, 3.2, -6.6], [0.4, 2.3, -5.9], [6.0, 3.4, -6.8], [10.8, 1.6, -5.8]], color: '#34d399' },
      { pts: [[-9.2, 2.1, -8.4], [-3.0, 4.4, -9.2], [3.6, 3.9, -8.6], [9.6, 2.2, -8.2]], color: tintHex || '#38bdf8' }
    ];
    var pulseGeo = new THREE.SphereGeometry(0.11, 10, 8);
    var useShader = typeof THREE.ShaderMaterial === 'function';
    arcs.forEach(function (spec, ai) {
      var curve = new THREE.CatmullRomCurve3(spec.pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }));
      var tubeMat;
      if (useShader) {
        var u = {
          uTime: { value: 1.5 },
          uColor: { value: new THREE.Color(spec.color) },
          uPulseColor: { value: new THREE.Color('#fef08a') },
          uSpeed: { value: 0.24 + ai * 0.09 },
          uDir: { value: ai % 2 === 0 ? 1.0 : -1.0 }
        };
        tubeUniforms.push(u);
        tubeMat = new THREE.ShaderMaterial({
          uniforms: u,
          vertexShader: [
            'varying vec2 vUv;',
            'void main() {',
            '  vUv = uv;',
            '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
            '}'
          ].join('\n'),
          fragmentShader: [
            'uniform float uTime;',
            'uniform vec3 uColor;',
            'uniform vec3 uPulseColor;',
            'uniform float uSpeed;',
            'uniform float uDir;',
            'varying vec2 vUv;',
            'void main() {',
            '  float flow1 = fract(vUv.x * 3.0 - uTime * uSpeed * uDir);',
            '  float flow2 = fract(vUv.x * 5.0 - uTime * (uSpeed * 1.45) * uDir + 0.37);',
            '  float comet1 = pow(flow1, 10.0);',
            '  float comet2 = pow(flow2, 16.0) * 0.72;',
            '  float cadence = 0.5 + 0.5 * sin(vUv.x * 48.0 - uTime * 3.0 * uDir);',
            '  float endFade = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);',
            '  float energy = clamp(0.28 + 0.14 * cadence + comet1 * 1.45 + comet2 * 1.15, 0.0, 2.2);',
            '  vec3 col = mix(uColor, uPulseColor, clamp(comet1 * 0.85 + comet2 * 0.65, 0.0, 1.0));',
            '  float alpha = clamp((0.30 + comet1 * 0.65 + comet2 * 0.45) * endFade, 0.0, 0.96);',
            '  gl_FragColor = vec4(col * energy, alpha);',
            '}'
          ].join('\n'),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
      } else {
        tubeMat = new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0.36, blending: THREE.AdditiveBlending, depthWrite: false });
      }
      var tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 64, 0.042, 6, false),
        tubeMat
      );
      group.add(tube);
      for (var pi = 0; pi < 3; pi++) {
        var pm = new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
        var orb = new THREE.Mesh(pulseGeo, pm);
        var ph = (pi / 3) + ai * 0.17;
        orb.position.copy(curve.getPoint(ph % 1));
        group.add(orb);
        pulses.push({ mesh: orb, curve: curve, phase: ph, speed: 0.08 + ai * 0.03 });
      }
    });
    group.userData.pulses = pulses;
    group.userData.tubeUniforms = tubeUniforms;
    return group;
  }

  // A neon skyline: glass-facade slabs with specular sheen, glowing edge-lines and
  // warm interior + district windows, standing BEHIND the play plane (negative z).
  function arcBuildCity(THREE, seed, accents, opts) {
    opts = opts || {};
    var rnd = arcSeededRandom(seed), group = new THREE.Group();
    var count = opts.count || 26, spread = opts.spread || 11, zNear = opts.zNear != null ? opts.zNear : -4.5, zFar = opts.zFar != null ? opts.zFar : -11, xShift = opts.xShift || 0;
    var slabMat = typeof THREE.MeshPhysicalMaterial === 'function'
      ? new THREE.MeshPhysicalMaterial({ color: 0x10203a, emissive: 0x071022, roughness: 0.18, metalness: 0.58, clearcoat: 0.82, clearcoatRoughness: 0.14 })
      : new THREE.MeshPhongMaterial({ color: 0x0b1226, emissive: 0x05091a, shininess: 48, specular: 0x7dd3fc });
    if (!opts.hiContrast && typeof THREE.ShaderMaterial === 'function') {
      var facadeUniforms = {
        uTime: { value: 3.2 },
        uAccent: { value: new THREE.Color((accents && accents[0]) || '#22d3ee') }
      };
      group.userData.facadeUniforms = facadeUniforms;
      slabMat.onBeforeCompile = function (shader) {
        shader.uniforms.uTime = facadeUniforms.uTime;
        shader.uniforms.uAccent = facadeUniforms.uAccent;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vArcWorldPos;\nvarying vec3 vArcWorldNormal;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvArcWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvArcWorldNormal = normalize(mat3(modelMatrix) * objectNormal);');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform vec3 uAccent;\nvarying vec3 vArcWorldPos;\nvarying vec3 vArcWorldNormal;\nfloat arcWinHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }')
          .replace('#include <dithering_fragment>', [
            'vec3 aN = normalize(vArcWorldNormal);',
            'vec3 aV = normalize(cameraPosition - vArcWorldPos);',
            'float aWallMask = 1.0 - step(0.82, abs(aN.y));',
            'float aFres = pow(1.0 - clamp(abs(dot(aN, aV)), 0.0, 1.0), 3.0);',
            'float aSunSide = clamp(dot(aN, normalize(vec3(0.55, 0.25, -0.80))) * 0.5 + 0.5, 0.0, 1.0);',
            'vec3 aGlassRefl = mix(uAccent * 0.65, vec3(1.0, 0.66, 0.36), aSunSide * 0.72) * aFres * 0.62;',
            'float aHoriz = abs(aN.z) > 0.5 ? vArcWorldPos.x : vArcWorldPos.z;',
            'vec2 aCell = floor(vec2(aHoriz * 2.8, vArcWorldPos.y * 2.2));',
            'vec2 aGrid = fract(vec2(aHoriz * 2.8, vArcWorldPos.y * 2.2));',
            'float aPane = step(0.16, aGrid.x) * step(aGrid.x, 0.84) * step(0.18, aGrid.y) * step(aGrid.y, 0.82);',
            'float aSeed = arcWinHash(aCell + floor(vArcWorldPos.xz * 0.5));',
            'float aLit = step(0.68, aSeed) * aPane * aWallMask;',
            'float aShimmer = 0.76 + 0.24 * sin(uTime * 0.85 + aSeed * 18.84);',
            'vec3 aWinCol = mix(vec3(1.0, 0.82, 0.48), uAccent * 1.15, step(0.88, aSeed));',
            'gl_FragColor.rgb += aGlassRefl * aWallMask + aWinCol * aLit * aShimmer * 0.42;',
            '#include <dithering_fragment>'
          ].join('\n'));
      };
      slabMat.customProgramCacheKey = function () { return 'arc-curtain-wall-v1'; };
    }
    var solarMat = typeof THREE.MeshStandardMaterial === 'function'
      ? new THREE.MeshStandardMaterial({ color: 0x1e3a5f, emissive: 0x0c2440, roughness: 0.18, metalness: 0.72 })
      : slabMat;
    var winGeo = new THREE.PlaneGeometry(0.14, 0.22);
    var warmAccents = accents.concat(['#fde68a', '#fcd34d', '#fed7aa']);
    var windowMats = warmAccents.map(function (c) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.88 }); });
    var edgeMats = accents.map(function (c) { return new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.5 }); });
    var windows = 0;
    for (var i = 0; i < count; i++) {
      var w = 0.5 + rnd() * 1.1, d = 0.5 + rnd() * 1.1, hgt = 0.8 + Math.pow(rnd(), 1.6) * 6.5;
      var x = (rnd() * 2 - 1) * spread + xShift, z = zFar + rnd() * (zNear - zFar);
      var geo = new THREE.BoxGeometry(w, hgt, d);
      var slab = new THREE.Mesh(geo, slabMat); slab.position.set(x, hgt / 2, z); group.add(slab);
      var ai = Math.floor(rnd() * accents.length);
      var edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMats[ai]); edges.position.copy(slab.position); group.add(edges);
      // Rooftop solar canopy on mid-rise eco-buildings
      if (hgt <= 4 && rnd() > 0.45) {
        var panel = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.04, d * 0.62), solarMat);
        panel.position.set(x, hgt + 0.06, z); panel.rotation.x = 0.22;
        group.add(panel);
      }
      // Tall towers get a spire and an aviation beacon — the detail that reads as
      // "skyline" rather than "boxes". Beacons blink out of phase with each other.
      if (hgt > 4 && rnd() > 0.35) {
        var spireH = 0.5 + rnd() * 1.1;
        var spire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.03, spireH, 5), new THREE.MeshBasicMaterial({ color: accents[ai], transparent: true, opacity: 0.5 }));
        spire.position.set(x, hgt + spireH / 2, z); group.add(spire);
        var beacon = arcHaloSprite(THREE, '#ff5b5b', 0.34, 0.9);
        beacon.position.set(x, hgt + spireH, z);
        beacon.userData.phase = rnd() * Math.PI * 2;
        group.add(beacon);
        group.userData.beacons = group.userData.beacons || [];
        group.userData.beacons.push(beacon);
      }
      // Lit windows on the camera-facing face (capped so the draw-call count stays small).
      var rows = Math.max(1, Math.floor(hgt / 0.55)), cols = Math.max(1, Math.floor(w / 0.32));
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          if (rnd() > 0.26 || windows >= 140) continue;
          var win = new THREE.Mesh(winGeo, windowMats[Math.floor(rnd() * windowMats.length)]);
          win.position.set(x - w / 2 + 0.16 + c * 0.32, 0.3 + r * 0.55, z + d / 2 + 0.01);
          group.add(win); windows++; group.userData.windows = group.userData.windows || []; group.userData.windows.push(win);
        }
      }
    }
    return group;
  }
  // Soft radial glow texture (cached): halos, motes and the horizon share it.
  var _arcGlowTex = null;
  function arcGlowTexture(THREE) {
    if (_arcGlowTex) return _arcGlowTex;
    try {
      var c = document.createElement('canvas'); if (c.setAttribute) c.setAttribute('aria-hidden', 'true'); c.width = c.height = 128;
      var g = c.getContext('2d'), grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.35, '#737373'); grad.addColorStop(1, '#000000');
      g.fillStyle = '#000000'; g.fillRect(0, 0, 128, 128); g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
      _arcGlowTex = new THREE.CanvasTexture(c);
    } catch (e) { _arcGlowTex = null; }
    return _arcGlowTex;
  }
  function arcHaloSprite(THREE, color, size, opacity) {
    var tex = arcGlowTexture(THREE);
    var mat = new THREE.SpriteMaterial({ map: tex || null, color: color, transparent: true, opacity: opacity, blending: THREE.AdditiveBlending, depthWrite: false });
    var sp = new THREE.Sprite(mat); sp.scale.set(size, size, 1);
    return sp;
  }
  // A dome of stars (additive points) so the sky is not a flat fill.
  function arcStarField(THREE, seed, count, radius) {
    var rnd = arcSeededRandom(seed), pos = new Float32Array(count * 3);
    for (var i = 0; i < count; i++) {
      var a = rnd() * Math.PI * 2, e = Math.asin(0.08 + rnd() * 0.9), r = radius * (0.85 + rnd() * 0.15);
      pos[i * 3] = Math.cos(a) * Math.cos(e) * r; pos[i * 3 + 1] = Math.sin(e) * r; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r;
    }
    var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({ color: 0xdbeafe, size: 0.22, map: arcGlowTexture(THREE) || null, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
    var pts = new THREE.Points(geo, mat); pts.frustumCulled = false;
    return pts;
  }
  // A horizon glow: a tall additive plane behind the skyline, bright at the ground.
  function arcHorizonGlow(THREE, color, width, height, z) {
    var tex = null;
    try {
      var c = document.createElement('canvas'); if (c.setAttribute) c.setAttribute('aria-hidden', 'true'); c.width = 4; c.height = 128;
      var g = c.getContext('2d'), grad = g.createLinearGradient(0, 0, 0, 128);
      grad.addColorStop(0, '#000000'); grad.addColorStop(0.55, '#141414'); grad.addColorStop(0.85, '#6a6a6a'); grad.addColorStop(1, '#ffffff');
      g.fillStyle = '#000000'; g.fillRect(0, 0, 4, 128); g.fillStyle = grad; g.fillRect(0, 0, 4, 128); tex = new THREE.CanvasTexture(c);
    } catch (e) { }
    if (!tex) return new THREE.Group(); // no 2D canvas here: skip the glow rather than paint a slab
    var mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: tex, color: color, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    mesh.position.set(0, height / 2, z);
    return mesh;
  }
  // Drifting motes: a little life in the air, only when motion is welcome.
  function arcMotes(THREE, count, box) {
    var pos = new Float32Array(count * 3), vel = [];
    for (var i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() * 2 - 1) * box.x; pos[i * 3 + 1] = Math.random() * box.y; pos[i * 3 + 2] = (Math.random() * 2 - 1) * box.z;
      vel.push({ x: (Math.random() - 0.5) * 0.12, y: 0.08 + Math.random() * 0.16, z: (Math.random() - 0.5) * 0.12 });
    }
    var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x9ae6ff, size: 0.16, map: arcGlowTexture(THREE) || null, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
    pts.userData.vel = vel; pts.userData.box = box; pts.frustumCulled = false;
    return pts;
  }
  function arcStepMotes(pts, dt) {
    var arr = pts.geometry.attributes.position.array, vel = pts.userData.vel, box = pts.userData.box;
    for (var i = 0; i < vel.length; i++) {
      arr[i * 3] += vel[i].x * dt; arr[i * 3 + 1] += vel[i].y * dt; arr[i * 3 + 2] += vel[i].z * dt;
      if (arr[i * 3 + 1] > box.y) { arr[i * 3 + 1] = 0; arr[i * 3] = (Math.random() * 2 - 1) * box.x; arr[i * 3 + 2] = (Math.random() * 2 - 1) * box.z; }
    }
    pts.geometry.attributes.position.needsUpdate = true;
  }
  // Diagonal hazard stripes (cached). A barrier the beam must clear is exactly the
  // thing this pattern means in the physical world, so it carries meaning, not just texture.
  var _arcHazardTex = null;
  function arcHazardTexture(THREE) {
    if (_arcHazardTex) return _arcHazardTex;
    try {
      var c = document.createElement('canvas'); if (c.setAttribute) c.setAttribute('aria-hidden', 'true'); c.width = c.height = 64;
      var g = c.getContext('2d');
      g.fillStyle = '#516074'; g.fillRect(0, 0, 64, 64);
      g.strokeStyle = '#c8b26a'; g.lineWidth = 9;
      for (var i = -64; i < 128; i += 26) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); }
      _arcHazardTex = new THREE.CanvasTexture(c);
      _arcHazardTex.wrapS = _arcHazardTex.wrapT = THREE.RepeatWrapping;
    } catch (e) { _arcHazardTex = null; }
    return _arcHazardTex;
  }
  var ARC_CONTRAST_LANES = ['#ffff00', '#00ffff', '#ffffff'];
  // Lane colour is DATA on the arena config, shared by the 2D board, the 3D arena and
  // the shield chips, so it is not edited — it is MAPPED for the surface it lands on.
  // The stored values are neon, picked for a dark ground: on a white board they run
  // 1.53-2.72:1, under the 3:1 a mark you aim with needs. These keep each lane's hue
  // (so the three circuits stay tellable apart) at 4.9-7.1:1 on white.
  var ARC_LIGHT_LANES = {
    '#22d3ee': '#0e7490', '#f472b6': '#be185d', '#facc15': '#a16207',
    '#a78bfa': '#6d28d9', '#34d399': '#047857', '#fb923c': '#c2410c'
  };
  // `mode` is the GROUND the colour will sit on, not the app theme — the 3D arena
  // paints its own dark scene even while the app is in light mode, so it asks for
  // 'dark' there and only switches on the contrast theme.
  function arcLaneColor(arenaConfig, laneIndex, mode) {
    // A trail from a corrupted save can carry no lane at all; a neutral slate is
    // the honest colour for "a shot from a circuit we cannot identify", and it is
    // far better than throwing out of the board.
    var lane = arenaConfig && arenaConfig.lanes ? arenaConfig.lanes[laneIndex] : null;
    if (!lane) return '#94a3b8';
    if (mode === true || mode === 'contrast') return ARC_CONTRAST_LANES[laneIndex % ARC_CONTRAST_LANES.length];
    var c = lane.color;
    if (mode === 'light') return ARC_LIGHT_LANES[String(c).toLowerCase()] || c;
    return c;
  }
  // The same mapping for a colour that is not read off a lane (the aiming preview
  // picks its colour from the seat, not the arena).
  function arcInkForGround(color, mode) {
    if (mode === 'light') return ARC_LIGHT_LANES[String(color).toLowerCase()] || color;
    return color;
  }
  // Mirror a city's neon edge lines below the ground plane: a wet-street reflection.
  // Only the LineSegments are mirrored — the slabs would read as a second city.
  function arcReflectCity(THREE, city) {
    var group = new THREE.Group();
    city.children.forEach(function (ch) {
      if (!ch.isLineSegments) return;
      var m = ch.clone(); m.material = ch.material.clone(); m.material.opacity = 0.16;
      m.position.y = -ch.position.y - 0.02; m.scale.y = -1; group.add(m);
    });
    return group;
  }
  // A glowing tube through a point list (MeshBasic = unlit, so it blooms cleanly).
  function arcTube(THREE, pts, radius, color, opacity) {
    if (!pts || pts.length < 2) return null;
    try {
      var curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
      var segs = Math.min(240, Math.max(8, pts.length * 2));
      var geo = new THREE.TubeGeometry(curve, segs, radius, 6, false);
      var mat = new THREE.MeshBasicMaterial({ color: color, transparent: opacity < 1, opacity: opacity });
      return new THREE.Mesh(geo, mat);
    } catch (e) { return null; }
  }
  function arcDashedLine(THREE, pts, color, opacity, dash, gap) {
    if (!pts || pts.length < 2) return null;
    var geo = new THREE.BufferGeometry().setFromPoints(pts);
    var line = new THREE.Line(geo, new THREE.LineDashedMaterial({ color: color, transparent: true, opacity: opacity, dashSize: dash || 0.22, gapSize: gap || 0.14 }));
    if (line.computeLineDistances) line.computeLineDistances();
    return line;
  }

  // ── Play "City view": the board's level geometry and the same sampled beam,
  // projected into a neon city. World x runs across 12 scene units, world y is
  // height, and the play plane sits at z = 0 with the skyline behind it. ──────
  var ARC_3D_W = 12, ARC_3D_H = 5.4;
  // The city's district colour follows the function family, so each level's 3D
  // view has its own sky (a purely visual cue; the board's tested palette is untouched).
  var ARC_FAMILY_TINT = { line: '#22d3ee', parabola: '#a78bfa', absval: '#f472b6', sine: '#34d399', exp: '#fbbf24', log: '#fb923c', poly: '#60a5fa' };
  function arcFamilyTint(scene3d) { return scene3d.isMatch ? '#c084fc' : (ARC_FAMILY_TINT[scene3d.family] || '#22d3ee'); }
  function arcScenePoint(THREE, world, x, y, z) {
    return new THREE.Vector3((x - world.x0) / (world.x1 - world.x0) * ARC_3D_W - ARC_3D_W / 2, Math.max(0.02, (y - world.y0) / (world.y1 - world.y0) * ARC_3D_H), z || 0);
  }
  // Contiguous runs of on-window samples (a curve that leaves the window and comes
  // back becomes two tubes rather than one bridged across the gap).
  function arcCurveRuns(THREE, world, samples, fromX, toX) {
    var runs = [], run = [];
    for (var i = 0; i < samples.length; i++) {
      var s = samples[i];
      var ok = isFinite(s.y) && !(fromX != null && s.x < fromX - 1e-4) && !(toX != null && s.x > toX + 1e-4) && s.y >= world.y0 - 0.6 && s.y <= world.y1 + 0.6;
      if (ok) run.push(arcScenePoint(THREE, world, s.x, s.y, 0));
      else if (run.length) { runs.push(run); run = []; }
    }
    if (run.length) runs.push(run);
    return runs.filter(function (r) { return r.length >= 2; });
  }
  function arcBuildPlay3D(THREE, canvas, scene3d) {
    var hiContrast = scene3d.theme === 'contrast';
    var PAL3 = arcPalette(hiContrast ? 'contrast' : 'dark'), world = scene3d.world;
    // On the contrast theme every atmospheric layer is off: each one trades edge
    // definition for mood, and that trade is wrong here.
    var atmosphere = !hiContrast && !scene3d.calm && !arcLowPower();
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(hiContrast ? 0x000000 : 0x05070f);
    // No distance haze on the contrast theme: fog washes far edges toward the
    // background, which is the opposite of what this theme is for.
    if (!hiContrast) scene.fog = new THREE.Fog(new THREE.Color(0x05070f).lerp(new THREE.Color(arcFamilyTint(scene3d)), 0.12), 18, 42);
    var camera = new THREE.PerspectiveCamera(46, 2, 0.1, 120);
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(_arcClampedDpr());
    if ('outputEncoding' in renderer && THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
    scene.add(new THREE.HemisphereLight(0xbae6fd, 0x162238, 0.88));
    var key = new THREE.DirectionalLight(0xffdfb0, 0.86); key.position.set(7, 10, 8); scene.add(key);
    var rim = new THREE.DirectionalLight(0x38bdf8, 0.42); rim.position.set(-8, 6, -7); scene.add(rim);
    var tint = hiContrast ? PAL3.accent : arcFamilyTint(scene3d);
    var shaderUniforms = [];
    if (!hiContrast) {
      var skyDome = arcSkyDome(THREE, tint);
      if (skyDome.userData && skyDome.userData.shaderUniforms) shaderUniforms.push(skyDome.userData.shaderUniforms);
      scene.add(skyDome);
      scene.add(arcStarField(THREE, 9, 420, 60));
      scene.add(arcHorizonGlow(THREE, tint, 90, 5.5, -15.5));
    }
    var motes = atmosphere ? arcMotes(THREE, 90, { x: 8, y: 6.5, z: 4 }) : null;
    if (motes) scene.add(motes);
    var headLight = new THREE.PointLight(PAL3.accent, 0, 6); scene.add(headLight);
    // Ground, the lit "street" the beam flies over, and the vertical graph grid the
    // SVG board also draws (so the 3D view reads as the same coordinate space).
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshPhongMaterial({ color: hiContrast ? 0x000000 : 0x070a16, shininess: 30, transparent: !hiContrast, opacity: hiContrast ? 1 : 0.86 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; scene.add(ground);
    var street = new THREE.Mesh(new THREE.PlaneGeometry(ARC_3D_W + 1.2, 1.1), new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false }));
    street.rotation.x = -Math.PI / 2; street.position.y = 0; scene.add(street);
    var floorGrid = new THREE.GridHelper(ARC_3D_W, Math.round(world.x1 - world.x0), 0x1c3a4a, 0x14213a);
    floorGrid.position.set(0, 0.005, -2.5); floorGrid.scale.z = 0.7; scene.add(floorGrid);
    var gridPts = [];
    for (var gx = Math.ceil(world.x0); gx <= world.x1; gx++) { gridPts.push(arcScenePoint(THREE, world, gx, world.y0, -0.03), arcScenePoint(THREE, world, gx, world.y1, -0.03)); }
    for (var gy = Math.ceil(world.y0); gy <= world.y1; gy++) { gridPts.push(arcScenePoint(THREE, world, world.x0, gy, -0.03), arcScenePoint(THREE, world, world.x1, gy, -0.03)); }
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gridPts), new THREE.LineBasicMaterial({ color: hiContrast ? '#ffffff' : PAL3.accent, transparent: true, opacity: hiContrast ? 0.5 : 0.13 })));
    // Gates: two glowing posts leave the aperture as a lit slot between two lips.
    var gateParts = [], gateMarks = [], slotMats = [];
    (scene3d.gates || []).forEach(function (g) {
      var lo = arcScenePoint(THREE, world, g.x, g.lo, 0), hi = arcScenePoint(THREE, world, g.x, g.hi, 0), top = ARC_3D_H + 0.35;
      var mat = new THREE.MeshBasicMaterial({ color: PAL3.gate, transparent: true, opacity: 0.78 });
      var postLo = new THREE.Mesh(new THREE.BoxGeometry(0.16, Math.max(0.05, lo.y), 0.42), mat); postLo.position.set(lo.x, lo.y / 2, 0);
      var postHi = new THREE.Mesh(new THREE.BoxGeometry(0.16, Math.max(0.05, top - hi.y), 0.42), mat); postHi.position.set(hi.x, (top + hi.y) / 2, 0);
      var lipLo = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.5), mat); lipLo.position.set(lo.x, lo.y, 0);
      var lipHi = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.5), mat); lipHi.position.set(hi.x, hi.y, 0);
      var slotMat = new THREE.MeshBasicMaterial({ color: PAL3.gate, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false });
      var slot = new THREE.Mesh(new THREE.BoxGeometry(0.06, Math.max(0.02, hi.y - lo.y), 0.36), slotMat); slot.position.set(lo.x, (lo.y + hi.y) / 2, 0);
      slotMats.push(slotMat);
      scene.add(postLo, postHi, lipLo, lipHi, slot); gateParts.push(mat);
      gateMarks.push({ mat: mat, x: lo.x, base: 0.78, flash: 0, passed: false });
      var gateEdgeMat = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35 });
      [postLo, postHi].forEach(function (post) { var e = new THREE.LineSegments(new THREE.EdgesGeometry(post.geometry), gateEdgeMat); e.position.copy(post.position); scene.add(e); });
    });
    (scene3d.walls || []).forEach(function (w) {
      var topPt = arcScenePoint(THREE, world, w.x, w.height, 0), hgt = Math.max(0.1, topPt.y);
      var hazardTex = arcHazardTexture(THREE);
      if (hazardTex) { hazardTex = hazardTex.clone(); hazardTex.needsUpdate = true; hazardTex.repeat.set(1, Math.max(1, Math.round(hgt))); }
      var wall = new THREE.Mesh(new THREE.BoxGeometry(0.26, hgt, 0.75), new THREE.MeshPhongMaterial({ color: hazardTex ? 0xffffff : 0x64748b, map: hazardTex, emissive: 0x1e293b, shininess: 40 }));
      wall.position.set(topPt.x, hgt / 2, 0); scene.add(wall);
      var wallEdges = new THREE.LineSegments(new THREE.EdgesGeometry(wall.geometry), new THREE.LineBasicMaterial({ color: PAL3.wall, transparent: true, opacity: 0.6 })); wallEdges.position.copy(wall.position); scene.add(wallEdges);
      var parapet = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.85), new THREE.MeshBasicMaterial({ color: PAL3.wall })); parapet.position.set(topPt.x, hgt, 0); scene.add(parapet);
    });
    var nodeMesh = null, nodeRing = null, nodeLight = null, nodeHalo = null, nodeShaft = null, nodePing = null;
    if (!scene3d.isMatch && scene3d.node) {
      var np = arcScenePoint(THREE, world, scene3d.node.x, scene3d.node.y, 0);
      var nr = Math.max(0.2, scene3d.node.r * ARC_3D_W / (world.x1 - world.x0));
      nodeMesh = new THREE.Mesh(new THREE.SphereGeometry(nr, 22, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(PAL3.nodeOff).multiplyScalar(hiContrast ? 1 : 0.72) }));
      nodeMesh.position.copy(np); scene.add(nodeMesh);
      nodeRing = new THREE.Mesh(new THREE.TorusGeometry(nr * 1.9, 0.03, 8, 40), new THREE.MeshBasicMaterial({ color: PAL3.nodeOff, transparent: true, opacity: 0.55 }));
      nodeRing.position.copy(np); nodeRing.rotation.x = Math.PI / 2; scene.add(nodeRing);
      nodeLight = new THREE.PointLight(PAL3.nodeOff, 0.9, 7); nodeLight.position.copy(np); nodeLight.position.z = 1.2; scene.add(nodeLight);
      if (!hiContrast) {
        nodeHalo = arcHaloSprite(THREE, PAL3.nodeOff, nr * 7, 0.5); nodeHalo.position.copy(np); nodeHalo.userData.base = nr * 7; scene.add(nodeHalo);
      }
      // A searchlight shaft rising from the node once it is lit: the payoff is visible
      // from anywhere in the city, not only when you are looking straight at the node.
      var shaftH = 9;
      nodeShaft = new THREE.Mesh(new THREE.CylinderGeometry(nr * 3.2, nr * 0.9, shaftH, 18, 1, true), new THREE.MeshBasicMaterial({ color: PAL3.nodeOn, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
      nodeShaft.position.set(np.x, np.y + shaftH / 2, np.z); scene.add(nodeShaft);
      nodePing = new THREE.Mesh(new THREE.TorusGeometry(nr * 1.6, 0.022, 8, 44), new THREE.MeshBasicMaterial({ color: PAL3.nodeOff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      nodePing.position.copy(np); nodePing.rotation.x = Math.PI / 2; nodePing.userData.base = 1; nodePing.visible = false; scene.add(nodePing);
    }
    var city = arcBuildCity(THREE, 2026, [PAL3.accent, PAL3.gate, PAL3.nodeOff, hiContrast ? PAL3.nodeOn : '#f472b6'], { count: 30, spread: 13, zNear: -4.2, zFar: -12, hiContrast: hiContrast }); scene.add(city);
    if (city.userData && city.userData.facadeUniforms) shaderUniforms.push(city.userData.facadeUniforms);
    var transitArcs = null;
    if (!hiContrast) {
      scene.add(arcReflectCity(THREE, city));
      var waterfront = arcWaterfrontCanopy(THREE, 909, tint);
      if (waterfront.userData && waterfront.userData.shaderUniforms) shaderUniforms.push(waterfront.userData.shaderUniforms);
      scene.add(waterfront);
      transitArcs = arcTransitArcs(THREE, tint);
      if (transitArcs.userData && transitArcs.userData.tubeUniforms) {
        transitArcs.userData.tubeUniforms.forEach(function (tu) { shaderUniforms.push(tu); });
      }
      scene.add(transitArcs);
    }
    // Traffic: headlight and tail-light streaks running along the avenue between the
    // play plane and the skyline. Deterministic, and only stepped while idle motion is on.
    var traffic = [];
    if (atmosphere) {
      var trnd = arcSeededRandom(404);
      for (var ti = 0; ti < 14; ti++) {
        var warm = trnd() > 0.5;
        var car = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: warm ? '#fde68a' : '#fca5a5', transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
        var lane = -2.6 - Math.floor(trnd() * 2) * 0.55;
        car.position.set((trnd() * 2 - 1) * 9, 0.06, lane);
        car.userData.dir = warm ? 1 : -1; car.userData.speed = 2.2 + trnd() * 2.6;
        scene.add(car); traffic.push(car);
      }
    }
    // A searchlight on a far rooftop, sweeping the sky. It sits behind the skyline
    // and above the play plane, so it never crosses anything the player has to read.
    var searchlight = null;
    if (atmosphere) {
      var slGeo = new THREE.CylinderGeometry(0.02, 1.5, 15, 14, 1, true);
      slGeo.translate(0, 7.5, 0); // pivot at the lamp, not the middle of the shaft
      searchlight = new THREE.Mesh(slGeo, new THREE.MeshBasicMaterial({ color: '#dbeafe', transparent: true, opacity: 0.045, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      searchlight.position.set(-8.6, 1.4, -9.5); searchlight.rotation.x = -0.3;
      scene.add(searchlight);
    }
    var dyn = new THREE.Group(); scene.add(dyn);
    var fx = new THREE.Group(); scene.add(fx);
    return {
      THREE: THREE, scene: scene, camera: camera, renderer: renderer, canvas: canvas, PAL: PAL3, world: world,
      dyn: dyn, fx: fx, gateMats: gateParts, gateMarks: gateMarks, slotMats: slotMats, ghostTubes: [], nodeMesh: nodeMesh, nodeRing: nodeRing, nodeLight: nodeLight, nodeHalo: nodeHalo, nodeShaft: nodeShaft, nodePing: nodePing, motes: motes, traffic: traffic, searchlight: searchlight, headLight: headLight, city: city, transitArcs: transitArcs, shaderUniforms: shaderUniforms, sparks: null, nextTwinkle: 0,
      hiContrast: hiContrast,
      cam: { theta: 0.3, phi: 0.3, r: 12.5, ty: 1.4, baseTheta: 0.3 }, dirty: true, visible: true, lastLitShots: -1
    };
  }
  function arcPlaceCamera(pack) {
    var c = pack.cam;
    var r = c.r + (c.rOffset || 0);
    pack.camera.position.set(r * Math.sin(c.theta) * Math.cos(c.phi), r * Math.sin(c.phi) + c.ty, r * Math.cos(c.theta) * Math.cos(c.phi));
    pack.camera.lookAt(c.lookX || 0, c.ty + (c.lookY || 0), 0);
  }
  function arcSyncPlay3D(pack, scene3d) {
    if (!pack || pack.disposed) return;
    var THREE = pack.THREE, PAL3 = pack.PAL, world = pack.world, reduce = arcReducedMotion();
    var lit = !!scene3d.lit, litColor = lit ? PAL3.nodeOn : PAL3.nodeOff;
    if (pack.nodeMesh) {
      pack.nodeMesh.material.color.set(litColor).multiplyScalar(pack.hiContrast ? 1 : 0.72); pack.nodeRing.material.color.set(litColor);
      if (pack.nodeLight) pack.nodeLight.color.set(litColor);
      if (pack.nodeHalo) { pack.nodeHalo.material.color.set(litColor); pack.nodeHalo.material.opacity = lit ? 0.8 : 0.5; }
      if (pack.nodeShaft) pack.nodeShaft.material.opacity = lit ? 0.09 : 0;
    }
    if (pack.headLight) pack.headLight.intensity = 0;
    pack.gateMats.forEach(function (m) { m.color.set(lit ? PAL3.nodeOn : PAL3.gate); });
    arcClearGroup(pack.dyn);
    pack.ghostTubes = [];
    // Ghost target (Transformations world) and the live preview: only when the
    // board shows them — the same anti-fishing gate as the SVG, never looser.
    if (scene3d.ghost && scene3d.showPreview) {
      arcCurveRuns(THREE, world, scene3d.ghost).forEach(function (run) { var l = arcDashedLine(THREE, run, PAL3.gate, 0.75, 0.42, 0.22); if (l) pack.dyn.add(l); var gt = arcTube(THREE, run, 0.05, PAL3.gate, 0.28); if (gt) { gt.material.blending = THREE.AdditiveBlending; gt.material.depthWrite = false; pack.dyn.add(gt); pack.ghostTubes.push(gt); } });
    }
    // The measurements, in the city — the same array the board draws.
    (scene3d.analysis || []).forEach(function (a) {
      if (a.kind === 'missgap') {
        var seg = arcDashedLine(THREE, [arcScenePoint(THREE, world, a.from.x, a.from.y, 0), arcScenePoint(THREE, world, a.to.x, a.to.y, 0)], PAL3.warn, 0.95, 0.16, 0.12);
        if (seg) pack.dyn.add(seg);
        var dot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: PAL3.warn }));
        dot.position.copy(arcScenePoint(THREE, world, a.from.x, a.from.y, 0)); pack.dyn.add(dot);
      } else if (a.kind === 'matchgap') {
        var mg = arcDashedLine(THREE, [arcScenePoint(THREE, world, a.x, a.yPlayer, 0), arcScenePoint(THREE, world, a.x, a.yGhost, 0)], PAL3.warn, 0.95, 0.14, 0.1);
        if (mg) pack.dyn.add(mg);
      } else if (a.kind === 'slope') {
        // The tangent the beam actually arrived at, drawn where the gate rejected it.
        var t0 = arcScenePoint(THREE, world, a.x - a.dx, a.y - a.actual * a.dx, 0);
        var t1 = arcScenePoint(THREE, world, a.x + a.dx, a.y + a.actual * a.dx, 0);
        var tan = arcTube(THREE, [t0, t1], 0.045, PAL3.danger, 0.95);
        if (tan) pack.dyn.add(tan);
      }
    });
    // The structure layer, in the city. Same array the board draws, so the two can
    // never disagree about where the axis or the asymptote is.
    (scene3d.guides || []).forEach(function (g) {
      var col = g.kind === 'asymptote' ? PAL3.warn : '#cbd5e1';
      if (g.kind === 'axis' || g.kind === 'turn') {
        var top = g.kind === 'axis' ? world.y1 : g.y;
        var l = arcDashedLine(THREE, [arcScenePoint(THREE, world, g.x, world.y0, -0.02), arcScenePoint(THREE, world, g.x, top, -0.02)], col, 0.5, 0.18, 0.14);
        if (l) pack.dyn.add(l);
        if (g.kind === 'turn') {
          var dot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: PAL3.accent }));
          dot.position.copy(arcScenePoint(THREE, world, g.x, g.y, 0)); pack.dyn.add(dot);
        }
      } else if (g.kind === 'midline' || g.kind === 'asymptote') {
        var hl = arcDashedLine(THREE, [arcScenePoint(THREE, world, world.x0, g.y, -0.02), arcScenePoint(THREE, world, world.x1, g.y, -0.02)], col, g.kind === 'asymptote' ? 0.85 : 0.5, 0.2, 0.16);
        if (hl) pack.dyn.add(hl);
      } else if (g.kind === 'amp') {
        var ax = world.x0 + (world.x1 - world.x0) * 0.06;
        var al = arcDashedLine(THREE, [arcScenePoint(THREE, world, ax, g.y0, 0), arcScenePoint(THREE, world, ax, g.y1, 0)], PAL3.accent, 0.8, 0.12, 0.1);
        if (al) pack.dyn.add(al);
      } else if (g.kind === 'vertex') {
        var ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 24), new THREE.MeshBasicMaterial({ color: PAL3.accent }));
        ring.position.copy(arcScenePoint(THREE, world, g.x, g.y, 0)); pack.dyn.add(ring);
      }
    });
    if (scene3d.trail && scene3d.trail.length) {
      arcCurveRuns(THREE, world, scene3d.trail).forEach(function (run) { var l = arcDashedLine(THREE, run, '#94a3b8', 0.34, 0.06, 0.22); if (l) pack.dyn.add(l); });
    }
    if (!scene3d.fired && scene3d.showPreview && scene3d.samples.length) {
      arcCurveRuns(THREE, world, scene3d.samples).forEach(function (run) { var l = arcDashedLine(THREE, run, '#e2e8f0', 0.6, 0.2, 0.16); if (l) pack.dyn.add(l); var pt = arcTube(THREE, run, 0.035, PAL3.accent, 0.3); if (pt) pack.dyn.add(pt); });
    }
    pack.beamAnim = null;
    if (scene3d.fired && scene3d.samples.length) {
      var beamColor = scene3d.hit ? PAL3.nodeOn : PAL3.accent, killX = scene3d.killX;
      var tubes = [], total = 0, allPts = [];
      arcCurveRuns(THREE, world, scene3d.samples, null, killX).forEach(function (run) {
        var tube = arcTube(THREE, run, pack.hiContrast ? 0.11 : 0.075, beamColor, 1);
        if (!tube) return;
        pack.dyn.add(tube); tubes.push(tube); total += run.length;
        var core = arcTube(THREE, run, 0.03, '#ffffff', 0.85);
        if (core) { pack.dyn.add(core); tubes.push(core); }
        // Ground glow: the beam's light on the street beneath it (a flat additive ribbon).
        var floor = arcTube(THREE, run.map(function (p) { return new THREE.Vector3(p.x, 0.015, p.z); }), 0.16, beamColor, 0.22);
        if (floor) { floor.material.blending = THREE.AdditiveBlending; floor.material.depthWrite = false; pack.dyn.add(floor); tubes.push(floor); }
        allPts = allPts.concat(run);
      });
      if (killX != null) {
        arcCurveRuns(THREE, world, scene3d.samples, killX, null).forEach(function (run) { var l = arcDashedLine(THREE, run, PAL3.accent, 0.3, 0.3, 0.26); if (l) pack.dyn.add(l); });
        if (scene3d.killedAt) {
          var kp = arcScenePoint(THREE, world, scene3d.killedAt.x, scene3d.killedAt.y, 0);
          var kill = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshBasicMaterial({ color: PAL3.danger })); kill.position.copy(kp); pack.dyn.add(kill);
          var killHalo = arcHaloSprite(THREE, PAL3.danger, 1.4, 0.7); killHalo.position.copy(kp); pack.dyn.add(killHalo);
          if (!reduce && scene3d.shots !== pack.lastBlockShots) { pack.lastBlockShots = scene3d.shots; pack.pendingImpact = { at: kp.clone(), color: PAL3.danger }; }
        }
      }
      var last = null;
      for (var i = 0; i < scene3d.samples.length; i++) { var s = scene3d.samples[i]; if (!isFinite(s.y) || (killX != null && s.x > killX + 1e-4) || s.y < world.y0 - 0.6 || s.y > world.y1 + 0.6) continue; last = s; }
      if (last) {
        var head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
        head.position.copy(arcScenePoint(THREE, world, last.x, last.y, 0)); pack.dyn.add(head);
      }
      // Draw-on: the tube grows along the beam over ~half a second (instant under
      // reduced motion), and the node fires a burst the first time this shot lands.
      if (pack.headLight && allPts.length) { pack.headLight.color.set(beamColor); pack.headLight.intensity = 1.1; pack.headLight.position.copy(allPts[allPts.length - 1]); pack.headLight.position.z = 0.6; }
      if (!reduce && tubes.length) {
        tubes.forEach(function (tb) { if (tb.geometry.index) tb.geometry.setDrawRange(0, 0); });
        pack.beamAnim = { start: 0, tubes: tubes, ms: 520, path: allPts };
        arcSpawnSparks(pack, beamColor);
        pack.gateMarks.forEach(function (gm) { gm.passed = false; });
      }
      if (pack.pendingHit && !pack.beamAnim) { pack.pendingHit = false; arcSpawnBurst(pack); pack.punch = { start: 0, ms: 420 }; }
      if (scene3d.hit && scene3d.shots !== pack.lastLitShots) {
        pack.lastLitShots = scene3d.shots;
        if (!reduce && pack.nodeMesh) { pack.pendingImpact = null; pack.pendingHit = true; }
      }
    }
    pack.calm = !!scene3d.calm;
    pack.lit = lit;
    pack.dirty = true;
  }
  function arcSpawnBurst(pack, originOpt, colorOpt, countOpt) {
    var THREE = pack.THREE, n = countOpt || 56, pos = new Float32Array(n * 3), vel = [];
    var origin = originOpt || pack.nodeMesh.position, color = colorOpt || pack.PAL.nodeOn;
    for (var i = 0; i < n; i++) {
      pos[i * 3] = origin.x; pos[i * 3 + 1] = origin.y; pos[i * 3 + 2] = origin.z;
      var a = Math.random() * Math.PI * 2, b = (Math.random() - 0.5) * Math.PI, sp = 2.2 + Math.random() * 2.6;
      vel.push(new THREE.Vector3(Math.cos(a) * Math.cos(b) * sp, Math.sin(b) * sp + 1.2, Math.sin(a) * Math.cos(b) * sp));
    }
    var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: color, size: 0.14, map: arcGlowTexture(THREE) || null, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }));
    var ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 40), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.9 }));
    ring.position.copy(origin);
    arcClearGroup(pack.fx); pack.fx.add(pts, ring);
    pack.burst = { start: 0, pts: pts, vel: vel, ring: ring, ms: 900 };
    if (!originOpt) pack.pop = { start: 0, ms: 420 };
  }
  // Sparks that trail the beam tip while it draws on: a small recycled pool.
  function arcSpawnSparks(pack, color) {
    var THREE = pack.THREE, n = 48, pos = new Float32Array(n * 3);
    var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: color, size: 0.12, map: arcGlowTexture(THREE) || null, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
    pts.frustumCulled = false;
    var parts = [];
    for (var i = 0; i < n; i++) { pos[i * 3 + 1] = -50; parts.push({ ttl: 0, vx: 0, vy: 0, vz: 0 }); }
    pts.userData.parts = parts; pts.userData.next = 0;
    if (pack.sparks) { pack.scene.remove(pack.sparks); arcDisposeObject(pack.sparks); }
    pack.sparks = pts; pack.scene.add(pts);
  }
  function arcStepSparks(pack, tip, emitting, dt) {
    var pts = pack.sparks; if (!pts) return false;
    var arr = pts.geometry.attributes.position.array, parts = pts.userData.parts, alive = false;
    if (emitting && tip) {
      for (var k = 0; k < 3; k++) {
        var idx = pts.userData.next; pts.userData.next = (idx + 1) % parts.length;
        parts[idx].ttl = 0.5 + Math.random() * 0.4; parts[idx].vx = (Math.random() - 0.5) * 1.6; parts[idx].vy = 0.6 + Math.random() * 1.4; parts[idx].vz = (Math.random() - 0.5) * 1.6;
        arr[idx * 3] = tip.x; arr[idx * 3 + 1] = tip.y; arr[idx * 3 + 2] = tip.z;
      }
    }
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].ttl <= 0) continue;
      parts[i].ttl -= dt; parts[i].vy -= 4 * dt;
      arr[i * 3] += parts[i].vx * dt; arr[i * 3 + 1] += parts[i].vy * dt; arr[i * 3 + 2] += parts[i].vz * dt;
      if (parts[i].ttl <= 0) arr[i * 3 + 1] = -50; else alive = true;
    }
    pts.geometry.attributes.position.needsUpdate = true;
    return alive || emitting;
  }
  function arcStepPlay3D(pack, now) {
    var motion = false;
    if (pack.beamAnim) {
      var ba = pack.beamAnim; if (!ba.start) ba.start = now;
      var p = Math.min(1, (now - ba.start) / ba.ms), eased = 1 - Math.pow(1 - p, 3);
      ba.tubes.forEach(function (tb) { if (tb.geometry.index) tb.geometry.setDrawRange(0, Math.floor(eased * tb.geometry.index.count)); });
      var tip = null;
      if (ba.path && ba.path.length) { tip = ba.path[Math.min(ba.path.length - 1, Math.floor(eased * (ba.path.length - 1)))]; if (pack.headLight) { pack.headLight.position.set(tip.x, tip.y, 0.6); pack.headLight.intensity = 1.1 + 1.4 * (1 - p); } }
      arcStepSparks(pack, tip, true, 0.016);
      if (tip) {
        pack.cam.lookTX = tip.x * 0.3; pack.cam.lookTY = (tip.y - pack.cam.ty) * 0.3;
        // A gate lights up the moment the beam passes through it.
        for (var gi = 0; gi < pack.gateMarks.length; gi++) {
          var gm = pack.gateMarks[gi];
          if (!gm.passed && tip.x >= gm.x) { gm.passed = true; gm.flash = 1; }
        }
      }
      if (p >= 1) {
        pack.beamAnim = null;
        if (pack.pendingImpact) { arcSpawnBurst(pack, pack.pendingImpact.at, pack.pendingImpact.color, 36); pack.pendingImpact = null; }
        if (pack.pendingHit) { pack.pendingHit = false; arcSpawnBurst(pack); pack.punch = { start: 0, ms: 420 }; }
      }
      motion = true;
    }
    if (pack.burst) {
      var b = pack.burst; if (!b.start) b.start = now;
      var q = Math.min(1, (now - b.start) / b.ms), dt = 0.016;
      var arr = b.pts.geometry.attributes.position.array;
      for (var i = 0; i < b.vel.length; i++) {
        b.vel[i].y -= 6.5 * dt;
        arr[i * 3] += b.vel[i].x * dt; arr[i * 3 + 1] += b.vel[i].y * dt; arr[i * 3 + 2] += b.vel[i].z * dt;
      }
      b.pts.geometry.attributes.position.needsUpdate = true;
      b.pts.material.opacity = 1 - q;
      b.ring.scale.setScalar(1 + q * 7); b.ring.material.opacity = 0.9 * (1 - q);
      if (q >= 1) { arcClearGroup(pack.fx); pack.burst = null; }
      motion = true;
    }
    if (pack.pop && pack.nodeMesh) {
      var pp = pack.pop; if (!pp.start) pp.start = now;
      var r = Math.min(1, (now - pp.start) / pp.ms);
      var sc = r < 0.55 ? 0.55 + (1.28 - 0.55) * (r / 0.55) : 1.28 - 0.28 * ((r - 0.55) / 0.45);
      pack.nodeMesh.scale.setScalar(sc);
      if (r >= 1) { pack.nodeMesh.scale.setScalar(1); pack.pop = null; }
      motion = true;
    }
    if (!pack.beamAnim && pack.sparks && arcStepSparks(pack, null, false, 0.016)) motion = true;
    if (!pack.beamAnim) { pack.cam.lookTX = 0; pack.cam.lookTY = 0; }
    var lx = pack.cam.lookX || 0, ly = pack.cam.lookY || 0, tx = pack.cam.lookTX || 0, ty2 = pack.cam.lookTY || 0;
    if (Math.abs(lx - tx) > 0.002 || Math.abs(ly - ty2) > 0.002) { pack.cam.lookX = lx + (tx - lx) * 0.1; pack.cam.lookY = ly + (ty2 - ly) * 0.1; motion = true; }
    for (var gk = 0; gk < pack.gateMarks.length; gk++) {
      var gmk = pack.gateMarks[gk];
      if (gmk.flash <= 0) continue;
      gmk.flash = Math.max(0, gmk.flash - 0.05);
      gmk.mat.opacity = Math.min(1, gmk.base + gmk.flash * 0.22);
      motion = true;
    }
    var punchOffset = 0;
    if (pack.punch) {
      var pu = pack.punch; if (!pu.start) pu.start = now;
      var pq = Math.min(1, (now - pu.start) / pu.ms);
      punchOffset = -0.55 * Math.sin(pq * Math.PI);
      if (pq >= 1) pack.punch = null;
      motion = true;
    }
    pack.cam.rOffset = punchOffset;
    var idle = !pack.calm && !pack.dragging && !arcLowPower();
    if (idle) {
      pack.cam.theta = pack.cam.baseTheta + Math.sin(now * 0.00022) * 0.09;
      if (pack.nodeRing) { pack.nodeRing.rotation.z = now * 0.0006; pack.nodeRing.scale.setScalar(1 + (pack.lit ? 0.06 : 0.03) * Math.sin(now * 0.003)); }
      if (pack.nodeHalo) { var hs = 1 + 0.08 * Math.sin(now * 0.0024); pack.nodeHalo.scale.set(pack.nodeHalo.userData.base * hs, pack.nodeHalo.userData.base * hs, 1); }
      if (pack.motes) arcStepMotes(pack.motes, 0.016);
      if (pack.searchlight) pack.searchlight.rotation.z = 0.55 * Math.sin(now * 0.00033);
      for (var tk = 0; tk < pack.traffic.length; tk++) {
        var car = pack.traffic[tk];
        car.position.x += car.userData.dir * car.userData.speed * 0.016;
        if (car.position.x > 9.5) car.position.x = -9.5; else if (car.position.x < -9.5) car.position.x = 9.5;
      }
      if (pack.city && pack.city.userData.beacons) {
        pack.city.userData.beacons.forEach(function (b) { b.material.opacity = 0.25 + 0.75 * Math.max(0, Math.sin(now * 0.0016 + b.userData.phase)); });
      }
      if (pack.transitArcs && pack.transitArcs.userData.pulses) {
        var tSec = now * 0.001;
        pack.transitArcs.userData.pulses.forEach(function (pl) {
          var u = (pl.phase + tSec * pl.speed) % 1;
          pl.mesh.position.copy(pl.curve.getPoint(u));
          pl.mesh.material.opacity = 0.35 + 0.60 * Math.sin(u * Math.PI);
        });
      }
      if (pack.shaderUniforms && pack.shaderUniforms.length) {
        var uT = 3.2 + now * 0.001;
        for (var sui = 0; sui < pack.shaderUniforms.length; sui++) {
          if (pack.shaderUniforms[sui].uTime) pack.shaderUniforms[sui].uTime.value = uT;
        }
      }
      if (pack.nodeShaft && pack.lit) pack.nodeShaft.material.opacity = 0.075 + 0.03 * Math.sin(now * 0.0013);
      // The gate apertures shimmer, each a little out of phase with the next.
      for (var sk2 = 0; sk2 < pack.slotMats.length; sk2++) pack.slotMats[sk2].opacity = 0.1 + 0.07 * Math.sin(now * 0.0021 + sk2 * 1.3);
      // The match target is a projection, so it breathes like one.
      for (var gh = 0; gh < pack.ghostTubes.length; gh++) pack.ghostTubes[gh].material.opacity = 0.22 + 0.12 * Math.sin(now * 0.0027);
      // While the node is dark it pings: a ring expands out of it every ~2.4s.
      if (pack.nodePing && !pack.lit) {
        var t = (now % 2400) / 2400;
        pack.nodePing.visible = true;
        pack.nodePing.scale.setScalar(pack.nodePing.userData.base * (0.6 + t * 2.6));
        pack.nodePing.material.opacity = 0.5 * (1 - t);
      } else if (pack.nodePing) { pack.nodePing.visible = false; }
      // A window somewhere flips every ~350ms: the city is inhabited.
      if (pack.city && pack.city.userData.windows && now > pack.nextTwinkle) {
        pack.nextTwinkle = now + 350;
        var wins = pack.city.userData.windows, wi = Math.floor(Math.random() * wins.length);
        wins[wi].visible = !wins[wi].visible;
      }
      motion = true;
    }
    return motion;
  }

  function ArcCityPlay3D(props) {
    var React = props.React, h = React.createElement;
    var canvasRef = React.useRef(null), packRef = React.useRef(null), sceneRef = React.useRef(props.scene);
    // Fullscreen stage: the arena plus the caption and camera row beneath it, so
    // the keyboard camera path survives. The canvas is width:100% with a
    // minHeight, so it grows with the stage on its own.
    var arcFsRef = React.useRef(null);
    var arcFsState = React.useState(false), arcFs = arcFsState[0], setArcFs = arcFsState[1];
    sceneRef.current = props.scene;
    var statusHook = React.useState('loading'), status = statusHook[0], setStatus = statusHook[1];
    React.useEffect(function () {
      var disposed = false, resizeObserver = null, io = null, canvas = canvasRef.current;
      if (!canvas || !window.StemLab || typeof window.StemLab.ensureThree !== 'function') { setStatus('unavailable'); return function () { }; }
      var handlers = [];
      function on(el, ev, fn, opts) { el.addEventListener(ev, fn, opts); handlers.push([el, ev, fn, opts]); }
      window.StemLab.ensureThree({ orbit: false, failMessage: 'The 3D engine could not load. The board above is the complete game.' }).then(function (THREE) {
        if (disposed || !canvas) return;
        if (!THREE || typeof THREE.Scene !== 'function') { setStatus('unavailable'); return; }
        var pack = arcBuildPlay3D(THREE, canvas, sceneRef.current);
        // arcBuildPlay3D is module-level and cannot see React state, so the loss
        // listener is bound here where setStatus is in scope. Same contract as the
        // arena above: without preventDefault the context can never be restored.
        if (!canvas._arcPlayLossBound) {
          canvas._arcPlayLossBound = true;
          canvas.addEventListener('webglcontextlost', function (ev) {
            // releaseGl force-loses a canvas after teardown removes it; that is a
            // normal exit, not a failure. A real loss happens on a canvas still on the page.
            if (!canvas.isConnected) return;
            ev.preventDefault();
            console.warn('[ArcCity play] WebGL context lost — falling back to the tactical view');
            setStatus('unavailable');
          });
        }
        packRef.current = pack;
        function resize() {
          if (disposed || !canvas.parentElement) return;
          var width = Math.max(280, canvas.parentElement.clientWidth || 640), height = Math.max(220, Math.min(360, Math.round(width * 0.5)));
          arcResizePack(pack, width, height); pack.dirty = true;
        }
        resize();
        if (window.ResizeObserver) { resizeObserver = new window.ResizeObserver(resize); resizeObserver.observe(canvas.parentElement); }
        if (window.IntersectionObserver) { io = new window.IntersectionObserver(function (entries) { pack.visible = entries.some(function (e) { return e.isIntersecting; }); }); io.observe(canvas); }
        // Drag to orbit (horizontal drag only, so a vertical touch drag still scrolls
        // the page); double-click returns to the default view.
        var drag = null;
        on(canvas, 'pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, theta: pack.cam.baseTheta, phi: pack.cam.phi }; pack.dragging = true; try { canvas.setPointerCapture(e.pointerId); } catch (err) { } });
        on(canvas, 'pointermove', function (e) {
          if (!drag) return;
          pack.cam.baseTheta = drag.theta - (e.clientX - drag.x) * 0.006; pack.cam.theta = pack.cam.baseTheta;
          pack.cam.phi = Math.max(0.1, Math.min(1.15, drag.phi + (e.clientY - drag.y) * 0.004)); pack.dirty = true;
        });
        function endDrag(e) { if (!drag) return; drag = null; pack.dragging = false; try { canvas.releasePointerCapture(e.pointerId); } catch (err) { } }
        on(canvas, 'pointerup', endDrag); on(canvas, 'pointercancel', endDrag);
        on(canvas, 'dblclick', function () { pack.cam.baseTheta = 0.3; pack.cam.theta = 0.3; pack.cam.phi = 0.3; pack.dirty = true; });
        arcSyncPlay3D(pack, sceneRef.current);
        if (!pack.hiContrast) arcAttachBloom(pack, { threshold: 0.66, strength: 0.8, radius: 0.4 }, function () { resize(); });
        function frame(now) {
          if (pack.disposed) return;
          pack.raf = requestAnimationFrame(frame);
          if (document.hidden || !canvas.isConnected || !pack.visible) return;
          var motion = arcStepPlay3D(pack, now);
          if (motion || pack.dirty) { arcPlaceCamera(pack); arcRenderPack(pack); pack.dirty = false; }
        }
        pack.raf = requestAnimationFrame(frame);
        setStatus('ready');
      }).catch(function () { if (!disposed) setStatus('unavailable'); });
      return function () {
        disposed = true;
        handlers.forEach(function (hd) { try { hd[0].removeEventListener(hd[1], hd[2], hd[3]); } catch (e) { } });
        if (resizeObserver) resizeObserver.disconnect();
        if (io) io.disconnect();
        arcDisposePack(packRef.current); packRef.current = null;
      };
    }, []);
    React.useEffect(function () { if (packRef.current) arcSyncPlay3D(packRef.current, props.scene); }, [props.sig]);
    React.useEffect(function () {
      var el = arcFsRef.current;
      if (!el || typeof MutationObserver !== 'function') return;
      var sync = function () {
        setArcFs(!!(el.hasAttribute('data-allo-fullscreen-active')
          || document.fullscreenElement === el
          || document.webkitFullscreenElement === el));
      };
      var mo = new MutationObserver(sync);
      mo.observe(el, { attributes: true, attributeFilter: ['data-allo-fullscreen-active'] });
      document.addEventListener('fullscreenchange', sync);
      document.addEventListener('webkitfullscreenchange', sync);
      sync();
      return function () {
        mo.disconnect();
        document.removeEventListener('fullscreenchange', sync);
        document.removeEventListener('webkitfullscreenchange', sync);
      };
    }, []);
    // The idle sway rewrites cam.theta from cam.baseTheta every frame, so baseTheta
    // is the knob to turn — writing theta directly would be undone on the next frame.
    function nudgeCam(dTheta, dPhi) {
      var pack = packRef.current; if (!pack || pack.disposed) return;
      pack.cam.baseTheta += dTheta; pack.cam.theta = pack.cam.baseTheta;
      pack.cam.phi = Math.max(0.1, Math.min(1.15, pack.cam.phi + dPhi));
      pack.dirty = true;
    }
    function resetCam() {
      var pack = packRef.current; if (!pack || pack.disposed) return;
      pack.cam.baseTheta = 0.3; pack.cam.theta = 0.3; pack.cam.phi = 0.3; pack.dirty = true;
    }
    var camText = props.camText || {};
    var camBtnStyle = { padding: '2px 8px', borderRadius: 6, border: '1px solid rgba(148,163,184,0.45)', background: 'transparent', color: '#cbd5e1', fontSize: 12, lineHeight: 1.4, cursor: 'pointer' };
    function camBtn(key, label, glyph, dTheta, dPhi) {
      return h('button', {
        key: key, type: 'button', 'aria-label': label, title: label, disabled: status !== 'ready',
        onClick: dTheta === null ? resetCam : function () { nudgeCam(dTheta, dPhi); },
        style: Object.assign({}, camBtnStyle, status !== 'ready' ? { opacity: 0.45, cursor: 'default' } : null)
      }, glyph);
    }
    return h('div', { ref: arcFsRef, 'data-allo-fs-stage': 'true', className: 'arc-city3d', style: { position: 'relative', marginTop: 10, border: '1px solid rgba(34,211,238,0.35)', borderRadius: 12, overflow: 'hidden', background: '#05070f', display: arcFs ? 'flex' : undefined, flexDirection: arcFs ? 'column' : undefined } },
      h('canvas', { ref: canvasRef, 'aria-hidden': 'true', style: { display: 'block', width: '100%', minHeight: 220, flex: arcFs ? '1 1 auto' : undefined, touchAction: 'pan-y', cursor: 'grab' } }),
      status !== 'ready' ? h('div', { role: 'status', style: { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', padding: 20, color: '#e2e8f0', background: 'rgba(5,7,15,0.88)', textAlign: 'center', fontSize: 12 } }, status === 'unavailable' ? props.unavailableText : props.loadingText) : null,
      h('div', { style: { padding: '6px 10px', color: '#cbd5e1', fontSize: 11, display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'space-between' } },
        h('span', { key: 'cap' }, props.captionText),
        h('span', { key: 'cam', role: 'group', 'aria-label': camText.group, style: { display: 'flex', gap: 4, alignItems: 'center' } },
          camBtn('city3d-cam-left', camText.left, '\u25c0', -0.35, 0),
          camBtn('city3d-cam-right', camText.right, '\u25b6', 0.35, 0),
          camBtn('city3d-cam-up', camText.up, '\u25b2', 0, 0.12),
          camBtn('city3d-cam-down', camText.down, '\u25bc', 0, -0.12),
          camBtn('city3d-cam-reset', camText.reset, '\u21ba', null, 0),
          h('button', {
            key: 'city3d-fs', type: 'button',
            onClick: function () { if (typeof window.__alloStemFS === 'function') window.__alloStemFS(arcFsRef.current); },
            'aria-pressed': arcFs ? 'true' : 'false',
            'aria-label': arcFs ? 'Exit fullscreen 3D arena (Escape)' : 'View the 3D arena fullscreen',
            style: camBtnStyle
          }, h('span', { 'aria-hidden': 'true' }, arcFs ? '✕' : '⛶'))),
        h('span', { key: 'hint', 'aria-hidden': 'true', style: { opacity: 0.75 } }, props.orbitHintText)));
  }

  function _arcClampedDpr() {
    var raw = (typeof window !== 'undefined' && typeof window.devicePixelRatio === 'number' && isFinite(window.devicePixelRatio))
      ? window.devicePixelRatio : 1;
    return Math.max(1, Math.min(2.5, raw));
  }

  function _arcStemPalette(isDark, isContrast) {
    var themeName = isContrast ? 'contrast' : (isDark ? 'dark' : 'light');
    var p = (typeof window !== 'undefined' && window.AlloStemTheme && typeof window.AlloStemTheme.palette === 'function')
      ? window.AlloStemTheme.palette(themeName)
      : null;
    if (isContrast) {
      return {
        panel: (p && p.panel) || '#000000',
        canvas: (p && p.canvas) || '#000000',
        ink: (p && p.ink) || '#ffffff',
        muted: (p && p.muted) || '#fde047',
        border: (p && p.border) || '#ffff00',
        buttonBg: (p && p.buttonBg) || '#000000',
        buttonText: (p && p.buttonText) || '#00ff00',
        archRing: '#ffffff',
        kernFill: 'rgba(0,255,0,0.22)',
        thrustOk: '#00ff00',
        thrustWarn: '#ffff00',
        thrustFail: '#ff66ff',
        activeBg: '#002b00'
      };
    }
    if (isDark) {
      return {
        panel: (p && p.panel) || '#0f172a',
        canvas: (p && p.canvas) || '#020617',
        ink: (p && p.ink) || '#f8fafc',
        muted: (p && p.muted) || '#94a3b8',
        border: (p && p.border) || '#334155',
        buttonBg: (p && p.buttonBg) || '#1e293b',
        buttonText: (p && p.buttonText) || '#f8fafc',
        archRing: '#cbd5e1',
        kernFill: 'rgba(34,211,238,0.22)',
        thrustOk: '#34d399',
        thrustWarn: '#fbbf24',
        thrustFail: '#fb7185',
        activeBg: '#1e3a5f'
      };
    }
    return {
      panel: (p && p.panel) || '#f8fafc',
      canvas: (p && p.canvas) || '#ffffff',
      ink: (p && p.ink) || '#0f172a',
      muted: (p && p.muted) || '#475569',
      border: (p && p.border) || '#cbd5e1',
      buttonBg: (p && p.buttonBg) || '#f1f5f9',
      buttonText: (p && p.buttonText) || '#0f172a',
      archRing: '#334155',
      kernFill: 'rgba(14,116,144,0.16)',
      thrustOk: '#059669',
      thrustWarn: '#b45309',
      thrustFail: '#dc2626',
      activeBg: '#e0f2fe'
    };
  }

  var ARC_THRUST_PRESETS = [
    { id: 'gateway', label: 'Catenary Arch', shape: 'catenary', span: 20, rise: 10, load: 25, thick: 1.2 },
    { id: 'roman', label: 'Roman Semicircle', shape: 'semicircular', span: 20, rise: 10, load: 25, thick: 1.2 },
    { id: 'shallow', label: 'Shallow Bridge', shape: 'parabolic', span: 30, rise: 4, load: 40, thick: 1.4 },
    { id: 'thin-collapse', label: 'Thin Hinge Risk', shape: 'semicircular', span: 24, rise: 12, load: 35, thick: 0.6 }
  ];

  function ArcCityThrustCanvas(props) {
    var React = (props && props.React) || (typeof window !== 'undefined' && window.React);
    if (!React || typeof React.useState !== 'function') return null;
    var h = React.createElement;
    var isContrast = !!(props && props.isContrast);
    var isDark = !isContrast && !!(props && props.isDark);
    var pal = _arcStemPalette(isDark, isContrast);

    var stShape = React.useState('catenary'), archShape = stShape[0], setArchShape = stShape[1];
    var stSpan = React.useState(20), spanM = stSpan[0], setSpanM = stSpan[1];
    var stRise = React.useState(10), riseM = stRise[0], setRiseM = stRise[1];
    var stLoad = React.useState(25), loadKNm = stLoad[0], setLoadKNm = stLoad[1];
    var stThick = React.useState(1.2), thickM = stThick[0], setThickM = stThick[1];
    var stPreset = React.useState('gateway'), activePreset = stPreset[0], setActivePreset = stPreset[1];
    var stW = React.useState(560), boxW = stW[0], setBoxW = stW[1];
    var stDesc = React.useState(''), gaDesc = stDesc[0], setGaDesc = stDesc[1];
    var stStep = React.useState(20), stepIdx = stStep[0], setStepIdx = stStep[1];
    var stPlay = React.useState(false), isSonifying = stPlay[0], setIsSonifying = stPlay[1];

    var wrapRef = React.useRef(null);
    var canvasRef = React.useRef(null);

    var thrust = computeArchThrustLine({
      spanM: spanM, riseM: riseM, archShape: archShape, uniformLoadKNm: loadKNm, crownThicknessM: thickM
    });

    var gaSamples = thrust.samples.map(function(pt, idx) {
      return { x: Number(pt.x.toFixed(2)), y: Number(pt.normalEccentricityM.toFixed(3)), label: 'Voussoir ' + idx };
    });

    React.useEffect(function() {
      var el = wrapRef.current;
      if (!el) return;
      var measure = function() {
        var w = el.clientWidth || 560;
        setBoxW(Math.max(260, Math.min(860, Math.round(w))));
      };
      measure();
      var ro = (typeof ResizeObserver === 'function')
        ? new ResizeObserver(measure)
        : ((typeof window !== 'undefined' && typeof window.ResizeObserver === 'function') ? new window.ResizeObserver(measure) : null);
      if (ro) {
        ro.observe(el);
        return function() { ro.disconnect(); };
      }
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('resize', measure);
        return function() { window.removeEventListener('resize', measure); };
      }
      return undefined;
    }, []);

    React.useEffect(function() {
      var canvas = canvasRef.current;
      if (!canvas) return;
      var cssW = Math.max(260, boxW);
      var cssH = 260;
      var dpr = _arcClampedDpr();
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';
      canvas.setAttribute('data-hidpi-dpr', String(dpr));
      canvas.setAttribute('data-arccity-thrust-dpr', String(dpr));
      var ctx2 = canvas.getContext && canvas.getContext('2d');
      if (!ctx2 || typeof ctx2.fillRect !== 'function' || typeof ctx2.beginPath !== 'function') return;
      if (typeof ctx2.setTransform === 'function') ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx2.fillStyle = pal.canvas;
      ctx2.fillRect(0, 0, cssW, cssH);

      var padX = 36, padTop = 26, padBot = 36;
      var plotW = cssW - padX * 2;
      var plotH = cssH - padTop - padBot;
      var maxY = Math.max(riseM + thickM * 0.9, 2);
      var toX = function(x) { return padX + ((x + spanM / 2) / spanM) * plotW; };
      var toY = function(y) { return padTop + plotH - (y / maxY) * plotH; };

      var pts = thrust.samples;

      // Arch ring polygon (extrados -> reversed intrados)
      ctx2.beginPath();
      pts.forEach(function(pt, i) {
        var px = toX(pt.x), py = toY(pt.yExtrados);
        if (i === 0) ctx2.moveTo(px, py); else ctx2.lineTo(px, py);
      });
      for (var ri = pts.length - 1; ri >= 0; ri--) {
        ctx2.lineTo(toX(pts[ri].x), toY(pts[ri].yIntrados));
      }
      ctx2.closePath();
      ctx2.strokeStyle = pal.archRing;
      ctx2.lineWidth = 1.8;
      ctx2.stroke();

      // Middle-third kern shaded band
      ctx2.beginPath();
      pts.forEach(function(pt, i) {
        var px = toX(pt.x), py = toY(pt.yMiddleThirdUpper);
        if (i === 0) ctx2.moveTo(px, py); else ctx2.lineTo(px, py);
      });
      for (var ki = pts.length - 1; ki >= 0; ki--) {
        ctx2.lineTo(toX(pts[ki].x), toY(pts[ki].yMiddleThirdLower));
      }
      ctx2.closePath();
      ctx2.fillStyle = pal.kernFill;
      ctx2.fill();

      // Hooke inverted hanging-chain thrust line
      var lineColor = thrust.stabilityStatus === 'compression-only'
        ? pal.thrustOk
        : (thrust.stabilityStatus === 'cracked-stable' ? pal.thrustWarn : pal.thrustFail);
      ctx2.strokeStyle = lineColor;
      ctx2.lineWidth = 2.8;
      ctx2.beginPath();
      pts.forEach(function(pt, i) {
        var px = toX(pt.x), py = toY(pt.yThrust);
        if (i === 0) ctx2.moveTo(px, py); else ctx2.lineTo(px, py);
      });
      ctx2.stroke();

      // Active stepped voussoir marker
      var stPt = pts[stepIdx % pts.length];
      if (stPt) {
        ctx2.fillStyle = pal.ink;
        ctx2.beginPath();
        ctx2.arc(toX(stPt.x), toY(stPt.yThrust), 5, 0, Math.PI * 2);
        ctx2.fill();
      }

      // Ground springing baseline & horizontal thrust indicator
      ctx2.strokeStyle = pal.border;
      ctx2.lineWidth = 1.4;
      ctx2.beginPath(); ctx2.moveTo(padX - 10, toY(0)); ctx2.lineTo(cssW - padX + 10, toY(0)); ctx2.stroke();

      if (typeof ctx2.fillText === 'function') {
        ctx2.fillStyle = pal.ink;
        ctx2.font = 'bold 11px system-ui, sans-serif';
        ctx2.fillText('H = wL\u00B2/(8h) = ' + thrust.horizontalThrustKN.toFixed(1) + ' kN \u00B7 FOS = ' + thrust.factorOfSafety.toFixed(2), padX, 16);
        ctx2.fillStyle = lineColor;
        ctx2.fillText('Status: ' + thrust.stabilityStatus + ' (max e = ' + thrust.maxEccentricityM.toFixed(2) + ' m vs t/6 = ' + thrust.middleThirdLimitM.toFixed(2) + ' m)', padX, cssH - 12);
      }
    }, [boxW, archShape, spanM, riseM, loadKNm, thickM, stepIdx, isDark, isContrast]);

    var getGA = function() {
      return (typeof window !== 'undefined' && ((window.StemLab && window.StemLab._graphAccess) || window.__alloGraphAccess)) || null;
    };

    var handleDescribe = function() {
      var ga = getGA();
      var summary = archShape + ' arch (L=' + spanM + ' m, h=' + riseM + ' m, t=' + thickM.toFixed(2) + ' m): horizontal thrust H = ' + thrust.horizontalThrustKN.toFixed(1) + ' kN, max eccentricity ' + thrust.maxEccentricityM.toFixed(2) + ' m vs middle-third limit ' + thrust.middleThirdLimitM.toFixed(2) + ' m \u2192 ' + thrust.stabilityStatus + ' (FOS ' + thrust.factorOfSafety.toFixed(2) + ').';
      if (ga && typeof ga.describeGraph === 'function') {
        var dRes = ga.describeGraph(gaSamples, { name: archShape + ' arch thrust-line eccentricity', xLabel: 'Position x (m)', yLabel: 'Eccentricity (m)' });
        if (dRes && dRes.text) summary = dRes.text + ' ' + summary;
      }
      setGaDesc(summary);
      if (ga && typeof ga.announceNow === 'function') ga.announceNow(summary, props && props.announceToSR);
      else if (props && typeof props.announceToSR === 'function') props.announceToSR(summary);
    };

    var handleSonify = function() {
      var ga = getGA();
      if (!ga || typeof ga.sonifyPlan !== 'function' || typeof ga.playPlan !== 'function') {
        setGaDesc('Audio sonification helper unavailable in this environment.');
        return;
      }
      if (isSonifying && typeof ga.stop === 'function') {
        ga.stop();
        setIsSonifying(false);
        return;
      }
      var plan = ga.sonifyPlan(gaSamples, { name: 'Arch thrust eccentricity' });
      ga.playPlan(plan, { key: 'arccity-thrust-line' });
      setIsSonifying(true);
    };

    var handleStepKeyDown = function(e) {
      var ga = getGA();
      if (ga && typeof ga.stepperKeyDown === 'function') {
        ga.stepperKeyDown(e, {
          points: gaSamples,
          index: stepIdx,
          onMove: function(nextIdx) {
            setStepIdx(nextIdx);
            var pt = thrust.samples[nextIdx];
            var msg = pt ? ('x=' + pt.x.toFixed(1) + ' m: arch y=' + pt.yArch.toFixed(2) + ' m, thrust y=' + pt.yThrust.toFixed(2) + ' m, ecc=' + pt.normalEccentricityM.toFixed(2) + ' m') : '';
            setGaDesc(msg);
            if (typeof ga.announceNow === 'function') ga.announceNow(msg, props && props.announceToSR);
          }
        });
      }
    };

    var btnStyle = function(active) {
      return {
        minHeight: 44,
        padding: '8px 12px',
        borderRadius: 8,
        border: '1px solid ' + (active ? pal.thrustOk : pal.border),
        background: active ? pal.activeBg : pal.buttonBg,
        color: pal.buttonText,
        fontWeight: 700,
        fontSize: 12,
        cursor: 'pointer'
      };
    };

    var applyPreset = function(p) {
      setArchShape(p.shape); setSpanM(p.span); setRiseM(p.rise); setLoadKNm(p.load); setThickM(p.thick);
      setActivePreset(p.id);
    };

    return h('section', {
      'data-arccity-thrust-lab': 'true',
      'aria-labelledby': 'arccity-thrust-heading',
      style: {
        background: pal.panel,
        color: pal.ink,
        border: '1px solid ' + pal.border,
        borderRadius: 12,
        padding: 14,
        marginTop: 14
      }
    },
      h('h3', { id: 'arccity-thrust-heading', style: { margin: '0 0 4px', fontSize: 15, fontWeight: 800, color: pal.ink } },
        'Catenary vs. Semicircular Arch Thrust-Line & Middle-Third Stability Lab'),
      h('p', { id: 'arccity-thrust-caption', style: { margin: '0 0 10px', fontSize: 12, color: pal.muted } },
        'Hooke inverted chain y = a\u00B7cosh(x/a) \u00B7 H = wL\u00B2/(8h) = ' + thrust.horizontalThrustKN.toFixed(1) + ' kN \u00B7 Middle-third: ' + (thrust.withinMiddleThird ? 'SAFE (compression-only)' : thrust.stabilityStatus)),
      h('div', { ref: wrapRef, style: { width: '100%', overflow: 'hidden', borderRadius: 10, border: '1px solid ' + pal.border, background: pal.canvas } },
        h('canvas', {
          ref: canvasRef,
          role: 'img',
          'aria-labelledby': 'arccity-thrust-heading',
          'aria-describedby': 'arccity-thrust-caption',
          'data-arccity-thrust-canvas': 'true',
          style: { display: 'block', width: '100%', height: 260 }
        })
      ),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 } },
        [['catenary', 'Catenary (Hooke)'], ['parabolic', 'Parabolic'], ['semicircular', 'Semicircular'], ['pointed', 'Pointed']].map(function(sh) {
          return h('button', {
            key: sh[0],
            type: 'button',
            'data-arccity-thrust-shape': sh[0],
            'aria-pressed': archShape === sh[0] ? 'true' : 'false',
            style: btnStyle(archShape === sh[0]),
            onClick: function() { setArchShape(sh[0]); setActivePreset('custom'); }
          }, sh[1]);
        }),
        ARC_THRUST_PRESETS.map(function(p) {
          return h('button', {
            key: p.id,
            type: 'button',
            'data-arccity-thrust-preset': p.id,
            'aria-pressed': activePreset === p.id ? 'true' : 'false',
            style: btnStyle(activePreset === p.id),
            onClick: function() { applyPreset(p); }
          }, p.label);
        })
      ),
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 10, marginTop: 10 } },
        h('div', null,
          h('label', { htmlFor: 'arc-thrust-span', style: { display: 'block', fontSize: 12, fontWeight: 700, color: pal.ink, marginBottom: 4 } }, 'Span L = ' + spanM + ' m'),
          h('input', { id: 'arc-thrust-span', type: 'range', min: 6, max: 60, step: 2, value: spanM, style: { width: '100%' }, onChange: function(e) { setSpanM(Number(e.target.value)); setActivePreset('custom'); } })
        ),
        h('div', null,
          h('label', { htmlFor: 'arc-thrust-rise', style: { display: 'block', fontSize: 12, fontWeight: 700, color: pal.ink, marginBottom: 4 } }, 'Rise h = ' + riseM + ' m'),
          h('input', { id: 'arc-thrust-rise', type: 'range', min: 2, max: 30, step: 1, value: riseM, style: { width: '100%' }, onChange: function(e) { setRiseM(Number(e.target.value)); setActivePreset('custom'); } })
        ),
        h('div', null,
          h('label', { htmlFor: 'arc-thrust-load', style: { display: 'block', fontSize: 12, fontWeight: 700, color: pal.ink, marginBottom: 4 } }, 'Load w = ' + loadKNm + ' kN/m'),
          h('input', { id: 'arc-thrust-load', type: 'range', min: 5, max: 120, step: 5, value: loadKNm, style: { width: '100%' }, onChange: function(e) { setLoadKNm(Number(e.target.value)); setActivePreset('custom'); } })
        ),
        h('div', null,
          h('label', { htmlFor: 'arc-thrust-thick', style: { display: 'block', fontSize: 12, fontWeight: 700, color: pal.ink, marginBottom: 4 } }, 'Crown thickness t = ' + thickM.toFixed(2) + ' m'),
          h('input', { id: 'arc-thrust-thick', type: 'range', min: 0.3, max: 3.0, step: 0.1, value: thickM, style: { width: '100%' }, onChange: function(e) { setThickM(Number(e.target.value)); setActivePreset('custom'); } })
        )
      ),
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 8, marginTop: 10, fontSize: 12 } },
        h('div', { style: { padding: 8, borderRadius: 8, border: '1px solid ' + pal.border } },
          h('strong', null, 'Thrust H = ' + thrust.horizontalThrustKN.toFixed(1) + ' kN'),
          h('div', { style: { color: pal.muted } }, 'V = ' + thrust.verticalReactionKN.toFixed(1) + ' kN \u00B7 \u03B8 = ' + thrust.thrustAngleDeg.toFixed(1) + '\u00B0')
        ),
        h('div', { style: { padding: 8, borderRadius: 8, border: '1px solid ' + pal.border } },
          h('strong', null, 'Max Ecc: ' + thrust.maxEccentricityM.toFixed(2) + ' m'),
          h('div', { style: { color: pal.muted } }, 'Middle-third t/6 = ' + thrust.middleThirdLimitM.toFixed(2) + ' m')
        ),
        h('div', { style: { padding: 8, borderRadius: 8, border: '1px solid ' + pal.border } },
          h('strong', null, 'FOS = ' + thrust.factorOfSafety.toFixed(2)),
          h('div', { style: { color: pal.muted } }, 'Catenary a = ' + thrust.catenaryParamA.toFixed(2) + ' m')
        )
      ),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 } },
        h('button', { type: 'button', 'data-arccity-ga-describe': 'true', style: btnStyle(false), onClick: handleDescribe }, 'Describe Thrust Line'),
        h('button', { type: 'button', 'data-arccity-ga-sonify': 'true', 'aria-pressed': isSonifying ? 'true' : 'false', style: btnStyle(isSonifying), onClick: handleSonify }, isSonifying ? 'Stop Audio' : 'Sonify Eccentricity'),
        h('button', {
          type: 'button',
          'data-arccity-ga-step': 'true',
          style: btnStyle(false),
          onKeyDown: handleStepKeyDown,
          onClick: function() {
            var next = (stepIdx + 1) % thrust.samples.length;
            setStepIdx(next);
            var pt = thrust.samples[next];
            setGaDesc('x=' + pt.x.toFixed(1) + ' m \u2192 ecc ' + pt.normalEccentricityM.toFixed(2) + ' m (' + (pt.inMiddleThird ? 'in middle third' : 'outside middle third') + ')');
          }
        }, 'Step Voussoirs (Arrows)')
      ),
      gaDesc ? h('p', { 'data-arccity-ga-description': 'true', role: 'status', 'aria-live': 'polite', style: { margin: '8px 0 0', fontSize: 12, color: pal.ink } }, gaDesc) : null
    );
  }

  if (typeof window !== 'undefined') {
    window.__alloArcCityPure = Object.freeze({
      computeArchThrustLine: computeArchThrustLine,
      ArcCityThrustCanvas: ArcCityThrustCanvas,
      levelById: levelById,
      defaultParams: defaultParams,
      sampleCurve: sampleCurve,
      classifyShot: classifyShot,
      arcStructureGuides: arcStructureGuides,
      arcShotAnalysis: arcShotAnalysis
    });
  }

  function ArcCitySheetExportBar(p) {
    var R = p.React;
    var st = R.useState(false);
    var mounted = st[0];
    var setMounted = st[1];
    R.useEffect(function () { setMounted(true); }, []);
    if (!mounted) return null;
    var btnStyle = p.isContrast
      ? { background: '#000000', color: '#ffff00', border: '2px solid #ffff00', borderRadius: 10, minHeight: 44, padding: '8px 14px', fontWeight: 800, fontSize: 13, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }
      : (p.isDark
        ? { background: '#3b0764', color: '#fae8ff', border: '1px solid #e879f9', borderRadius: 10, minHeight: 44, padding: '8px 14px', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }
        : { background: '#fdf4ff', color: '#86198f', border: '1px solid #c026d3', borderRadius: 10, minHeight: 44, padding: '8px 14px', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 });
    return R.createElement('div', {
      'data-arccity-sheet-bar': '1',
      style: { display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, padding: '8px 4px', marginTop: 8, flexWrap: 'wrap' }
    },
      R.createElement('button', {
        type: 'button',
        'data-print-sheet': '1',
        'data-arccity-export': 'sheet',
        onClick: p.onExport,
        'aria-label': p.ariaLabel,
        title: p.ariaLabel,
        style: btnStyle
      }, p.label)
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // Registration + render
  // ══════════════════════════════════════════════════════════════════════
  window.StemLab.registerTool('arccity', {
    themeMode: 'native',
    icon: '🌆', // 🌆
    label: 'Arc City',
    desc: 'Author functions, re-light a neon city, and battle across two function-powered Circuit Clash arenas.',
    color: 'fuchsia',
    category: 'strategy',
    gradeRange: '7-12',
    // The only reviewed tool with NO quest hooks at all -- all its progress logic
    // (byLevel, badges, familyStatus) lived behind the internal badge strip. These
    // read the same state the teacher summary reads, and the independence hook uses
    // the tool's own strongest distinction: solved WITHOUT the scaffold.
    questDataKey: '_arccity',
    questHooks: [
      { id: 'arc_first_light', label: 'Re-light your first district', icon: '🌆',
        check: function (d) { var b = (d && d.byLevel) || {}; return Object.keys(b).some(function (k) { return b[k] && b[k].solved; }); },
        progress: function (d) { var b = (d && d.byLevel) || {}; var n = Object.keys(b).filter(function (k) { return b[k] && b[k].solved; }).length; return n + ' lit'; } },
      { id: 'arc_independent', label: 'Solve 3 levels without the scaffold', icon: '🦉',
        check: function (d) { var b = (d && d.byLevel) || {}; return Object.keys(b).filter(function (k) { return b[k] && b[k].solved && b[k].independent; }).length >= 3; },
        progress: function (d) { var b = (d && d.byLevel) || {}; return Math.min(3, Object.keys(b).filter(function (k) { return b[k] && b[k].solved && b[k].independent; }).length) + '/3 independent'; } },
      { id: 'arc_badges', label: 'Earn 5 badges', icon: '🏅',
        check: function (d) { return ((d && d.badges) || []).length >= 5; },
        progress: function (d) { return Math.min(5, ((d && d.badges) || []).length) + '/5'; } }
    ],
    render: function (ctx) {
      // This tool had no translator at all: every string it speaks was a bare
      // literal with no key, so no translator was ever shown them.
      var __alloT = function (k, fb) { var v; try { v = (typeof ctx.t === 'function') ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null) ? (fb != null ? fb : k) : v; };
      var React = ctx && ctx.React;
      if (!React) { return null; }
      var h = React.createElement;
      try {
        var toolData = ctx.toolData || {};
        var setToolData = ctx.setToolData;
        // honor the 2nd-arg English fallback (ctx.t is single-arg & ignores it; see dev-tools/check_i18n_fallback.cjs)
        var t = function (k, fb) { var v; try { v = (typeof ctx.t === 'function') ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null) ? (fb != null ? fb : k) : v; };

        // Render the board immediately from an inline default; persist the initial
        // state in the background. This previously returned a "Loading…" placeholder
        // and gated the first board render on a setToolData round-trip — but that
        // setState runs DURING render, so the host defers it (setTimeout via
        // _renderingFlag), which left the tool STUCK on "Loading…". Reading a default
        // inline (the same pattern Dino Lab uses) renders the board on the first
        // pass; interactions still persist via the event-handler setToolData calls.
        var rawArcState = toolData._arccity;
        var S = migrateArcState(rawArcState);
        // Migration is idempotent and preserves every existing progress field. The
        // host defers render-phase writes, so first paint remains immediate.
        if ((!rawArcState || rawArcState.schemaVersion !== ARC_STATE_VERSION) && typeof setToolData === 'function') {
          setToolData(function (prev) {
            var migrated = migrateArcState(prev && prev._arccity);
            if (prev && prev._arccity && prev._arccity.schemaVersion === ARC_STATE_VERSION) return prev;
            return Object.assign({}, prev, { _arccity: migrated });
          });
        }
        var byLevel = S.byLevel || {};
        // ── Level resolution. For the Gauntlet (L9) the EFFECTIVE level is the
        // current stage's geometry, cloned under a namespaced id ('G-Lx') so every
        // downstream updater/byLevel key/classifyShot works unchanged — the gauntlet
        // is pure orchestration on top of the existing one-family-per-level machine. ──
        var rawLevel = levelById(S.levelId || 'L1');
        var gauntlet = null;
        var level;
        if (rawLevel.family === 'gauntlet') {
          var gIdx = (S.gauntlet && typeof S.gauntlet.idx === 'number') ? S.gauntlet.idx : 0;
          if (gIdx < 0) gIdx = 0;
          // Fresh run (idx 0): RE-EVALUATE the adaptive order against the player's
          // CURRENT standalone history, so re-entering after progress made elsewhere
          // reflects it (honours the "adaptive" contract). Mid-run (idx>0): keep the
          // cached order so stages never reorder under the player. resetGauntlet()
          // rebuilds then sets idx 0, which this path then re-evaluates.
          var gOrder = (gIdx > 0 && S.gauntlet && S.gauntlet.order && S.gauntlet.order.length)
            ? S.gauntlet.order
            : gauntletOrder(byLevel, rawLevel.stages);
          if (!gOrder.length) {
            // No solved families to sequence (only reachable via odd state — the
            // unlock rule needs >= GAUNTLET_MIN_FAMILIES). Show a gentle note instead
            // of resolving a phantom stage.
            gauntlet = { order: [], idx: 0, total: 0, stageId: null, why: '', empty: true };
            level = rawLevel;
          } else {
            if (gIdx > gOrder.length - 1) gIdx = gOrder.length - 1;
            var gStageId = gOrder[gIdx];
            level = Object.assign({}, levelById(gStageId), { id: 'G-' + gStageId });
            gauntlet = { order: gOrder, idx: gIdx, total: gOrder.length, stageId: gStageId, why: gauntletWhy(byLevel, gStageId) };
            // Persist the adaptive order once (built from the player's standalone
            // history at entry), so it stays stable across renders/sessions.
            if ((!S.gauntlet || !S.gauntlet.order) && typeof setToolData === 'function') {
              setToolData(function (prev) {
                var cur = (prev && prev._arccity) || S;
                if (cur.gauntlet && cur.gauntlet.order) return prev;
                return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { gauntlet: { order: gOrder, idx: 0 } }) });
              });
            }
          }
        } else {
          level = rawLevel;
        }
        var lIdx = levelIndex(level.id);
        var rawLS = byLevel[level.id];
        // Supply what is MISSING; never discard what is there. This used to read
        // `rawLS.params ? rawLS : <blank>`, so a record carrying real progress but no
        // `params` (a corrupted or cross-version save — the same input class wave 27
        // hardened) was thrown away wholesale and `solved` silently became false. That
        // disagreed with every OTHER surface, which reads byLevel directly: the tally
        // still said "City restored 1/12", the star still showed, and isLevelUnlocked
        // still opened the next level — but the Next-level CTA (which reads ls.solved)
        // vanished, so the tool credited the solve and withheld the way forward.
        var ls = Object.assign({ params: defaultParams(level), shots: 0, solved: false, misses: 0 }, rawLS || {});
        // Every param this level declares must end up a FINITE number. A saved record
        // can carry a params object that is empty, an array, or partly the wrong type
        // ({m:'x'}), and each of those reaches the board as the same failure the battle
        // number input used to: sliders reading "NaN", the equation printing
        // "y = NaN · x +", and the narration saying the beam "missed it by Infinity
        // units". Rebuild from the level's own declared params, taking the saved value
        // only when it is usable, so the object shape can never be trusted blindly.
        var P = arcSafeParams(level, ls.params);
        ls.params = P;
        var res = classifyShot(level, P);
        // The Gauntlet LOCKS to the independent (preview-hidden-until-Fire) tier so
        // every stage is solved by prediction — the Grand Tour run is genuinely
        // preview-hidden, not a fished result. The proactive miss hint (>= HINT_AFTER
        // misses) still fires, so it stays humane, not punitive.
        var tier = gauntlet ? 'independent' : (S.tier || 'practice');
        var badges = S.badges || [];
        var showPreview = previewVisible(tier, S.fired);
        var indepSolved = !!(ls && ls.independent);
        // Which parameters the player is currently driving, and a tick that only
        // advances when that SET changes — the co-highlight (§4.2) reads both. Declared
        // here, above every consumer (paramRow and the equation), per the flat-handler
        // render-crash rule in §10.1.
        var touchedNames = (S.touch && S.touch.names) || [];
        var touchTick = (S.touch && S.touch.n) || 0;
        var view = S.view || 'play';
        var battle = normalizeBattleState(S.battle);
        var battleArenaConfig = battleArena(battle.arena);
        var battleLaneMeta = battleArenaConfig.lanes;
        var exportEnabled = !!S.exportEnabled;
        var muted = S.muted !== false; // audio OFF by default (§7.3)
        var keysOpen = !!S.keysOpen;
        // §8.1's shortcut grammar, written down once so the panel, the hint line and
        // the handler can never drift apart.
        var SHORTCUTS = [
          ['F', t('arccity.key_fire', 'Fire the beam')],
          ['R', t('arccity.key_reset', 'Reset this level')],
          ['H', t('arccity.key_hintk', 'Show the tip (once you have had a few tries)')],
          ['B', t('arccity.key_board', 'Read the board out again')],
          ['1 2 3', t('arccity.key_tier', 'Switch authoring tier')],
          ['C', t('arccity.key_calm', 'Calm board on/off')],
          ['?', t('arccity.key_help', 'Show or hide this list')],
          ['↑ ↓ ← →', t('arccity.key_arrows', 'Nudge the focused slider (hold Shift for bigger steps)')]
        ];

        // ── state updaters (all via setToolData; no React hooks) ──
        function mergeLevel(prevRoot, partial, paramsOverride) {
          var cur = (prevRoot && prevRoot._arccity) || S;
          var bl = Object.assign({}, cur.byLevel || {});
          var base = Object.assign({ params: defaultParams(level), shots: 0, solved: false, misses: 0 }, bl[level.id] || {});
          if (paramsOverride) base = Object.assign({}, base, { params: paramsOverride });
          bl[level.id] = Object.assign({}, base, partial || {});
          return Object.assign({}, prevRoot, { _arccity: Object.assign({}, cur, { byLevel: bl }, partial && partial._root ? partial._root : {}) });
        }
        // ── Co-highlighting bookkeeping (§4.2). Records WHICH parameters the player is
        // currently driving, so the equation can mark them. The tick only advances when
        // the SET of touched names changes — during a continuous drag the names stay
        // the same, so the pulse fires once at the start instead of restarting every
        // frame (which would read as a flicker, not a link).
        function touchPatch(cur, names) {
          var prev = cur && cur.touch;
          var same = !!(prev && prev.names && prev.names.length === names.length && names.every(function (n2) { return prev.names.indexOf(n2) >= 0; }));
          return { names: names, n: same ? (prev.n || 0) : (((prev && prev.n) || 0) + 1) };
        }
        function setParam(name, raw) {
          if (typeof setToolData !== 'function') return;
          var nv = clampStep(raw, level.params[name]);
          var np = Object.assign({}, P); np[name] = nv;
          setToolData(function (prev) {
            var cur = (prev && prev._arccity) || S;
            var bl = Object.assign({}, cur.byLevel || {});
            var base = Object.assign({ params: defaultParams(level), shots: 0, solved: false, misses: 0 }, bl[level.id] || {});
            bl[level.id] = Object.assign({}, base, { params: np });
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { byLevel: bl, fired: false, touch: touchPatch(cur, [name]) }) });
          });
        }
        function setParamsMulti(np) {
          if (typeof setToolData !== 'function') return;
          setToolData(function (prev) {
            var cur = (prev && prev._arccity) || S;
            var bl = Object.assign({}, cur.byLevel || {});
            var base = Object.assign({ params: defaultParams(level), shots: 0, solved: false, misses: 0 }, bl[level.id] || {});
            bl[level.id] = Object.assign({}, base, { params: Object.assign({}, base.params, np) });
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { byLevel: bl, fired: false, touch: touchPatch(cur, Object.keys(np)) }) });
          });
        }
        function fire() {
          if (typeof setToolData !== 'function') return;
          var r = classifyShot(level, P);
          var shotsNow = (ls.shots || 0) + 1;
          var newBadges = badgesForSolve(level, r, shotsNow, tier, badges);
          // §9.2: "used independently" requires hidden-preview tier (a/c) AND no
          // directive hint used (b). The hint shows at >= HINT_AFTER misses, so a
          // solve after that many misses is hint-assisted → not counted independent.
          var indep = r.result === 'hit' && solveIsIndependent(tier) && (ls.misses || 0) < HINT_AFTER;
          // Grand Tour: only on the final stage's solve — and the gauntlet only
          // advances on a solve, so reaching the last index means every prior
          // family was already re-lit (no false award).
          if (gauntlet && r.result === 'hit' && gauntlet.idx === gauntlet.total - 1 && badges.indexOf('grand-tour') === -1 && newBadges.indexOf('grand-tour') === -1) newBadges.push('grand-tour');
          setToolData(function (prev) {
            var cur = (prev && prev._arccity) || S;
            var bl = Object.assign({}, cur.byLevel || {});
            var base = Object.assign({ params: defaultParams(level), shots: 0, solved: false, misses: 0, independent: false }, bl[level.id] || {});
            var shots = (base.shots || 0) + 1;
            var solved = base.solved || r.result === 'hit';
            var misses = (base.misses || 0) + (r.result === 'hit' ? 0 : 1);
            // flawless (3rd star): an independent solve with ZERO misses THIS run
            // (base.misses is the count before this shot). Sticky once earned.
            var flawless = base.flawless || (r.result === 'hit' && solveIsIndependent(tier) && (base.misses || 0) === 0);
            // lastShot / prevShot: the params of this shot and the one before it —
            // two tiny numeric objects (never sample arrays, §10.1) that let the board
            // draw the PREVIOUS attempt as a faint trail, so a tweak is visible as a
            // before/after instead of a curve that silently replaces itself.
            bl[level.id] = Object.assign({}, base, { params: P, shots: shots, solved: solved, misses: misses, independent: base.independent || indep, flawless: flawless, prevShot: base.lastShot || null, lastShot: P });
            var mergedBadges = (cur.badges || []).slice();
            newBadges.forEach(function (bd) { if (mergedBadges.indexOf(bd) === -1) mergedBadges.push(bd); });
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { byLevel: bl, fired: true, badges: mergedBadges }) });
          });
          var msg = describeResult(level, r, shotsNow);
          if (r.result === 'hit') {
            if (indep) msg += ' ' + t('arccity.independent', 'Solved independently — the preview was hidden.');
            if (gauntlet) {
              msg += gauntlet.idx < gauntlet.total - 1
                ? ' ' + t('arccity.stage_cleared', 'Stage cleared — press Next challenge.')
                : ' ' + t('arccity.gauntlet_complete', 'Gauntlet complete — you re-lit a node with every function family you had solved!');
            } else if (lIdx < LEVELS.length - 1) {
              msg += ' ' + t('arccity.unlocked', 'Next level unlocked!');
            }
            if (newBadges.length) msg += ' ' + t('arccity.badge', 'Badge earned: ') + newBadges.map(badgeLabel).join(', ') + '.';
          }
          announceArc(ctx, msg);
          if (!muted) { try { sfxFire(); if (r.result === 'hit') sfxHit(); else sfxBlock(); } catch (e) { } }
          // Subtle haptic punch on a hit (mobile), unless the user prefers reduced motion.
          if (r.result === 'hit') { try { var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; if (!rm && navigator.vibrate) navigator.vibrate(14); } catch (e) { } }
        }
        function advanceGauntlet() {
          if (typeof setToolData !== 'function' || !gauntlet) return;
          var ni = Math.min(gauntlet.idx + 1, gauntlet.total - 1);
          setToolData(function (prev) {
            var cur = (prev && prev._arccity) || S;
            // Persist the render's CURRENT order (the fresh idx-0 evaluation) so the
            // rest of the run is frozen to what the player just started on.
            // _focusFire: move keyboard focus to the Fire button after this re-render
            // (the Next button the user just clicked is gone — otherwise focus drops
            // to <body>). focusFireRef clears the flag once it has focused.
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { gauntlet: { order: gauntlet.order, idx: ni }, fired: false, _focusFire: true }) });
          });
          var nextLv = levelById(gauntlet.order[ni]);
          announceArc(ctx, t('arccity.challenge', 'Challenge') + ' ' + (ni + 1) + ' / ' + gauntlet.total + ': ' + nextLv.title + '. ' + describeBoard(nextLv));
        }
        function resetGauntlet() {
          if (typeof setToolData !== 'function' || !gauntlet) return;
          setToolData(function (prev) {
            var cur = (prev && prev._arccity) || S;
            // Clear only this run's per-stage clone state ('G-*'); standalone level
            // progress (which drives the adaptive order) is untouched, so the fresh
            // order is RE-EVALUATED against the player's current standalone history.
            var bl = Object.assign({}, cur.byLevel || {});
            Object.keys(bl).forEach(function (k) { if (k.indexOf('G-') === 0) delete bl[k]; });
            var fresh = gauntletOrder(bl, rawLevel.stages);
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { byLevel: bl, gauntlet: { order: fresh, idx: 0 }, fired: false, _focusFire: true }) });
          });
          announceArc(ctx, t('arccity.gauntlet_restarted', 'Gauntlet restarted — a fresh run, preview hidden. Predict, then Fire.'));
        }
        // Ref on the Fire button: when a control that just vanished (Next/Restart) set
        // _focusFire, move focus here so keyboard users aren't dropped to <body>, then
        // clear the flag (a post-commit callback, so this setToolData is safe).
        function focusFireRef(el) {
          if (!el || !S._focusFire || typeof setToolData !== 'function') return;
          try { el.focus(); } catch (e) { }
          setToolData(function (prev) {
            var cur = (prev && prev._arccity) || S;
            if (!cur._focusFire) return prev;
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { _focusFire: false }) });
          });
        }
        function toggleCalm() {
          if (typeof setToolData !== 'function') return;
          setToolData(function (prev) {
            var cur = (prev && prev._arccity) || S;
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { calm: !cur.calm }) });
          });
          announceArc(ctx, calm
            ? t('arccity.calm_off', 'Full board: city backdrop and glow are back.')
            : t('arccity.calm_on', 'Calm board: backdrop, glow and idle motion off. Nothing that carries information is hidden.'));
        }
        function toggleKeys() {
          if (typeof setToolData !== 'function') return;
          setToolData(function (prev) {
            var cur = (prev && prev._arccity) || S;
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { keysOpen: !cur.keysOpen }) });
          });
        }
        function dismissIntro() {
          if (typeof setToolData !== 'function') return;
          setToolData(function (prev) {
            var cur = (prev && prev._arccity) || S;
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { introSeen: true }) });
          });
        }
        function toggleMute() {
          if (typeof setToolData !== 'function') return;
          setToolData(function (prev) {
            var cur = (prev && prev._arccity) || S;
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { muted: !(cur.muted !== false) }) });
          });
          announceArc(ctx, muted ? t('arccity.sound_on', 'Sound on.') : t('arccity.sound_off', 'Sound off.'));
        }
        function resetLevel() {
          if (typeof setToolData !== 'function') return;
          setToolData(function (prev) {
            var cur = (prev && prev._arccity) || S;
            var bl = Object.assign({}, cur.byLevel || {});
            var base = Object.assign({ params: defaultParams(level), shots: 0, solved: false, misses: 0 }, bl[level.id] || {});
            // Reset = a FRESH attempt: clear the shot/miss counters (so a clean run can
            // earn the 3rd star) but KEEP the earned achievements (solved/independent/
            // flawless/stars never regress).
            bl[level.id] = Object.assign({}, base, { params: defaultParams(level), shots: 0, misses: 0, prevShot: null, lastShot: null, hintOpen: false, hintDismissedAt: null });
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { byLevel: bl, fired: false, touch: null }) });
          });
          announceArc(ctx, t('arccity.reset', 'Reset. ') + describeBoard(level));
        }
        function switchLevel(id) {
          if (typeof setToolData !== 'function') return;
          setToolData(function (prev) {
            var cur = (prev && prev._arccity) || S;
            // touch is per-level (the names differ between families), so a level
            // switch clears it rather than carrying a stale highlight across.
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { levelId: id, fired: false, touch: null }) });
          });
          announceArc(ctx, describeBoard(levelById(id)));
        }
        function setTier(tr) {
          if (typeof setToolData !== 'function') return;
          setToolData(function (prev) {
            var cur = (prev && prev._arccity) || S;
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { tier: tr, fired: false }) });
          });
          announceArc(ctx, t('arccity.tier', 'Tier:') + ' ' + tierLabel(tr) + '. ' + tierBlurb(tr));
        }
        function setView(v) {
          if (typeof setToolData !== 'function') return;
          setToolData(function (prev) {
            var cur = migrateArcState((prev && prev._arccity) || S);
            var patch = { view: v };
            if (v === 'battle' && !cur.battle) patch.battle = createBattleState('cpu');
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, patch) });
          });
          announceArc(ctx, v === 'teacher' ? t('arccity.view_teacher', 'Teacher view.') : (v === 'battle' ? 'Circuit Clash battle view.' : t('arccity.view_play', 'Play view.')));
        }
        function replaceBattle(nextBattle, rootPatch) {
          if (typeof setToolData !== 'function') return;
          setToolData(function (prev) {
            var cur = migrateArcState((prev && prev._arccity) || S);
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, rootPatch || {}, { battle: normalizeBattleState(nextBattle) }) });
          });
        }
        function setBattleMode(mode) {
          replaceBattle(createBattleState(mode, { assist: battle.assist, trailRule: battle.trailRule, cpuLevel: battle.cpuLevel, arena: battle.arena }));
          announceArc(ctx, 'New Circuit Clash match: ' + (mode === 'hotseat' ? 'two-player hot-seat.' : 'solo versus CPU.'));
        }
        function setBattleArena(arenaId) {
          var arena = battleArena(arenaId);
          replaceBattle(createBattleState(battle.mode, { assist: battle.assist, trailRule: battle.trailRule, cpuLevel: battle.cpuLevel, arena: arena.id }));
          announceArc(ctx, arena.title + ' arena selected. New match ready. ' + arena.blurb);
        }
        function setBattleAssist(assist) {
          var next = normalizeBattleState(battle);
          next.assist = assist === 'challenge' ? 'challenge' : 'guided';
          var message = next.assist === 'challenge' ? 'Challenge aim enabled. The trajectory and result preview stay hidden until Fire.' : 'Guided aim enabled. The trajectory and result preview are visible before Fire.';
          next.log = [message].concat(next.log).slice(0, 12);
          replaceBattle(next);
          announceArc(ctx, message);
        }
        function setBattleTrailRule(rule) {
          var trailRule = rule === 'walls' ? 'walls' : 'visual';
          var next = createBattleState('hotseat', { assist: battle.assist, trailRule: trailRule, cpuLevel: battle.cpuLevel, arena: battle.arena });
          var message = trailRule === 'walls'
            ? 'Trail Walls enabled. Failed opposing trails can block later shots in the same circuit. New match ready.'
            : 'Visual Trails enabled. Trails show shot history but do not block beams. New match ready.';
          next.log = [message].concat(next.log).slice(0, 12);
          replaceBattle(next);
          announceArc(ctx, message);
        }
        function setBattleCpuLevel(level) {
          var next = normalizeBattleState(battle);
          next.cpuLevel = level === 'practice' ? 'practice' : 'standard';
          var message = next.cpuLevel === 'practice' ? 'Practice CPU enabled. It demonstrates one near miss before solving each relay.' : 'Standard CPU enabled. It uses a direct solved strategy.';
          next.log = [message].concat(next.log).slice(0, 12);
          replaceBattle(next);
          announceArc(ctx, message);
        }
        function setBattleLane(lane) {
          var next = normalizeBattleState(battle), selected = next.selectedLane.slice();
          selected[next.turn] = lane;
          replaceBattle(Object.assign({}, next, { selectedLane: selected }));
          announceArc(ctx, battleLaneMeta[lane].title + ' selected. ' + describeBoard(battleLane(lane, battle.arena)));
        }
        function setBattleParam(name, raw) {
          var next = normalizeBattleState(battle);
          var seat = next.turn, lane = next.selectedLane[seat], laneLevel = battleLane(lane, next.arena);
          if (!laneLevel.params[name] || laneLevel.params[name].locked) return;
          var value = snapToRange(Number(raw), laneLevel.params[name]);
          var drafts = next.drafts.map(function (seatDrafts) {
            return seatDrafts.map(function (p) { return Object.assign({}, p); });
          });
          drafts[seat][lane][name] = value;
          replaceBattle(Object.assign({}, next, { drafts: drafts }));
        }
        function setBattleWeapon(weapon) {
          var next = normalizeBattleState(battle), seat = next.turn;
          if (next.trailRule !== 'walls' || next.status === 'won' || next.handoff) return;
          var weapons = next.weapon.slice();
          weapons[seat] = weapon === 'phase' && next.phaseCharges[seat] > 0 ? 'phase' : 'standard';
          replaceBattle(Object.assign({}, next, { weapon: weapons }));
          announceArc(ctx, weapons[seat] === 'phase' ? 'Phase Pulse armed. This shot will pass through light trails but must still clear the circuit.' : 'Standard function trail armed.');
        }
        function beginBattleTurn() {
          var outcome = battleBeginTurn(battle);
          if (outcome.battle === battle || !battle.handoff) return;
          replaceBattle(outcome.battle);
          announceArc(ctx, outcome.message);
        }

        function fireBattle() {
          if (battle.status === 'won') return;
          if (battle.handoff) {
            announceArc(ctx, 'Pass the device and confirm the next player before firing.');
            return;
          }
          if (battle.mode === 'cpu' && battle.turn === 1) {
            announceArc(ctx, 'CPU turn. Press Run CPU turn.');
            return;
          }
          var outcome = battleFire(battle);
          replaceBattle(outcome.battle);
          announceArc(ctx, outcome.message);
          if (!muted) { try { sfxFire(); if (outcome.captured) sfxHit(); else sfxBlock(); } catch (e) { } }
        }
        function runBattleCpu() {
          if (battle.mode !== 'cpu' || battle.turn !== 1 || battle.status === 'won') return;
          var choice = battleCpuChoice(battle);
          var prepared = normalizeBattleState(battle);
          var selected = prepared.selectedLane.slice(); selected[1] = choice.lane;
          prepared = Object.assign({}, prepared, { selectedLane: selected });
          var outcome = battleFire(prepared, choice.params, choice.lane);
          var cpuMessage = choice.strategy === 'probe' ? 'CPU practice probe. ' + outcome.message : outcome.message;
          outcome.battle.log[0] = cpuMessage;
          replaceBattle(outcome.battle);
          announceArc(ctx, cpuMessage);
          if (!muted) { try { sfxFire(); if (outcome.captured) sfxHit(); else sfxBlock(); } catch (e) { } }
        }
        function resetBattle() {
          replaceBattle(createBattleState(battle.mode, { assist: battle.assist, trailRule: battle.trailRule, cpuLevel: battle.cpuLevel, arena: battle.arena }));
          announceArc(ctx, 'Circuit Clash reset. Player 1 begins.');
        }
        function setBattleReplay(index) {
          var next = normalizeBattleState(battle);
          if (next.status !== 'won' || !next.trails.length) return;
          var frame = battleReplayFrame(next, index);
          if (!frame) return;
          var comparison = battleReplayComparison(next, frame.index);
          replaceBattle(Object.assign({}, next, { replayIndex: frame.index }));
          announceArc(ctx, frame.announcement + (comparison ? ' ' + comparison.summary : ''));
        }

        function toggleBattle3D() {
          if (typeof setToolData !== 'function') return;
          setToolData(function (prev) {
            var cur = migrateArcState((prev && prev._arccity) || S);
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { battle3d: !cur.battle3d }) });
          });
          announceArc(ctx, S.battle3d ? '3D arena hidden. The tactical view remains active.' : '3D arena requested. The tactical view remains active below it.');
        }
        function toggleCity3D() {
          if (typeof setToolData !== 'function') return;
          setToolData(function (prev) {
            var cur = migrateArcState((prev && prev._arccity) || S);
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { city3d: !cur.city3d }) });
          });
          announceArc(ctx, S.city3d ? t('arccity.city3d_off_sr', '3D city view hidden.') : t('arccity.city3d_on_sr', '3D city view shown below the board. The board and sliders stay the controls.'));
        }
        function toggleExport() {
          if (typeof setToolData !== 'function') return;
          setToolData(function (prev) {
            var cur = (prev && prev._arccity) || S;
            return Object.assign({}, prev, { _arccity: Object.assign({}, cur, { exportEnabled: !cur.exportEnabled }) });
          });
        }
        function copySummary() {
          if (!exportEnabled) { announceArc(ctx, t('arccity.export_disabled', 'Enable export first.')); return; }
          try {
            var txt = teacherSummaryText(teacherSummary(byLevel, badges));
            Promise.resolve((window.StemLab && window.StemLab.writeClipboard || function (value) { return navigator.clipboard.writeText(value); })(txt)).then(function () {
              announceArc(ctx, t('arccity.copied', 'Summary copied to clipboard.'));
            }, function () {
              announceArc(ctx, t('arccity.copy_fail', 'Copy failed — select and copy the summary text manually.'));
            });
          } catch (e) { announceArc(ctx, t('arccity.copy_fail', 'Copy failed — select and copy the summary text manually.')); }
        }

        // ── SVG transforms (orthographic, zero shear) ──
        var W = 640, H = 420;
        var wx0 = level.world.x0, wx1 = level.world.x1, wy0 = level.world.y0, wy1 = level.world.y1;
        function sx(x) { return (x - wx0) / (wx1 - wx0) * W; }
        function sy(y) { return H - (y - wy0) / (wy1 - wy0) * H; }
        function svgWorldFromEvent(svgEl, evt) {
          try {
            var pt = svgEl.createSVGPoint(); pt.x = evt.clientX; pt.y = evt.clientY;
            var loc = pt.matrixTransform(svgEl.getScreenCTM().inverse());
            return { x: wx0 + (loc.x / W) * (wx1 - wx0), y: wy0 + (1 - loc.y / H) * (wy1 - wy0) };
          } catch (e) { return null; }
        }
        function startHandleDrag(evt, computeParams) {
          if (typeof setToolData !== 'function') return;
          if (evt && evt.preventDefault) evt.preventDefault();
          var handleEl = evt.currentTarget;
          var svgEl = handleEl && handleEl.ownerSVGElement;
          if (!svgEl) return;
          // Capture the pointer so a fast or touch drag that leaves the small handle
          // keeps delivering move events (prevents the drag "dropping" on mobile).
          try { if (handleEl.setPointerCapture && evt.pointerId != null) handleEl.setPointerCapture(evt.pointerId); } catch (e) { }
          function move(ev) {
            if (!handleEl || handleEl.isConnected === false) { up(ev); return; }
            var w = svgWorldFromEvent(svgEl, ev); if (w) setParamsMulti(computeParams(w.x, w.y));
          }
          function up(ev) {
            try { if (handleEl.releasePointerCapture && ev && ev.pointerId != null) handleEl.releasePointerCapture(ev.pointerId); } catch (e) { }
            try {
              window.removeEventListener('pointermove', move);
              window.removeEventListener('pointerup', up);
              window.removeEventListener('pointercancel', up);
              window.removeEventListener('blur', up);
            } catch (e) { }
          }
          try {
            window.addEventListener('pointermove', move);
            window.addEventListener('pointerup', up);
            window.addEventListener('pointercancel', up);
            window.addEventListener('blur', up);
          } catch (e) { }
        }

        // Fallbacks match the DEFAULT (light) theme — if the host CSS var is ever
        // missing (tool mounted before/outside the themed container), we're almost
        // certainly in that default context, so INK must be DARK (#0f172a) to stay
        // legible on the white canvas. A light fallback (#e2e8f0) was invisible there.
        var INK = 'var(--allo-stem-text, #0f172a)';
        var GRID = 'var(--allo-stem-border, #94a3b8)';
        var THEME = arcTheme();
        var PAL = arcPalette(THEME);
        var BEAM = PAL.accent, NODE_OFF = PAL.nodeOff, NODE_ON = PAL.nodeOn, GATE = PAL.gate, WALL = PAL.wall;
        // ★PAL drives the SVG scene, which paints its OWN dark sky and is legitimately
        // dark in the dark theme -- do not flip THEME globally. Three sites use the
        // accent as HTML TEXT (the equation values and the co-highlighted numbers).
        //
        // That ink used to be forced to the LIGHT accent on the dark theme, because the
        // shell rendered every tool on a WHITE card in both themes. The root's "OWN
        // GROUND" fix below ended that: the root now paints #0f172a on dark, so the
        // white-card premise no longer holds and the forced light accent became dark
        // cyan on dark navy -- 3.33:1, under the 4.5:1 this size of text needs. Two
        // derivations of "what is behind this text" had drifted apart.
        //
        // Each theme's own accent is correct against the ground that theme actually
        // paints: light #0e7490 on white 5.36:1, dark #22d3ee on #0f172a 9.88:1,
        // contrast #ffff00 on black 19.56:1. So there is one derivation again.
        var BEAM_INK = PAL.accent;

        // ── Calm board (§8.3 "reduced clutter", a UDL knob that was specified and never
        // built — and this pass has been ADDING marks to the board, so it earns its
        // keep). Calm strips DECORATION ONLY: the sky wash, the skyline, every glow
        // halo, and the idle pulse/drift animations. It removes nothing that carries
        // information — the guides, the gap measurements, the beam, and the success
        // celebration all stay, because those are the game telling you something.
        // Motion is a separate axis, already owned by prefers-reduced-motion.
        var calm = !!S.calm;
        var GLOW = calm ? null : 'url(#arc-glow)';
        var GLOW_STRONG = calm ? null : 'url(#arc-glow-strong)';

        // ── Neon-city atmosphere (decorative, aria-hidden, theme-aware). Glow filters
        // only ADD a halo around the beam/node/gates — the cores keep their tested
        // colours, so contrast is never reduced. The sky stays within a hair of the
        // canvas colour on the light theme (and contrast theme keeps a plain canvas)
        // so the WCAG-verified palette contrast holds. ──
        var SKY = calm ? null : (THEME === 'dark' ? [['0%', '#141c38'], ['55%', '#0a0e1c'], ['100%', '#05070f']]
          : (THEME === 'contrast' ? null
            : [['0%', '#ffffff'], ['72%', '#f6f9fc'], ['100%', '#eef3f9']]));
        // Light canvas: shadow. Dark and contrast canvases: the neon bloom they were
        // designed around. Same two ids either way, so every call site is unchanged.
        var _lightBoard = (THEME === 'light');
        var defs = h('defs', { key: 'defs' },
          _lightBoard
            ? h('filter', { key: 'g', id: 'arc-glow', x: '-30%', y: '-30%', width: '160%', height: '160%' },
              h('feDropShadow', { key: 'ds', dx: 0, dy: 1, stdDeviation: 1.1, floodColor: '#0f172a', floodOpacity: 0.3 }))
            : h('filter', { key: 'g', id: 'arc-glow', x: '-30%', y: '-30%', width: '160%', height: '160%' },
              h('feGaussianBlur', { key: 'b', stdDeviation: 2.4, result: 'gb' }),
              h('feMerge', { key: 'm' }, h('feMergeNode', { key: 'n1', in: 'gb' }), h('feMergeNode', { key: 'n2', in: 'SourceGraphic' }))),
          _lightBoard
            ? h('filter', { key: 'gs', id: 'arc-glow-strong', x: '-70%', y: '-70%', width: '240%', height: '240%' },
              h('feDropShadow', { key: 'ds', dx: 0, dy: 2, stdDeviation: 2.1, floodColor: '#0f172a', floodOpacity: 0.32 }))
            : h('filter', { key: 'gs', id: 'arc-glow-strong', x: '-70%', y: '-70%', width: '240%', height: '240%' },
              h('feGaussianBlur', { key: 'b', stdDeviation: 4.5, result: 'gb' }),
              h('feMerge', { key: 'm' }, h('feMergeNode', { key: 'n1', in: 'gb' }), h('feMergeNode', { key: 'n2', in: 'SourceGraphic' }))),
          (THEME === 'dark' && !calm) ? h('radialGradient', { key: 'vg', id: 'arc-vignette', cx: '50%', cy: '50%', r: '75%' },
            h('stop', { key: 'v0', offset: '55%', stopColor: '#000000', stopOpacity: 0 }),
            h('stop', { key: 'v1', offset: '100%', stopColor: '#000000', stopOpacity: 0.42 })) : null,
          SKY ? h('radialGradient', { key: 'sky', id: 'arc-sky', cx: '50%', cy: '40%', r: '78%' },
            SKY.map(function (s, i) { return h('stop', { key: 'st' + i, offset: s[0], stopColor: s[1] }); })) : null,
          (THEME === 'dark' && !calm) ? h('linearGradient', { key: 'hz', id: 'arc-horizon', x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { key: 'h0', offset: '0%', stopColor: BEAM, stopOpacity: 0 }),
            h('stop', { key: 'h1', offset: '100%', stopColor: BEAM, stopOpacity: 0.2 })) : null);
        var backdropEls = [];
        if (SKY) backdropEls.push(h('rect', { key: 'backdrop', x: 0, y: 0, width: W, height: H, fill: 'url(#arc-sky)', 'aria-hidden': 'true' }));
        // Vignette: DARK theme only, and it darkens only the corners — on this theme the
        // ink and tick labels are light, so a darker edge raises their contrast, never lowers it.
        if (THEME === 'dark' && !calm) backdropEls.push(h('rect', { key: 'vignette', x: 0, y: 0, width: W, height: H, fill: 'url(#arc-vignette)', 'aria-hidden': 'true' }));
        if (THEME === 'dark' && !calm) backdropEls.push(h('rect', { key: 'horizon', x: 0, y: H * 0.6, width: W, height: H * 0.4, fill: 'url(#arc-horizon)', 'aria-hidden': 'true' }));
        // Faint distant city skyline along the bottom (dark theme only — decorative,
        // aria-hidden, low-opacity so it never competes with the grid/gameplay above).
        if (THEME === 'dark' && !calm) {
          var bld = [[0, 46, 26], [42, 30, 40], [78, 60, 20], [104, 40, 34], [150, 34, 52], [198, 54, 24], [228, 30, 44], [264, 64, 18], [296, 38, 36], [344, 30, 50], [390, 56, 22], [422, 34, 40], [462, 48, 30], [506, 30, 46], [542, 62, 20], [578, 36, 38], [612, 28, 48]];
          // A deterministic star field above the skyline (twinkle is opt-in motion).
          var starEls = [];
          for (var si = 0; si < 34; si++) {
            starEls.push(h('circle', { key: 'star' + si, cx: (si * 97 + 13) % W, cy: (si * 53) % Math.round(H * 0.45) + 8, r: si % 3 === 0 ? 1.3 : 0.8, fill: '#e2e8f0', opacity: 0.5, className: 'arccity-star', style: { animationDelay: ((si % 7) * 0.45) + 's' } }));
          }
          backdropEls.push(h('g', { key: 'stars', 'aria-hidden': 'true' }, starEls));
          bld.forEach(function (b, i) {
            backdropEls.push(h('rect', { key: 'bld' + i, x: b[0], y: H - b[2], width: b[1] - 2, height: b[2], fill: '#0d1530', opacity: 0.55, 'aria-hidden': 'true' }));
            // Lit windows: a fixed pattern per building, in the board's own accent colours.
            var winEls = [];
            for (var wr = 0; wr < Math.floor(b[2] / 9); wr++) {
              for (var wc = 0; wc < Math.floor((b[1] - 2) / 8); wc++) {
                if ((i * 7 + wr * 3 + wc * 5) % 4 !== 0) continue;
                winEls.push(h('rect', { key: 'w' + wr + '-' + wc, x: b[0] + 3 + wc * 8, y: H - b[2] + 4 + wr * 9, width: 3, height: 4, fill: (wc + wr) % 3 === 0 ? GATE : BEAM, opacity: 0.32 }));
              }
            }
            if (winEls.length) backdropEls.push(h('g', { key: 'bw' + i, 'aria-hidden': 'true' }, winEls));
            // Aviation beacon on the taller towers, blinking out of phase.
            if (b[2] >= 44) backdropEls.push(h('circle', { key: 'bcn' + i, cx: b[0] + (b[1] - 2) / 2, cy: H - b[2] - 2, r: 1.6, fill: '#ff5b5b', opacity: 0.75, className: 'arccity-beacon', style: { animationDelay: ((i % 5) * 0.6) + 's' }, 'aria-hidden': 'true' }));
          });
        }

        if (THEME === 'light' && !calm) {
          var bldL = [[0, 46, 26], [42, 30, 40], [78, 60, 20], [104, 40, 34], [150, 34, 52], [198, 54, 24], [228, 30, 44], [264, 64, 18], [296, 38, 36], [344, 30, 50], [390, 56, 22], [422, 34, 40], [462, 48, 30], [506, 30, 46], [542, 62, 20], [578, 36, 38], [612, 28, 48]];
          backdropEls.push(h('g', { key: 'skyline-light', 'aria-hidden': 'true' }, bldL.map(function (b, i) { return h('rect', { key: 'bl' + i, x: b[0], y: H - b[2], width: b[1] - 2, height: b[2], fill: '#334155', opacity: 0.07 }); })));
        }

        var gridEls = [];
        for (var gx = 0; gx <= 10; gx++) gridEls.push(h('line', { key: 'gx' + gx, x1: sx(gx), y1: sy(wy0), x2: sx(gx), y2: sy(wy1), stroke: GRID, strokeWidth: gx === 0 ? 1.5 : 0.5, opacity: gx === 0 ? 0.9 : 0.4 }));
        for (var gy = 0; gy <= 8; gy++) gridEls.push(h('line', { key: 'gy' + gy, x1: sx(wx0), y1: sy(gy), x2: sx(wx1), y2: sy(gy), stroke: GRID, strokeWidth: gy === 0 ? 1.5 : 0.5, opacity: gy === 0 ? 0.9 : 0.4 }));

        // ── Axis tick numbers + titles ──
        // A graphing tool must let the student READ coordinates off the grid:
        // without these, tuning m to reach node (8,4) meant counting unlabeled
        // gridlines. Integer ticks along the bottom (x) and left (y) edges (inset
        // so the overflow-hidden viewBox never clips them), a single origin "0",
        // and x/y axis titles. Bounds come from the world (not hardcoded) so they
        // track any window. paintOrder halo keeps them legible over grid/sky on
        // both themes; INK is the WCAG-tested, theme-aware ink colour.
        var axisEls = [];
        var _gxMax = Math.round(wx1), _gyMax = Math.round(wy1);
        var _tickHalo = THEME === 'dark' ? 'rgba(2,8,6,0.55)' : 'rgba(255,255,255,0.7)';
        var _tickStyle = { paintOrder: 'stroke', stroke: _tickHalo, strokeWidth: 2.5 };
        axisEls.push(h('text', { key: 'ax0', x: 6, y: H - 5, textAnchor: 'start', fill: INK, fontSize: 10, fontWeight: 600, style: _tickStyle, 'aria-hidden': 'true' }, '0'));
        for (var _tx = 1; _tx < _gxMax; _tx++) axisEls.push(h('text', { key: 'axx' + _tx, x: sx(_tx), y: H - 5, textAnchor: 'middle', fill: INK, fontSize: 10, fontWeight: 600, style: _tickStyle, 'aria-hidden': 'true' }, String(_tx)));
        for (var _ty = 1; _ty < _gyMax; _ty++) axisEls.push(h('text', { key: 'axy' + _ty, x: 6, y: sy(_ty) + 3, textAnchor: 'start', fill: INK, fontSize: 10, fontWeight: 600, style: _tickStyle, 'aria-hidden': 'true' }, String(_ty)));
        axisEls.push(h('text', { key: 'axtX', x: W - 6, y: H - 6, textAnchor: 'end', fill: INK, fontSize: 12, fontWeight: 700, fontStyle: 'italic', style: _tickStyle, 'aria-hidden': 'true' }, 'x'));
        axisEls.push(h('text', { key: 'axtY', x: 6, y: 14, textAnchor: 'start', fill: INK, fontSize: 12, fontWeight: 700, fontStyle: 'italic', style: _tickStyle, 'aria-hidden': 'true' }, 'y'));

        // Gates IGNITE green the moment the beam threads them all (a solved board
        // turns success-green) — ties the visceral payoff straight to the math.
        var litNow = ls.solved || res.result === 'hit';
        var gateFill = litNow ? NODE_ON : GATE;
        var gateCls = litNow ? 'arccity-gate-lit' : '';
        var gateKey = litNow ? 'on' : 'off';
        var obstacleEls = [];
        (level.walls || []).forEach(function (w, i) {
          obstacleEls.push(h('rect', { key: 'wall' + i, x: sx(w.x) - 4, y: sy(w.height), width: 8, height: sy(0) - sy(w.height), fill: WALL, rx: 2, filter: GLOW }));
          // Hazard chevrons down the barrier — decorative (the height is announced),
          // drawn INSIDE the tested wall colour so the bar's own contrast is untouched.
          if (!calm) {
            var wTop = sy(w.height), wBot = sy(0), chev = [];
            for (var cy = wTop + 5; cy < wBot - 2; cy += 9) chev.push(h('line', { key: 'wc' + i + '-' + Math.round(cy), x1: sx(w.x) - 4, y1: cy, x2: sx(w.x) + 4, y2: cy - 5, stroke: PAL.warn, strokeWidth: 2.5, opacity: 0.5 }));
            if (chev.length) obstacleEls.push(h('g', { key: 'wchev' + i, 'aria-hidden': 'true' }, chev));
          }
          // A bright cap on the wall's top edge: the height you must clear is the one
          // number that matters here, so the parapet is drawn as its own line rather
          // than left as the top pixel of a bar. Decorative (the height is announced).
          obstacleEls.push(h('line', { key: 'wallcap' + i, x1: sx(w.x) - 10, y1: sy(w.height), x2: sx(w.x) + 10, y2: sy(w.height), stroke: WALL, strokeWidth: 3, strokeLinecap: 'round', 'aria-hidden': 'true' }));
        });
        (level.gates || []).forEach(function (g, i) {
          obstacleEls.push(h('rect', { key: 'gateLo' + i + gateKey, x: sx(g.x) - 4, y: sy(g.lo), width: 8, height: sy(0) - sy(g.lo), fill: gateFill, opacity: 0.85, rx: 2, filter: GLOW, className: gateCls }));
          obstacleEls.push(h('rect', { key: 'gateHi' + i + gateKey, x: sx(g.x) - 4, y: sy(wy1), width: 8, height: sy(g.hi) - sy(wy1), fill: gateFill, opacity: 0.85, rx: 2, filter: GLOW, className: gateCls }));
          // The APERTURE — the thing you actually have to hit. Two solid bars leave the
          // opening as negative space, which reads as "nothing there"; a faint band plus
          // two lips makes the slot itself a visible object. Decorative (aria-hidden):
          // the exact lo/hi numbers are already in the coordinate list and the SR board
          // readout, and the band is low-opacity so it never touches gate contrast.
          obstacleEls.push(h('rect', { key: 'gateSlot' + i + gateKey, x: sx(g.x) - 6, y: sy(g.hi), width: 12, height: Math.max(0, sy(g.lo) - sy(g.hi)), fill: gateFill, opacity: 0.16, rx: 2, 'aria-hidden': 'true' }));
          [g.lo, g.hi].forEach(function (edge, ei) {
            obstacleEls.push(h('line', { key: 'gateLip' + i + ei + gateKey, x1: sx(g.x) - 11, y1: sy(edge), x2: sx(g.x) + 11, y2: sy(edge), stroke: gateFill, strokeWidth: 2, strokeLinecap: 'round', opacity: 0.75, 'aria-hidden': 'true' }));
          });
          if (g.slope) { // tangent tick showing the required entry slope (the "tilt")
            var smy = (g.lo + g.hi) / 2, sdx = 0.9;
            obstacleEls.push(h('line', { key: 'gslope' + i, x1: sx(g.x - sdx), y1: sy(smy - g.slope.value * sdx), x2: sx(g.x + sdx), y2: sy(smy + g.slope.value * sdx), stroke: PAL.warn, strokeWidth: 2.5, strokeDasharray: '5 3', strokeLinecap: 'round' }));
          }
        });

        // Transformations (match) levels have no node-to-light — the payoff is the
        // player curve overlaying the ghost (and turning green on a match). Suppress
        // the node circle + halo, but keep the celebration burst on a match-hit.
        var isMatch = level.goal === 'match';
        var nodeR = (W / (wx1 - wx0)) * level.node.r;
        var lit = ls.solved || res.result === 'hit';
        var ncx = sx(level.node.x), ncy = sy(level.node.y);
        // The node "powers on" with a squash-overshoot punch the instant it lights
        // (key flips on lit ⇒ remount ⇒ the one-shot pop plays exactly once).
        var nodeEl = isMatch ? null : h('circle', {
          key: 'node-' + (lit ? 'on' : 'off'), cx: ncx, cy: ncy, r: nodeR,
          fill: lit ? NODE_ON : NODE_OFF, opacity: lit ? 1 : 0.85,
          filter: lit ? GLOW_STRONG : GLOW,
          className: lit ? 'arccity-node-lit' : 'arccity-node-unlit', stroke: lit ? NODE_ON : NODE_OFF, strokeWidth: 2
        });
        // Soft halo behind a lit node; full celebration the moment a shot lands.
        var nodeGlowEls = (!isMatch && lit) ? [h('circle', { key: 'nodehalo', cx: ncx, cy: ncy, r: nodeR * 1.9, fill: NODE_ON, opacity: 0.24, filter: GLOW_STRONG, className: 'arccity-halo', 'aria-hidden': 'true' })] : [];
        // While the node is dark it is just a dot among other dots; a static reticle
        // (ring + four ticks, no animation of its own so it never competes with the
        // node's pulse) says "this is the thing you are aiming at". Decorative only.
        if (!isMatch && !lit) {
          nodeGlowEls.push(h('circle', { key: 'nodereticle', cx: ncx, cy: ncy, r: nodeR * 1.85, fill: 'none', stroke: NODE_OFF, strokeWidth: 1.5, strokeDasharray: '3 5', opacity: 0.5, 'aria-hidden': 'true' }));
          nodeGlowEls.push(h('g', { key: 'nodeticks', 'aria-hidden': 'true' }, [0, 90, 180, 270].map(function (deg, ti) {
            var rad = deg * Math.PI / 180, r0 = nodeR * 2.1, r1 = nodeR * 2.7;
            return h('line', { key: 'ntk' + ti, x1: ncx + Math.cos(rad) * r0, y1: ncy + Math.sin(rad) * r0, x2: ncx + Math.cos(rad) * r1, y2: ncy + Math.sin(rad) * r1, stroke: NODE_OFF, strokeWidth: 2, strokeLinecap: 'round', opacity: 0.55 });
          })));
        }
        var nodeCoreEls = (!isMatch && !calm) ? [h('circle', { key: 'nodecore', cx: ncx - nodeR * 0.3, cy: ncy - nodeR * 0.3, r: Math.max(1.5, nodeR * 0.28), fill: '#ffffff', opacity: lit ? 0.55 : 0.3, 'aria-hidden': 'true' })] : [];
        var sk = ls.shots || 0; // celebration els key off the shot count → replay on every hit
        var nodeBurstEls = (S.fired && res.result === 'hit') ? [
          h('rect', { key: 'flash-' + sk, x: 0, y: 0, width: W, height: H, fill: NODE_ON, className: 'arccity-flash', 'aria-hidden': 'true' }),
          h('circle', { key: 'shock-' + sk, cx: ncx, cy: ncy, r: nodeR, fill: 'none', stroke: NODE_ON, strokeWidth: 4, className: 'arccity-shock', 'aria-hidden': 'true' }),
          h('circle', { key: 'burst-' + sk, cx: ncx, cy: ncy, r: nodeR, fill: 'none', stroke: NODE_ON, strokeWidth: 3, className: 'arccity-burst', 'aria-hidden': 'true' }),
          // sparks: 8 short rays bursting outward
          h('g', { key: 'sparks-' + sk, className: 'arccity-sparks', 'aria-hidden': 'true' },
            [0, 45, 90, 135, 180, 225, 270, 315].map(function (deg, i) {
              var rad = deg * Math.PI / 180, r0 = nodeR * 1.1, r1 = nodeR * 1.9;
              return h('line', { key: 'spk' + i, x1: ncx + Math.cos(rad) * r0, y1: ncy + Math.sin(rad) * r0, x2: ncx + Math.cos(rad) * r1, y2: ncy + Math.sin(rad) * r1, stroke: NODE_ON, strokeWidth: 2.5, strokeLinecap: 'round' });
            })),
          // embers drifting up from the node
          h('g', { key: 'embers-' + sk, 'aria-hidden': 'true' },
            [-2, -1, 0, 1, 2].map(function (d, i) {
              return h('circle', { key: 'ember' + i, cx: ncx + d * nodeR * 0.55, cy: ncy - nodeR * 0.3, r: Math.max(2, nodeR * 0.18), fill: NODE_ON, className: 'arccity-ember', style: { animationDelay: (i * 0.05) + 's' } });
            })),
          // big celebration word, escalating with how clean the solve was (action-praise, not ability)
          // On a match level the burst anchors at the board-centre node stub (5,4) —
          // an intentional centred celebration — and the word reflects the goal.
          h('text', { key: 'pop-' + sk, x: W / 2, y: 54, textAnchor: 'middle', fill: NODE_ON, fontSize: 34, fontWeight: 900, className: 'arccity-pop', 'aria-hidden': 'true', style: { letterSpacing: '1px', paintOrder: 'stroke', stroke: 'rgba(2,8,6,0.35)', strokeWidth: 3 } }, isMatch ? 'MATCHED!' : successWord(sk))
        ] : [];

        var samples = sampleCurve(level, P);
        function ptsStr(filterFn) {
          var s = '';
          for (var i = 0; i < samples.length; i++) {
            if (filterFn && !filterFn(samples[i])) continue;
            var py = samples[i].y;
            if (py < wy0 - 2 || py > wy1 + 2) continue;
            s += sx(samples[i].x) + ',' + sy(py) + ' ';
          }
          return s.trim();
        }
        // Ghost target curve (Transformations world): the faint curve to overlay.
        // Shown ONLY when the preview is — same anti-fishing gate as the player's own
        // curve (hidden on guided/independent until Fire). Distinct dash + glow so it
        // never reads as the player's line.
        var ghostCurveEls = [];
        if (isMatch && level.ghost && showPreview) {
          // Sample the SAME (normalized, copied) ghost the adjudication judges against,
          // so the drawn target can never diverge from the one classifyMatch compares.
          var gp = normalizeForMatch(level.family, Object.assign({}, level.ghost.params));
          var gsamp = sampleCurve(level, gp), gs = '';
          for (var gi = 0; gi < gsamp.length; gi++) { var gy = gsamp[gi].y; if (gy < wy0 - 2 || gy > wy1 + 2) continue; gs += sx(gsamp[gi].x) + ',' + sy(gy) + ' '; }
          // opacity 0.85 (clears WCAG 3:1 for graphical objects on the light canvas)
          // + a long dash distinct from the player preview's '4 5', so it never reads
          // as the player's own line.
          ghostCurveEls.push(h('polyline', { key: 'ghost-curve', points: gs.trim(), fill: 'none', stroke: GATE, strokeWidth: 3, strokeDasharray: '10 6', opacity: 0.85, filter: GLOW, 'aria-hidden': 'true' }));
        }
        var previewEls = [];
        if (showPreview) {
          previewEls.push(h('polyline', { key: 'preview', points: ptsStr(null), fill: 'none', stroke: INK, strokeWidth: 2, strokeDasharray: '4 5', opacity: 0.55 }));
        } else {
          // Hidden-preview tier: the curve (and, on match levels, the ghost) is
          // concealed until Fire (anti-fishing).
          previewEls.push(h('text', { key: 'pvhide', x: W / 2, y: 28, textAnchor: 'middle', fill: INK, opacity: 0.6, fontSize: 14 }, isMatch ? t('arccity.preview_hidden_match', 'Preview hidden — predict the curve, then Fire ⚡') : t('arccity.preview_hidden', 'Preview hidden — predict, then Fire ⚡')));
        }

        // ── Previous-attempt trail. The ghost is ALWAYS "the shot before the one you
        // are looking at": while you tweak it is your last fired shot, and once you
        // fire again it steps back one, so the current beam is never drawn twice.
        // Re-sampled from the two stored param objects — nothing large is persisted. ──
        var trailEls = [];
        // Suppressed on match levels: there the reference curve is the GHOST, and a
        // third curve on the same overlay would make "am I on the target?" harder,
        // not easier.
        var trail3d = null;
        var ghostShotParams = (S.fired ? ls.prevShot : ls.lastShot);
        if (ghostShotParams && !isMatch && (S.fired || showPreview)) {
          var samePos = true;
          for (var tpi = 0; tpi < level.paramOrder.length; tpi++) {
            var tpn = level.paramOrder[tpi];
            if (Math.abs((ghostShotParams[tpn] || 0) - (P[tpn] || 0)) > 1e-9) { samePos = false; break; }
          }
          if (!samePos) {
            var tsamp = sampleCurve(level, ghostShotParams), ts = '';
            for (var tgi = 0; tgi < tsamp.length; tgi++) { var tgy = tsamp[tgi].y; if (!isFinite(tgy) || tgy < wy0 - 2 || tgy > wy1 + 2) continue; ts += sx(tsamp[tgi].x) + ',' + sy(tgy) + ' '; }
            trail3d = tsamp;
            // 0.34 put this at 2.14:1 on the light board — effectively invisible to a
            // low-vision player, and it carries something available nowhere else: the
            // shot before this one, to compare against. The result narration describes
            // only the CURRENT shot. 0.5 clears 3:1 on every theme (light 3.32, dark
            // 4.36, contrast 5.01) and matches the level the other secondary guides
            // already use. What keeps it subordinate to the live beam is the sparse
            // '1 7' dash and the thinner stroke, not the faintness.
            if (ts) trailEls.push(h('polyline', { key: 'prevtrail', points: ts.trim(), fill: 'none', stroke: INK, strokeWidth: 2, strokeDasharray: '1 7', strokeLinecap: 'round', opacity: 0.5, 'aria-hidden': 'true' }));
          }
        }

        // One measurement of the shot, read by the board's overlay, the board's
        // analysis layer and the city view alike.
        var shotAnalysis = S.fired ? arcShotAnalysis(level, res, samples, isMatch, t) : [];

        var overlay = [];
        if (S.fired) {
          var killX = res.killedAt ? res.killedAt.x : wx1;
          // The path the beam was DENIED (§7.3): everything past the block, faint and
          // drifting, so a stop reads as "here is where you were headed", not a
          // truncated line. Drawn under the beam; decorative (the reason is in text).
          if (res.killedAt) {
            var remStr = ptsStr(function (pt) { return pt.x >= killX - 0.0001; });
            if (remStr) overlay.push(h('polyline', { key: 'beam-remainder', points: remStr, fill: 'none', stroke: BEAM, strokeWidth: 2, strokeDasharray: '5 7', strokeLinecap: 'round', opacity: 0.38, className: 'arccity-ghost-remainder', 'aria-hidden': 'true' }));
          }
          var beamPts = ptsStr(function (pt) { return pt.x <= killX + 0.0001; });
          overlay.push(h('polyline', { key: 'beam-' + (ls.shots || 0), ref: beamRef, points: beamPts, fill: 'none', stroke: res.result === 'hit' ? NODE_ON : BEAM, strokeWidth: 3.5, strokeLinecap: 'round', filter: GLOW, pathLength: 100, strokeDasharray: 100, className: 'arccity-beam-draw' }));
          if (THEME === 'dark' && !calm) overlay.push(h('polyline', { key: 'beamcore-' + (ls.shots || 0), points: beamPts, fill: 'none', stroke: '#ffffff', strokeWidth: 1.3, strokeLinecap: 'round', opacity: 0.7, pathLength: 100, strokeDasharray: 100, className: 'arccity-beam-draw', 'aria-hidden': 'true' }));
          // Bright head riding the beam (positioned each frame by beamRef; the static
          // fallback here is the far end of the drawn path).
          var headPt = null;
          for (var hi2 = 0; hi2 < samples.length; hi2++) {
            var hy = samples[hi2].y;
            if (samples[hi2].x > killX + 0.0001) break;
            if (!isFinite(hy) || hy < wy0 - 2 || hy > wy1 + 2) continue;
            headPt = samples[hi2];
          }
          if (headPt) overlay.push(h('circle', { key: 'beamhead-' + (ls.shots || 0), cx: sx(headPt.x), cy: sy(headPt.y), r: 5, fill: res.result === 'hit' ? NODE_ON : BEAM, filter: GLOW_STRONG, className: 'arccity-beam-head', 'aria-hidden': 'true' }));
          if (res.killedAt) {
            var kx = sx(res.killedAt.x), ky = sy(res.killedAt.y), mk = 7;
            overlay.push(h('line', { key: 'kx1', x1: kx - mk, y1: ky - mk, x2: kx + mk, y2: ky + mk, stroke: PAL.danger, strokeWidth: 3, strokeLinecap: 'round' }));
            overlay.push(h('line', { key: 'kx2', x1: kx - mk, y1: ky + mk, x2: kx + mk, y2: ky - mk, stroke: PAL.danger, strokeWidth: 3, strokeLinecap: 'round' }));
          }
          // Near-miss (§7.3): the beam got all the way down the street but slid past
          // the node. Draw the actual shortest gap and label it, so "missed by 0.4"
          // is a distance you can SEE and shrink — the same number describeResult
          // announces, measured off the same sample array.
          shotAnalysis.forEach(function (a) {
            if (a.kind !== 'missgap') return;
            var nx = sx(a.from.x), ny = sy(a.from.y), tx2 = sx(a.to.x), ty2 = sy(a.to.y);
            overlay.push(h('line', { key: 'missgap', x1: nx, y1: ny, x2: tx2, y2: ty2, stroke: PAL.warn, strokeWidth: 2, strokeDasharray: '4 3', strokeLinecap: 'round', 'aria-hidden': 'true' }));
            overlay.push(h('circle', { key: 'missdot', cx: nx, cy: ny, r: 3.5, fill: PAL.warn, 'aria-hidden': 'true' }));
            overlay.push(h('text', {
              key: 'misslabel', x: (nx + tx2) / 2 + 8, y: (ny + ty2) / 2 - 6,
              fill: PAL.warn, fontSize: 11, fontWeight: 800, 'aria-hidden': 'true',
              style: { paintOrder: 'stroke', stroke: _tickHalo, strokeWidth: 3 }
            }, a.label));
          });
        }

        // ── Drag handles (Practice tier only: the concrete scaffold. Never on
        // hidden-preview tiers, so they can't undercut the integrity gate). The
        // handle shares the equation's accent color = the always-on co-highlight. ──
        var HANDLE = BEAM;
        var handleEls = [];
        if (tier === 'practice') {
          if (level.family === 'parabola' || level.family === 'absval') {
            handleEls.push(h('circle', {
              key: 'vh', cx: sx(P.h), cy: sy(P.k), r: 9, fill: HANDLE, opacity: 0.95, stroke: '#06262b', strokeWidth: 2,
              style: { cursor: 'grab' }, 'aria-hidden': 'true',
              onPointerDown: function (e) { startHandleDrag(e, function (wx, wy) { return parabolaVertexParams(wx, wy, level); }); }
            }));
            handleEls.push(h('text', { key: 'vhl', x: sx(P.h) + 12, y: sy(P.k) - 8, fill: HANDLE, fontSize: 11, 'aria-hidden': 'true' }, __alloT('stem.arccity.vertex_h_k', 'vertex (h, k)')));
          } else if (level.family === 'line' && level.params.b && level.params.b.locked) {
            var xH = level.node.x, yH = fnY('line', P, xH);
            handleEls.push(h('circle', {
              key: 'lh', cx: sx(xH), cy: sy(yH), r: 9, fill: HANDLE, opacity: 0.95, stroke: '#06262b', strokeWidth: 2,
              style: { cursor: 'grab' }, 'aria-hidden': 'true',
              onPointerDown: function (e) { startHandleDrag(e, function (wx, wy) { return linePivotParams(xH, wy, 0, 0, level); }); }
            }));
          } else if (level.family === 'line') {
            var xA = 2, xB = 8, yA = fnY('line', P, xA), yB = fnY('line', P, xB);
            handleEls.push(h('circle', {
              key: 'lhA', cx: sx(xA), cy: sy(yA), r: 9, fill: HANDLE, opacity: 0.95, stroke: '#06262b', strokeWidth: 2,
              style: { cursor: 'grab' }, 'aria-hidden': 'true',
              onPointerDown: (function (bx, by) { return function (e) { startHandleDrag(e, function (wx, wy) { return linePivotParams(xA, wy, bx, by, level); }); }; })(xB, yB)
            }));
            handleEls.push(h('circle', {
              key: 'lhB', cx: sx(xB), cy: sy(yB), r: 9, fill: HANDLE, opacity: 0.95, stroke: '#06262b', strokeWidth: 2,
              style: { cursor: 'grab' }, 'aria-hidden': 'true',
              onPointerDown: (function (ax, ay) { return function (e) { startHandleDrag(e, function (wx, wy) { return linePivotParams(xB, wy, ax, ay, level); }); }; })(xA, yA)
            }));
          } else if (level.family === 'sine') {
            // Crest-grabber (§3.1): a handle on the first visible peak. Drag it up/down
            // to set amplitude, left/right to set phase so a crest lands where you drop it.
            var TAU = 2 * Math.PI;
            var xc = (Math.PI / 2 - P.c) / P.b; // first crest of a·sin(b·x+c)+k
            // This used to walk the crest into the window one period at a time with two
            // `while` loops. A saved project can hold ANYTHING for b: at b = 1e308 the
            // period is ~6e-308 and the walk never arrives; at b < 0 it walks the wrong
            // way forever; at b = 9999 it takes billions of steps. An infinite loop
            // inside render is the one failure the render try/catch cannot catch — it
            // freezes the whole lab tab, not just this tool. Same arithmetic, closed
            // form, and no handle at all when the wave is degenerate.
            var period = Math.abs(TAU / P.b);
            var crestOk = isFinite(xc) && isFinite(period) && period > 1e-6;
            if (crestOk) {
              if (xc < wx0) xc += Math.ceil((wx0 - xc) / period) * period;
              if (xc > wx1) xc -= Math.ceil((xc - wx1) / period) * period;
              crestOk = isFinite(xc);
            }
            var yc = P.k + P.a;
            if (crestOk) handleEls.push(h('circle', {
              key: 'sh', cx: sx(xc), cy: sy(yc), r: 9, fill: HANDLE, opacity: 0.95, stroke: '#06262b', strokeWidth: 2,
              style: { cursor: 'grab' }, 'aria-hidden': 'true',
              onPointerDown: function (e) { startHandleDrag(e, function (wx, wy) { return sineCrestParams(wx, wy, level, P.b, P.k); }); }
            }));
            if (crestOk) handleEls.push(h('text', { key: 'shl', x: sx(xc) + 12, y: sy(yc) - 8, fill: HANDLE, fontSize: 11,'aria-hidden': 'true' }, __alloT('stem.arccity.crest_drag_onto_a_window', 'crest — drag onto a window')));
          }
        }

        // Ghost target dots (§3.1): on the scaffold tier, mark each window's centre so
        // the crest-grabber has a visible target to drop a peak/trough onto.
        var ghostEls = [];
        if (tier === 'practice' && level.family === 'sine') {
          (level.gates || []).forEach(function (g, i) {
            ghostEls.push(h('circle', { key: 'ghost-' + i, cx: sx(g.x), cy: sy((g.lo + g.hi) / 2), r: 4, fill: 'none', stroke: HANDLE, strokeWidth: 1.5, strokeDasharray: '2 2', opacity: 0.6, 'aria-hidden': 'true' }));
          });
        }

        // ── Coordinate-reading helpers: the y-intercept (0, b) marker for line
        // levels + a live readout of where the beam crosses the target's x
        // column vs the node's own y. The readout only shows when the curve is
        // visible (respects the hidden-preview anti-fishing gate). All aria-hidden.
        var mathEls = [];
        var _mhalo = THEME === 'dark' ? 'rgba(2,8,6,0.55)' : 'rgba(255,255,255,0.7)';
        // The intercept dot is a point ON the curve, so it now respects the same
        // hidden-preview gate as the curve itself — previously it drew (0, b) on the
        // independent tier, handing back one sampled point of a curve the tier is
        // meant to keep hidden until Fire (§2.4). On the practice tier, where it is a
        // genuine scaffold, nothing changes.
        if (showPreview && level.family === 'line' && P.b >= wy0 - 0.5 && P.b <= wy1 + 0.5) {
          var _byPx = sy(P.b);
          mathEls.push(h('circle', { key: 'bdot', cx: sx(0), cy: _byPx, r: 4.5, fill: BEAM, stroke: '#06262b', strokeWidth: 1.5, 'aria-hidden': 'true' }));
          mathEls.push(h('text', { key: 'blabel', x: sx(0) + 8, y: _byPx - 6, fill: BEAM, fontSize: 11, fontWeight: 800, style: { paintOrder: 'stroke', stroke: _mhalo, strokeWidth: 2.6 }, 'aria-hidden': 'true' }, 'b = ' + fmtVal(P.b, level.params.b.step)));
        }
        if (showPreview && !isMatch && level.node) {
          var _nx = level.node.x, _ny = fnY(level.family, P, _nx);
          if (isFinite(_ny) && _ny >= wy0 - 1 && _ny <= wy1 + 1) {
            mathEls.push(h('line', { key: 'bhdrop', x1: sx(_nx), y1: sy(_ny), x2: sx(_nx), y2: sy(level.node.y), stroke: INK, strokeWidth: 1, strokeDasharray: '2 3', opacity: 0.5, 'aria-hidden': 'true' }));
            mathEls.push(h('circle', { key: 'bhdot', cx: sx(_nx), cy: sy(_ny), r: 3.5, fill: 'none', stroke: BEAM, strokeWidth: 2, 'aria-hidden': 'true' }));
            mathEls.push(h('text', { key: 'bhlabel', x: sx(_nx) - 7, y: sy(_ny) - 5, textAnchor: 'end', fill: INK, fontSize: 10, fontWeight: 700, style: { paintOrder: 'stroke', stroke: _mhalo, strokeWidth: 2.6 }, 'aria-hidden': 'true' }, 'y=' + (Math.round(_ny * 10) / 10)));
          }
        }

        // ── STRUCTURE LAYER: draw the mathematical object the level is actually about.
        //
        // Every level teaches one feature of its family — the parabola's axis of
        // symmetry, the sine's midline, the exponential's floor, the cubic's two
        // turning points — and until now none of them existed on the board. The
        // student read the word "midline" in a slider label and saw nothing. Each guide
        // is drawn from the SAME params the beam is sampled from, so it can never
        // disagree with the curve.
        //
        // All of it is gated on showPreview: these are curve-derived, so on the
        // hidden-preview tiers they would leak exactly what §2.4 hides. All aria-hidden
        // — describeEquation already narrates every one of these in words.
        // Family guides sit UNDER the obstacles and the beam (structureEls, drawn early);
        // post-shot analysis sits OVER them (analysisEls, drawn after the beam) — a
        // measurement of the shot must never be hidden by the shot.
        var structureEls = [], analysisEls = [];
        function guideLine(into, key, opts) {
          into.push(h('line', Object.assign({
            key: key, stroke: INK, strokeWidth: 1.5, strokeDasharray: '7 5', opacity: 0.5, 'aria-hidden': 'true'
          }, opts)));
        }
        function guideLabel(into, key, x, y, text, anchor, color) {
          into.push(h('text', {
            key: key, x: x, y: y, textAnchor: anchor || 'start', fill: color || INK, fontSize: 10, fontWeight: 700,
            style: { paintOrder: 'stroke', stroke: _mhalo, strokeWidth: 2.6 }, 'aria-hidden': 'true'
          }, text));
        }
        function inWorldY(y) { return isFinite(y) && y >= wy0 && y <= wy1; }
        var structureGuides = (showPreview && !(gauntlet && gauntlet.empty)) ? arcStructureGuides(level, P, tier, t) : [];
        structureGuides.forEach(function (g) {
          if (g.kind === 'axis') {
            guideLine(structureEls, 'axis-sym', { x1: sx(g.x), y1: sy(wy0), x2: sx(g.x), y2: sy(wy1) });
            guideLabel(structureEls, 'axis-sym-lbl', sx(g.x) + 5, sy(wy1) + 13, g.label);
          } else if (g.kind === 'vertex') {
            structureEls.push(h('circle', { key: 'vertex-dot', cx: sx(g.x), cy: sy(g.y), r: 4, fill: 'none', stroke: BEAM, strokeWidth: 2, 'aria-hidden': 'true' }));
            guideLabel(structureEls, 'vertex-lbl', sx(g.x) + 8, sy(g.y) - 7, g.label, 'start', BEAM);
          } else if (g.kind === 'midline') {
            guideLine(structureEls, 'midline', { x1: sx(wx0), y1: sy(g.y), x2: sx(wx1), y2: sy(g.y) });
            guideLabel(structureEls, 'midline-lbl', sx(wx1) - 5, sy(g.y) - 6, g.label, 'end');
          } else if (g.kind === 'amp') {
            guideLine(structureEls, 'amp', { x1: sx(wx0) + 32, y1: sy(g.y0), x2: sx(wx0) + 32, y2: sy(g.y1), stroke: BEAM, strokeDasharray: '3 3', opacity: 0.75 });
            guideLabel(structureEls, 'amp-lbl', sx(wx0) + 37, (sy(g.y0) + sy(g.y1)) / 2 + 3, g.label, 'start', BEAM);
          } else if (g.kind === 'asymptote') {
            guideLine(structureEls, 'asymptote', { x1: sx(wx0), y1: sy(g.y), x2: sx(wx1), y2: sy(g.y), stroke: PAL.warn, opacity: 0.8 });
            guideLabel(structureEls, 'asymptote-lbl', sx(wx1) - 5, sy(g.y) - 6, g.label, 'end', PAL.warn);
          } else if (g.kind === 'turn') {
            guideLine(structureEls, g.name, { x1: sx(g.x), y1: sy(g.y), x2: sx(g.x), y2: sy(wy0), strokeDasharray: '3 4', opacity: 0.45 });
            structureEls.push(h('circle', { key: 'turndot-' + g.param, cx: sx(g.x), cy: sy(g.y), r: 4, fill: BEAM, stroke: INK, strokeWidth: 1.5, 'aria-hidden': 'true' }));
            guideLabel(structureEls, 'turnlbl-' + g.param, sx(g.x), sy(g.y) - 9 - (g.index * 12), g.label, 'middle', BEAM);
          }
        });

        // The post-shot measurements, drawn from the single derivation above. The
        // slope tangent is the SAME analytic f'(x) the gate checked, and the match gap
        // is the pair classifyMatch judged, so a picture and a sentence cannot disagree.
        shotAnalysis.forEach(function (a) {
          if (a.kind === 'slope') {
            analysisEls.push(h('line', {
              key: 'actual-slope', x1: sx(a.x - a.dx), y1: sy(a.y - a.actual * a.dx), x2: sx(a.x + a.dx), y2: sy(a.y + a.actual * a.dx),
              stroke: PAL.danger, strokeWidth: 2.5, strokeLinecap: 'round', 'aria-hidden': 'true'
            }));
            guideLabel(analysisEls, 'actual-slope-lbl', sx(a.x) + 12, sy(a.y) + 16, a.labelYours, 'start', PAL.danger);
            guideLabel(analysisEls, 'need-slope-lbl', sx(a.x) + 12, sy(a.y) - 10, a.labelNeeds, 'start', PAL.warn);
          } else if (a.kind === 'matchgap') {
            var mwx = sx(a.x), mpy = sy(a.yPlayer), mgy = sy(a.yGhost);
            analysisEls.push(h('line', { key: 'matchgap', x1: mwx, y1: mpy, x2: mwx, y2: mgy, stroke: PAL.warn, strokeWidth: 2.5, strokeLinecap: 'round', 'aria-hidden': 'true' }));
            analysisEls.push(h('circle', { key: 'matchgap-you', cx: mwx, cy: mpy, r: 4, fill: PAL.warn, 'aria-hidden': 'true' }));
            analysisEls.push(h('circle', { key: 'matchgap-ghost', cx: mwx, cy: mgy, r: 4, fill: 'none', stroke: PAL.warn, strokeWidth: 2, 'aria-hidden': 'true' }));
            guideLabel(analysisEls, 'matchgap-lbl', mwx + 8, (mpy + mgy) / 2 + 3, a.label, 'start', PAL.warn);
          }
        });

        var svg = (gauntlet && gauntlet.empty) ? null : h('svg', {
          key: 'svg', viewBox: '0 0 ' + W + ' ' + H, width: '100%',
          role: 'img', 'aria-label': describeBoard(level),
          style: { display: 'block', maxHeight: '58vh', background: 'transparent', borderRadius: 12, border: '1px solid ' + GRID, overflow: 'hidden', touchAction: 'none' }
        }, [].concat([defs], backdropEls, gridEls, axisEls, structureEls, obstacleEls, ghostEls, ghostCurveEls, trailEls, previewEls, overlay, analysisEls, mathEls, nodeGlowEls, (nodeEl ? [nodeEl] : []), nodeCoreEls, nodeBurstEls, handleEls));

        // ── Optional 3D City view (a visual peer of the SVG board — never on the solve
        // path). It receives plain data the board already computed: the curve goes in
        // ONLY when the board shows it, so the hidden-preview gate is exactly as strict.
        var city3dEl = null;
        if (S.city3d && svg) {
          var curveVisible = showPreview || !!S.fired;
          var ghost3d = (isMatch && level.ghost && showPreview) ? sampleCurve(level, normalizeForMatch(level.family, Object.assign({}, level.ghost.params))) : null;
          var scene3d = {
            levelId: level.id, family: level.family, isMatch: isMatch,
            world: { x0: wx0, x1: wx1, y0: wy0, y1: wy1 },
            gates: level.gates || [], walls: level.walls || [], node: level.node,
            samples: curveVisible ? samples : [], ghost: ghost3d, trail: trail3d,
            fired: !!S.fired, hit: !!(S.fired && res.result === 'hit'), lit: !!lit, shots: sk,
            killX: (S.fired && res.killedAt) ? res.killedAt.x : null,
            killedAt: (S.fired && res.killedAt) ? { x: res.killedAt.x, y: res.killedAt.y } : null,
            showPreview: !!showPreview, calm: calm, theme: THEME, guides: structureGuides, analysis: shotAnalysis
          };
          city3dEl = h(ArcCityPlay3D, {
            key: 'city3d-' + level.id + '-' + THEME, React: React, scene: scene3d,
            sig: [level.id, tier, S.fired ? 1 : 0, res.result, sk, showPreview ? 1 : 0, lit ? 1 : 0, calm ? 1 : 0, JSON.stringify(P)].join('|'),
            loadingText: t('arccity.city3d_loading', 'Loading the 3D city view\u2026'),
            unavailableText: t('arccity.city3d_unavailable', '3D view unavailable here. The board above is the complete game.'),
            captionText: t('arccity.city3d_caption', '3D city view \u2014 a projection of the board above. Aim and fire on the board and sliders.'),
            orbitHintText: t('arccity.city3d_orbit', 'Drag to orbit \u00b7 double-click to reset'),
            camText: {
              group: t('arccity.city3d_cam_group', '3D camera'),
              left: t('arccity.city3d_cam_left', 'Turn the city view left'),
              right: t('arccity.city3d_cam_right', 'Turn the city view right'),
              up: t('arccity.city3d_cam_up', 'Raise the city view'),
              down: t('arccity.city3d_cam_down', 'Lower the city view'),
              reset: t('arccity.city3d_cam_reset', 'Reset the city view angle')
            }
          });
        }

        // ── Level progression bar ──
        // Literal t() keys (never a computed key, so the translation-key checker can
        // still see every string this tool can render).
        function familyTagOf(fam, goal) {
          if (goal === 'match') return t('arccity.family_transform', 'transform');
          if (fam === 'line') return t('arccity.family_line', 'line');
          if (fam === 'parabola') return t('arccity.family_parabola', 'parabola');
          if (fam === 'absval') return t('arccity.family_absval', 'absolute value');
          if (fam === 'sine') return t('arccity.family_sine', 'sine wave');
          if (fam === 'exp') return t('arccity.family_exp', 'exponential');
          if (fam === 'log') return t('arccity.family_log', 'logarithm');
          if (fam === 'poly') return t('arccity.family_poly', 'cubic');
          if (fam === 'gauntlet') return t('arccity.family_gauntlet', 'every family');
          return '';
        }
        var levelBtns = LEVELS.map(function (lv, i) {
          var unlocked = isLevelUnlocked(byLevel, i);
          // The Gauntlet keys its stage progress under 'G-Lx', so its tile reads
          // "solved" from completion of all stages, and "current" from the selected
          // raw level id (the resolved `level` is the stage clone, not L9).
          var solved = lv.family === 'gauntlet' ? gauntletComplete(byLevel, gauntletOrder(byLevel, lv.stages)) : !!(byLevel[lv.id] && byLevel[lv.id].solved);
          var current = lv.id === (S.levelId || 'L1');
          var face = (solved ? '✅ ' : (unlocked ? '' : '🔒 ')) + lv.title;
          // A tiny family tag under the title: the strip is 14 chips long, and the
          // titles are fiction ("Switchback", "Tilt Gates"). Naming the maths each one
          // teaches turns the strip into a map of the curriculum, not a list of names.
          var familyTag = familyTagOf(lv.family, lv.goal);
          // Mastery stars (function levels only — the Gauntlet shows ✅ via its own rule).
          var stars = lv.family === 'gauntlet' ? 0 : levelStars(byLevel[lv.id]);
          var starLine = stars > 0
            ? h('div', { key: 'stars', 'aria-hidden': 'true', style: { fontSize: 11, lineHeight: 1, marginTop: 3, letterSpacing: '1px', color: PAL.warn } }, '★★★☆☆☆'.slice(3 - stars, 6 - stars))
            : null;
          return h('button', {
            key: 'lvl-' + lv.id, type: 'button', disabled: !unlocked,
            'aria-current': current ? 'true' : null,
            // The family tag is drawn aria-hidden (it is a visual sub-label), so the
            // same information is folded into the accessible name instead — the
            // curriculum map must read identically either way.
            'aria-label': lv.title + (familyTag ? ' — ' + familyTag : '') + (solved ? ' (completed' + (stars ? ', ' + stars + ' of 3 stars' : '') + ')' : (unlocked ? '' : ' (locked)')),
            onClick: function () { if (unlocked) switchLevel(lv.id); },
            style: {
              padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: current ? 800 : 600,
              border: '1px solid ' + (current ? BEAM : GRID),
              background: current ? 'rgba(34,211,238,0.15)' : 'transparent',
              color: unlocked ? INK : 'var(--allo-stem-text-soft, #475569)',
              opacity: unlocked ? 1 : 0.7, cursor: unlocked ? 'pointer' : 'not-allowed', textAlign: 'center'
            }
          }, h('div', { key: 'face' }, face),
            familyTag ? h('div', { key: 'fam', 'aria-hidden': 'true', style: { fontSize: 10, lineHeight: 1.2, marginTop: 2, opacity: 0.7, fontWeight: 600 } }, familyTag) : null,
            starLine);
        });

        // ── Parameter controls ──
        function paramRow(name) {
          var spec = level.params[name];
          var val = P[name];
          // asPeriod params display the whole-number period ("6 units"), not raw b.
          var valLabel = spec.asPeriod ? (periodOf(val) + ' units') : fmtVal(val, spec.step);
          if (spec.locked) {
            return h('div', { key: 'row-' + name, style: { marginBottom: 10, fontSize: 13, color: INK, opacity: 0.7 } },
              h('span', { key: 'l' }, spec.label + ': '),
              h('span', { key: 'v', style: { fontWeight: 700 } }, valLabel));
          }
          // snapValues params (sine period) step between their discrete values by INDEX
          // — a plain ±step would snap back to the same value and feel stuck.
          var snaps = spec.snapValues;
          var idx = 0;
          if (snaps) { var bd = Infinity; for (var j = 0; j < snaps.length; j++) { var d = Math.abs(snaps[j] - val); if (d < bd) { bd = d; idx = j; } } }
          var pct = snaps ? (snaps.length > 1 ? idx / (snaps.length - 1) : 0) : (val - spec.min) / (spec.max - spec.min);
          function bump(dir, big) {
            if (snaps) { setParam(name, snaps[Math.max(0, Math.min(snaps.length - 1, idx + dir))]); }
            else { setParam(name, val + dir * (big ? spec.step * 5 : spec.step)); }
          }
          function onKey(e) {
            var key = e.key;
            if (key === 'ArrowRight' || key === 'ArrowUp') { e.preventDefault(); bump(1, e.shiftKey); }
            else if (key === 'ArrowLeft' || key === 'ArrowDown') { e.preventDefault(); bump(-1, e.shiftKey); }
            else if (key === 'Home') { e.preventDefault(); setParam(name, snaps ? snaps[0] : spec.min); }
            else if (key === 'End') { e.preventDefault(); setParam(name, snaps ? snaps[snaps.length - 1] : spec.max); }
          }
          // ── Pointer authoring on the track. These sliders were step-only: reaching
          // h = 10 from h = 0 meant 40 taps on "+". Press-or-drag anywhere on the
          // track now sets the value directly, which is what every learner who has
          // ever used a slider expects. The keyboard grammar above is untouched — this
          // is an ADDITIONAL way in, never the only one (§2.2 parameter-space aiming).
          function valueAtClientX(trackEl, clientX) {
            var r = trackEl.getBoundingClientRect();
            if (!r || !r.width) return null;
            var frac = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
            if (snaps) return snaps[Math.max(0, Math.min(snaps.length - 1, Math.round(frac * (snaps.length - 1))))];
            return spec.min + frac * (spec.max - spec.min); // setParam snaps it to the step
          }
          function onTrackPointerDown(e) {
            if (typeof setToolData !== 'function') return;
            var trackEl = e.currentTarget;
            if (!trackEl || !trackEl.getBoundingClientRect) return;
            if (e.preventDefault) e.preventDefault();
            try { if (trackEl.focus) trackEl.focus(); } catch (e2) { }          // pointer use should also move focus
            try { if (trackEl.setPointerCapture && e.pointerId != null) trackEl.setPointerCapture(e.pointerId); } catch (e2) { }
            function apply(ev) {
              if (!trackEl || trackEl.isConnected === false) { up(ev); return; }
              var v = valueAtClientX(trackEl, ev.clientX); if (v != null) setParam(name, v);
            }
            apply(e);
            function up(ev) {
              try { if (trackEl.releasePointerCapture && ev && ev.pointerId != null) trackEl.releasePointerCapture(ev.pointerId); } catch (e2) { }
              try {
                window.removeEventListener('pointermove', apply);
                window.removeEventListener('pointerup', up);
                window.removeEventListener('pointercancel', up);
                window.removeEventListener('blur', up);
              } catch (e2) { }
            }
            try {
              window.addEventListener('pointermove', apply);
              window.addEventListener('pointerup', up);
              window.addEventListener('pointercancel', up);
              window.addEventListener('blur', up);
            } catch (e2) { }
          }
          // 36px hit targets (widened to 44 on touch-width by the stylesheet) — the
          // +/- buttons are the primary authoring control for keyboard and motor-
          // impaired players, so they are sized as controls, not as decorations.
          var btn = { width: 36, height: 36, borderRadius: 9, border: '1px solid ' + GRID, background: 'rgba(255,255,255,0.06)', color: INK, fontSize: 19, lineHeight: '30px', cursor: 'pointer' };
          // The other half of the co-highlight: the row whose knob is live carries the
          // same beam-coloured edge as its number in the equation, so the link reads in
          // both directions rather than only equation-ward.
          var rowHot = touchedNames.indexOf(name) >= 0;
          return h('div', {
            key: 'row-' + name, role: 'group', 'aria-label': spec.label,
            style: { marginBottom: 10, paddingLeft: 8, borderLeft: '3px solid ' + (rowHot ? BEAM : 'transparent') }
          },
            h('div', { key: 'hdr', style: { display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13, color: INK, marginBottom: 5 } },
              h('span', { key: 'l', style: rowHot ? { fontWeight: 700 } : null }, spec.label),
              h('span', { key: 'v', style: { fontVariantNumeric: 'tabular-nums', fontWeight: 800, color: BEAM_INK, whiteSpace: 'nowrap' } }, valLabel)),
            h('div', { key: 'ctl', style: { display: 'flex', alignItems: 'center', gap: 8 } },
              h('button', { key: 'dec', type: 'button', className: 'arc-param-btn', 'aria-label': 'Decrease ' + spec.label, onClick: function () { bump(-1); }, style: btn }, '−'),
              h('div', {
                key: 'sld', role: 'slider', tabIndex: 0, 'aria-label': spec.label,
                'aria-valuemin': spec.min, 'aria-valuemax': spec.max, 'aria-valuenow': val, 'aria-valuetext': spec.label + ' ' + valLabel,
                onKeyDown: onKey, onPointerDown: onTrackPointerDown,
                // 20px tall so the track is a real pointer target; the visible rail is
                // the 12px child, so it looks unchanged but is far easier to hit.
                style: { position: 'relative', flex: 1, height: 20, display: 'flex', alignItems: 'center', touchAction: 'none', cursor: 'pointer' }
              },
                h('div', { key: 'rail', style: { position: 'absolute', left: 0, right: 0, height: 12, borderRadius: 7, background: 'rgba(148,163,184,0.25)' } }),
                h('div', { key: 'fill', style: { position: 'absolute', left: 0, height: 12, width: (pct * 100) + '%', background: BEAM, borderRadius: 7, opacity: 0.55 } }),
                h('div', { key: 'thumb', style: { position: 'absolute', left: 'calc(' + (pct * 100) + '% - 10px)', width: 20, height: 20, borderRadius: '50%', background: BEAM, border: '2px solid ' + INK, boxShadow: '0 0 8px ' + BEAM, pointerEvents: 'none' } })),
              h('button', { key: 'inc', type: 'button', className: 'arc-param-btn', 'aria-label': 'Increase ' + spec.label, onClick: function () { bump(1); }, style: btn }, '+')));
        }

        var paramRows = level.paramOrder.map(function (n) { return paramRow(n); });

        var fireBtnStyle = { flex: 1, padding: '12px 14px', borderRadius: 10, border: 'none', background: THEME === 'dark' && !calm ? 'linear-gradient(135deg, #67e8f9 0%, ' + BEAM + ' 55%, #06b6d4 100%)' : BEAM, color: PAL.btnText, fontWeight: 800, fontSize: 15, cursor: 'pointer', boxShadow: THEME === 'dark' && !calm ? '0 2px 10px rgba(0,0,0,0.3), 0 0 18px rgba(34,211,238,0.45)' : '0 2px 10px rgba(0,0,0,0.18)' };
        var resetBtnStyle = { padding: '12px 14px', borderRadius: 10, border: '1px solid ' + GRID, background: 'transparent', color: INK, fontWeight: 700, fontSize: 14, cursor: 'pointer' };

        var resultText = S.fired ? describeResult(level, res, ls.shots || 0) : describeBoard(level);
        var resultColor = !S.fired ? INK : (res.result === 'hit' ? NODE_ON : (res.result === 'miss' ? PAL.warn : PAL.danger));
        // The outcome line is the single most-read thing on the screen after a shot, so
        // it gets a card of its own: icon + tinted border keyed to the outcome. Colour
        // is never the only signal — the icon and the sentence both say what happened.
        var resultIcon = !S.fired ? 'ℹ️' : (res.result === 'hit' ? '✨' : (res.result === 'miss' ? '🎯' : '⛔'));
        var resultTint = !S.fired ? 'rgba(148,163,184,0.10)'
          : (res.result === 'hit' ? 'rgba(52,211,153,0.13)' : (res.result === 'miss' ? 'rgba(250,204,21,0.11)' : 'rgba(248,113,113,0.11)'));

        // ── The hint ladder is an OFFER, not an interruption (§8.3: "auto-offered as a
        // gentle, dismissable nudge — never forced"). It used to simply appear, which
        // hands the answer to a player who was still thinking. Now: after HINT_AFTER
        // misses the tool asks; "Show me" opens the tip, "Not yet" stands down until
        // the next miss.
        //
        // The independence gate (§9.2) is deliberately UNCHANGED: reaching HINT_AFTER
        // misses still disqualifies the solve as "used independently", even if the tip
        // was declined. That under-credits a player who refused help, which is the safe
        // direction — the alternative would let the tool claim independence it cannot
        // evidence. Making it exact needs a per-level hintUsed flag and Aaron's sign-off
        // on the accounting change, so it is left honest-but-conservative here.
        var hintDue = !ls.solved && (ls.misses || 0) >= HINT_AFTER;
        var hintOpen = hintDue && !!ls.hintOpen;
        var showHintOffer = hintDue && !ls.hintOpen && (ls.hintDismissedAt == null || (ls.misses || 0) > ls.hintDismissedAt);
        function openHint() {
          if (typeof setToolData !== 'function') return;
          setToolData(function (prev) { return mergeLevel(prev, { hintOpen: true }); });
          announceArc(ctx, '💡 ' + level.hint);
        }
        function declineHint() {
          if (typeof setToolData !== 'function') return;
          var atMiss = ls.misses || 0;
          setToolData(function (prev) { return mergeLevel(prev, { hintDismissedAt: atMiss }); });
          announceArc(ctx, t('arccity.hint_declined', 'Tip put away. It will be offered again after your next try.'));
        }

        // On a Transformations level the node is suppressed on the board and is not what
        // gets judged — the gap to the ghost is. Naming a node here pointed the player at
        // a target that is neither drawn nor scored, and contradicted describeBoard, which
        // already narrates these levels correctly.
        var coordItems = isMatch
          ? [h('li', { key: 'cn' }, '🎯 ' + t('arccity.match_target', 'Target curve:') + ' ' + t('arccity.match_within', 'stay within') + ' ' + level.matchTol + ' ' + t('arccity.match_units_of_ghost', 'units of the ghost, all the way across') + ((level.matchDomain && (level.matchDomain[0] !== level.world.x0 || level.matchDomain[1] !== level.world.x1)) ? ' (' + t('arccity.match_judged_from', 'judged from x') + ' ' + level.matchDomain[0] + ' ' + t('arccity.match_to', 'to') + ' ' + level.matchDomain[1] + ')' : ''))]
          : [h('li', { key: 'cn' }, '🎯 ' + t('arccity.node', 'Node (target):') + ' x ' + level.node.x + ', y ' + level.node.y)];
        (level.walls || []).forEach(function (w, i) { coordItems.push(h('li', { key: 'cw' + i }, '🧱 ' + t('arccity.wall', 'Wall:') + ' x ' + w.x + ', height ' + w.height)); });
        (level.gates || []).forEach(function (g, i) { coordItems.push(h('li', { key: 'cg' + i }, '🚪 ' + t('arccity.gate', 'Gate:') + ' x ' + g.x + ', opening y ' + g.lo + ' to ' + g.hi + (g.slope ? ', slope ≈ ' + g.slope.value + ' ±' + g.slope.tol + ' (' + (g.slope.value < 0 ? 'descending' : 'climbing') + ')' : ''))); });

        // ── Forward motion. Solving a level used to leave the player to hunt the right
        // chip in the level strip; the next step is now offered where their eyes
        // already are. The Gauntlet keeps its own Next-challenge control (§ below), so
        // this is suppressed there to avoid two competing "next" buttons.
        var nextLevelCta = null;
        if (!gauntlet && ls.solved && lIdx < LEVELS.length - 1 && isLevelUnlocked(byLevel, lIdx + 1)) {
          var nextLv = LEVELS[lIdx + 1];
          nextLevelCta = h('button', {
            key: 'nextlevel', type: 'button',
            'aria-label': t('arccity.next_level_aria', 'Next level:') + ' ' + nextLv.title,
            onClick: function () { switchLevel(nextLv.id); },
            style: { display: 'block', width: '100%', marginTop: 10, padding: '11px 14px', borderRadius: 10, border: '1px solid ' + NODE_ON, background: 'rgba(52,211,153,0.14)', color: INK, fontSize: 14, fontWeight: 800, cursor: 'pointer', textAlign: 'center' }
          }, t('arccity.next_level', 'Next level') + ': ' + nextLv.title + ' →');
        }

        // ── Co-highlighting (§4.2, "mandatory"): the equation and the knob driving it
        // have to read as ONE object, not two parallel readouts. The number you are
        // currently moving is underlined in the beam colour and pulses once when you
        // take hold of it — including when a BOARD handle is dragged, where the vertex
        // drag marks h and k together. The underline is a static mark, so a
        // reduced-motion player gets the whole signal with no animation at all.
        function eqNum(name, text) {
          var hot = touchedNames.indexOf(name) >= 0;
          return h('span', {
            key: hot ? name + '-hot' + touchTick : name,
            className: hot ? 'arccity-eq-hot' : null,
            style: hot
              ? { color: BEAM_INK, fontWeight: 800, display: 'inline-block', borderBottom: '2px solid ' + BEAM_INK }
              : { color: BEAM_INK, fontWeight: 800 }
          }, text);
        }
        // Defensive: a family whose param is absent from the level spec renders nothing
        // rather than throwing the whole tool into its fallback (the empty-Gauntlet stub
        // level carries `params: {}` — the render must survive it).
        function eqVal(name) {
          var sp = level.params && level.params[name];
          if (!sp || P[name] == null) return null;
          return eqNum(name, fmtVal(P[name], sp.step));
        }
        var equationEls = null;
        if (gauntlet && gauntlet.empty) {
          equationEls = null;                                     // no board, no equation
        } else if (level.family === 'line') {
          equationEls = ['y = ', eqVal('m'), ' · x + ', eqVal('b')];
        } else if (level.family === 'absval') {
          equationEls = ['y = ', eqVal('a'), ' · |x − ', eqVal('h'), '| + ', eqVal('k')];
        } else if (level.family === 'sine') {
          equationEls = ['y = ', eqVal('a'), ' · sin(', eqVal('b'), '·x + ', eqVal('c'), ') + ', eqVal('k'),
            h('span', { key: 'per', style: { opacity: 0.7, fontWeight: 600 } }, '   (period ' + periodOf(P.b) + ')')];
        } else if (level.family === 'exp') {
          equationEls = ['y = ', eqVal('a'), ' · e^(', eqVal('b'), '·x) + ', eqVal('k')];
        } else if (level.family === 'log') {
          equationEls = ['y = ', eqVal('a'), ' · ln(x + ', eqVal('c'), ') + ', eqVal('k')];
        } else if (level.family === 'poly') {
          equationEls = ['y = cubic — crest x=', eqVal('p'), ', dip x=', eqVal('q'), ', steepness ', eqVal('a')];
        } else {
          equationEls = ['y = ', eqVal('a'), ' (x − ', eqVal('h'), ')² + ', eqVal('k')];
        }

        var controls = (gauntlet && gauntlet.empty) ? null : h('div', { key: 'controls', style: { marginTop: 14 } },
          h('div', { key: 'eqlabel', style: { fontSize: 11, fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', color: INK, opacity: 0.75, marginBottom: 4 } }, t('arccity.your_function', 'Your function')),
          h('div', {
            key: 'eq', 'aria-label': describeEquation(level, P),
            style: {
              fontSize: 16, color: INK, marginBottom: 8, padding: '11px 14px', borderRadius: 12,
              border: '1px solid ' + (litNow ? NODE_ON : BEAM),
              borderLeft: '4px solid ' + (litNow ? NODE_ON : BEAM),
              background: THEME === 'dark' ? 'rgba(15,23,42,0.82)' : (THEME === 'contrast' ? '#000000' : 'rgba(14,116,144,0.06)'),
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
              fontVariantNumeric: 'tabular-nums',
              boxShadow: THEME === 'contrast' ? 'none' : (litNow ? '0 0 0 2px rgba(52,211,153,0.18)' : '0 2px 8px rgba(15,23,42,0.06)')
            }
          }, equationEls),
          tier === 'practice' ? h('div', { key: 'draghint', style: { fontSize: 11, color: INK, opacity: 0.65, marginBottom: 10 } }, handleEls.length ? t('arccity.drag_hint', 'Tip: drag the glowing handle on the grid — the highlighted numbers update. Or use the sliders.') : t('arccity.slider_hint', 'Tip: use the sliders (or the +/− buttons and arrow keys) to shape the beam.')) : null,
          h('div', { key: 'rows' }, paramRows),
          h('div', { key: 'btns', className: 'arc-play-actions', style: { display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8 } },
            h('button', { key: 'fire', type: 'button', className: 'arc-fire-btn', ref: focusFireRef, onClick: fire, style: fireBtnStyle }, '⚡ ' + t('arccity.fire', 'Fire beam')),
            h('button', { key: 'reset', type: 'button', onClick: resetLevel, style: resetBtnStyle }, t('arccity.reset_btn', 'Reset')),
            h('button', { key: 'mute', type: 'button', 'aria-label': muted ? t('arccity.unmute', 'Sound is off — turn on') : t('arccity.mute', 'Sound is on — turn off'), onClick: toggleMute, style: resetBtnStyle }, muted ? '🔇' : '🔊'),
            h('button', {
              key: 'calm', type: 'button', 'aria-pressed': calm ? 'true' : 'false',
              'aria-label': calm ? t('arccity.calm_aria_on', 'Calm board is on — turn the city backdrop and glow back on') : t('arccity.calm_aria_off', 'Calm board — turn off the city backdrop, glow and idle motion'),
              onClick: toggleCalm, style: Object.assign({}, resetBtnStyle, calm ? { borderColor: BEAM, background: 'rgba(34,211,238,0.12)' } : null)
            }, calm ? '🌙' : '🌇'),
            h('button', {
              key: 'city3d', type: 'button', 'aria-pressed': S.city3d ? 'true' : 'false',
              'aria-label': S.city3d ? t('arccity.city3d_aria_on', '3D city view is on — hide it') : t('arccity.city3d_aria_off', 'Show the 3D city view below the board'),
              onClick: toggleCity3D, style: Object.assign({}, resetBtnStyle, S.city3d ? { borderColor: BEAM, background: 'rgba(34,211,238,0.12)' } : null)
            }, '🏙️')),
          h('div', { key: 'keyhint', style: { marginTop: 6, fontSize: 11, color: INK, opacity: 0.7, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' } },
            h('span', { key: 'kt' }, t('arccity.key_hint', 'Keys: F fire · R reset · H hint · arrows nudge the focused control')),
            h('button', {
              key: 'keys-toggle', type: 'button', 'aria-expanded': keysOpen ? 'true' : 'false', onClick: toggleKeys,
              // 2px of vertical padding on an 11px font left an 18px-tall tap target.
              // WCAG 2.2 SC 2.5.8 puts the floor at 24x24 CSS px, and this tool is used
              // on touchscreen Chromebooks. Padding rather than a fixed height, so the
              // label can still wrap without being clipped.
              style: { padding: '5px 9px', minHeight: 24, borderRadius: 8, border: '1px solid ' + GRID, background: 'transparent', color: INK, fontSize: 11, fontWeight: 700, cursor: 'pointer' }
            }, keysOpen ? t('arccity.keys_hide', 'Hide all keys') : t('arccity.keys_show', 'All keys (?)'))),
          keysOpen ? h('ul', { key: 'keyspanel', 'aria-label': t('arccity.keys_title', 'Keyboard shortcuts'), style: { listStyle: 'none', padding: '8px 10px', margin: '6px 0 0', borderRadius: 8, border: '1px solid ' + GRID, background: 'rgba(148,163,184,0.08)', fontSize: 12, color: INK, lineHeight: 1.7 } },
            SHORTCUTS.map(function (sc) {
              return h('li', { key: 'sc-' + sc[0], style: { display: 'flex', gap: 8 } },
                h('kbd', { key: 'k', style: { minWidth: 46, fontWeight: 800, fontFamily: 'inherit' } }, sc[0]),
                h('span', { key: 'd' }, sc[1]));
            })) : null,
          h('div', { key: 'result', role: 'status', style: { marginTop: 10, fontSize: 14, lineHeight: 1.5, color: resultColor, minHeight: 42, display: 'flex', gap: 8, alignItems: 'flex-start', padding: '10px 12px', borderRadius: 10, border: '1px solid ' + (S.fired ? resultColor : GRID), background: resultTint } },
            h('span', { key: 'ricon', 'aria-hidden': 'true', style: { fontSize: 16, lineHeight: 1.3 } }, resultIcon),
            h('span', { key: 'rtext' }, resultText)),
          showHintOffer ? h('div', { key: 'hintoffer', role: 'note', style: { marginTop: 8, fontSize: 13, color: INK, padding: '8px 10px', borderRadius: 8, border: '1px solid ' + PAL.warn, background: 'rgba(252,211,77,0.10)', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' } },
            h('span', { key: 'q', style: { flex: '1 1 180px' } }, '💡 ' + t('arccity.hint_offer', 'Want a tip on which knob to turn?')),
            h('button', { key: 'hintyes', type: 'button', onClick: openHint, style: { padding: '7px 12px', borderRadius: 8, border: '1px solid ' + PAL.warn, background: 'rgba(252,211,77,0.18)', color: INK, fontSize: 12, fontWeight: 800, cursor: 'pointer' } }, t('arccity.hint_show', 'Show me')),
            h('button', { key: 'hintno', type: 'button', onClick: declineHint, style: { padding: '7px 12px', borderRadius: 8, border: '1px solid ' + GRID, background: 'transparent', color: INK, fontSize: 12, fontWeight: 700, cursor: 'pointer' } }, t('arccity.hint_later', 'Not yet'))) : null,
          hintOpen ? h('div', { key: 'hint', role: 'note', style: { marginTop: 8, fontSize: 13, color: PAL.warn, padding: '8px 10px', borderRadius: 8, border: '1px solid ' + PAL.warn, background: 'rgba(252,211,77,0.10)' } }, '💡 ' + level.hint) : null,
          nextLevelCta,
          h('div', { key: 'shots', style: { marginTop: 6, fontSize: 12, color: INK, opacity: 0.7 } },
            (ls.solved ? '✅ ' + t('arccity.solved', 'Node lit!') + (indepSolved ? ' ' + t('arccity.indep_tag', '(solved independently)') : '') + '  ' : '') + t('arccity.shots', 'Shots fired:') + ' ' + (ls.shots || 0)),
          h('ul', { key: 'coords', style: { listStyle: 'none', padding: 0, margin: '8px 0 0', fontSize: 12, color: INK, opacity: 0.8 } }, coordItems));

        // ── City-restored tally & header telemetry (§9.4 countable collective tally) ──
        var progressLevels = LEVELS.filter(function (lv) { return lv.family !== 'gauntlet'; });
        var progressDone = progressLevels.filter(function (lv) { return !!(byLevel[lv.id] && byLevel[lv.id].solved); }).length;
        var progressPct = progressLevels.length ? Math.round(progressDone / progressLevels.length * 100) : 0;
        var headerStars = progressLevels.reduce(function (sum, lv) { return sum + levelStars(byLevel[lv.id]); }, 0);
        var headerStarsMax = progressLevels.length * 3;
        var heroBg = THEME === 'contrast' ? '#000000' : (THEME === 'dark'
          ? 'linear-gradient(135deg, rgba(14,22,48,0.96) 0%, rgba(15,23,42,0.98) 60%, rgba(8,47,73,0.75) 100%)'
          : 'linear-gradient(135deg, #ffffff 0%, #f0f9ff 62%, #ecfeff 100%)');
        var pillBg = THEME === 'contrast' ? '#000000' : (THEME === 'dark' ? 'rgba(15,23,42,0.75)' : '#ffffff');

        var header = h('div', {
          key: 'hdr', className: 'arc-hero-shell',
          style: {
            background: heroBg, borderColor: THEME === 'contrast' ? '#ffff00' : (THEME === 'dark' ? 'rgba(34,211,238,0.38)' : '#bae6fd'),
            boxShadow: THEME === 'contrast' ? 'none' : (THEME === 'dark' ? '0 10px 28px rgba(2,6,23,0.45)' : '0 4px 16px rgba(14,116,144,0.08)')
          }
        },
          h('div', { key: 'hdr-top', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 10 } },
            h('span', {
              key: 'subj', className: 'arc-telemetry-pill',
              style: { background: THEME === 'contrast' ? '#000000' : (THEME === 'dark' ? 'rgba(34,211,238,0.14)' : '#e0f2fe'), color: BEAM_INK, border: '1px solid ' + BEAM }
            }, t('arccity.subject_badge', 'Engineering & Math · Lightwright Function Studio')),
            h('div', { key: 'pills', style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } },
              h('span', { key: 'p-lit', className: 'arc-telemetry-pill', style: { background: pillBg, color: INK, border: '1px solid ' + GRID } },
                '⚡ ' + progressDone + '/' + progressLevels.length + ' ' + t('arccity.pill_lit', 'Lit')),
              h('span', { key: 'p-stars', className: 'arc-telemetry-pill', style: { background: pillBg, color: INK, border: '1px solid ' + GRID } },
                '★ ' + headerStars + '/' + headerStarsMax),
              h('span', { key: 'p-badges', className: 'arc-telemetry-pill', style: { background: pillBg, color: INK, border: '1px solid ' + GRID } },
                '🏅 ' + badges.length + '/' + BADGES.length)
            )
          ),
          h('div', { key: 'hdr-main', style: { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } },
            // Bespoke Neon Skyline & Parabolic Light-Beam SVG Emblem (decorative; title carries accessible name)
            h('svg', { key: 'emblem', width: 46, height: 46, viewBox: '0 0 46 46', 'aria-hidden': 'true', style: { flexShrink: 0, display: 'block' } },
              h('rect', { x: 1.5, y: 1.5, width: 43, height: 43, rx: 11, fill: THEME === 'contrast' ? '#000000' : (THEME === 'dark' ? '#070b18' : '#0f172a'), stroke: BEAM, strokeWidth: 1.5 }),
              h('rect', { x: 6, y: 26, width: 7, height: 14, rx: 1, fill: '#1e293b' }),
              h('rect', { x: 15, y: 20, width: 8, height: 20, rx: 1, fill: '#1e293b' }),
              h('rect', { x: 26, y: 24, width: 7, height: 16, rx: 1, fill: '#1e293b' }),
              h('rect', { x: 35, y: 18, width: 5, height: 22, rx: 1, fill: '#1e293b' }),
              h('line', { x1: 23, y1: 11, x2: 23, y2: 18, stroke: GATE, strokeWidth: 2.2, strokeLinecap: 'round' }),
              h('line', { x1: 23, y1: 25, x2: 23, y2: 37, stroke: GATE, strokeWidth: 2.2, strokeLinecap: 'round' }),
              h('path', { d: 'M6 34 Q22 7 37 22', fill: 'none', stroke: BEAM, strokeWidth: 2.4, strokeLinecap: 'round' }),
              h('circle', { cx: 37, cy: 22, r: 4, fill: NODE_ON, stroke: '#ffffff', strokeWidth: 1.2 })
            ),
            h('div', { key: 'hdr-copy', style: { flex: '1 1 220px', minWidth: 0 } },
              h('h2', { key: 'h2', style: { margin: 0, fontSize: 21, fontWeight: 900, color: INK, letterSpacing: '-0.01em' } }, '🌆 ' + t('arccity.title', 'Arc City')),
              h('p', { key: 'sub', style: { margin: '3px 0 0', fontSize: 13, color: INK, opacity: 0.85, lineHeight: 1.45 } },
                t('arccity.subtitle', 'Author a function whose beam threads the gates, clears the walls, and lights the node.')))
          ));

        var progressBar = h('div', { key: 'cityprogress', style: { marginBottom: 12 } },
          h('div', { key: 'plab', style: { display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, color: INK, marginBottom: 4 } },
            h('span', { key: 'pl' }, '🌃 ' + t('arccity.city_restored', 'City restored')),
            h('span', { key: 'pv', style: { fontVariantNumeric: 'tabular-nums' } }, progressDone + ' / ' + progressLevels.length + ' ' + t('arccity.nodes_relit', 'nodes re-lit'))),
          h('div', {
            key: 'ptrack', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': progressLevels.length, 'aria-valuenow': progressDone,
            'aria-label': t('arccity.city_restored', 'City restored') + ': ' + progressDone + ' / ' + progressLevels.length,
            style: { height: 8, borderRadius: 6, background: 'rgba(148,163,184,0.25)', overflow: 'hidden' }
          }, h('div', { key: 'pfill', style: { height: 8, width: progressPct + '%', background: NODE_ON, borderRadius: 6 } })),
          // 12-Block Segmented Skyline Power Grid (decorative mirror of the progressbar)
          h('div', { key: 'skyblocks', 'aria-hidden': 'true', style: { display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', gap: 4, marginTop: 6 } },
            progressLevels.map(function (lv, bi) {
              var solvedBlock = !!(byLevel[lv.id] && byLevel[lv.id].solved);
              var curBlock = lv.id === (S.levelId || 'L1');
              return h('div', {
                key: 'sb-' + lv.id,
                title: lv.title,
                style: {
                  height: 7, borderRadius: 3,
                  background: solvedBlock ? NODE_ON : (curBlock ? BEAM : 'rgba(148,163,184,0.22)'),
                  border: '1px solid ' + (curBlock ? INK : (solvedBlock ? NODE_ON : GRID)),
                  opacity: solvedBlock || curBlock ? 1 : 0.6
                }
              });
            })
          ));

        // ── The premise (§1 / §8.4). The fiction that makes a dark dot worth lighting
        // was in the design doc and nowhere in the tool. Shown once, ≤40 words, and
        // NON-BLOCKING — the board is already live underneath, so "one-tap play" is
        // still literally one tap and the card never gates a returning player. Not
        // autofocused: stealing focus into an embedded tool on load is its own bug.
        var introCard = (S.introSeen || view !== 'play') ? null : h('div', {
          key: 'intro', role: 'note',
          style: { marginBottom: 12, padding: '12px 14px', borderRadius: 12, border: '1px solid ' + BEAM, background: 'rgba(34,211,238,0.08)', color: INK }
        },
          h('div', { key: 'itxt', style: { fontSize: 13, lineHeight: 1.55 } },
            t('arccity.premise', 'Arc City went dark. Its power runs along curves, not straight wires. You are a Lightwright: author the right function and your beam threads the streets to wake each block.')),
          h('button', {
            key: 'intro-dismiss', type: 'button', onClick: dismissIntro,
            style: { marginTop: 10, padding: '9px 16px', borderRadius: 9, border: 'none', background: BEAM, color: PAL.btnText, fontSize: 13, fontWeight: 800, cursor: 'pointer' }
          }, '⚡ ' + t('arccity.intro_start', 'Start lighting the city')));

        // ── The level strip was fourteen chips in one undifferentiated run. Grouping it
        // into the districts the design already names turns it from a list into a route
        // you can see your position on. Index ranges, not a re-order: the unlock chain
        // is positional (isLevelUnlocked reads the index), so the sequence is untouched.
        var DISTRICTS = [
          { key: 'line', label: t('arccity.district_line', 'Line District'), from: 0, to: 1 },
          { key: 'curves', label: t('arccity.district_curves', 'Curves & Waves'), from: 2, to: 5 },
          { key: 'reach', label: t('arccity.district_reach', 'Reach — high-school preview'), from: 6, to: 8 },
          { key: 'capstone', label: t('arccity.district_capstone', 'Capstone'), from: 9, to: 9 },
          { key: 'retarget', label: t('arccity.district_retarget', 'Re-Target Yards'), from: 10, to: 12 }
        ];
        var levelBar = h('div', { key: 'levelbar', className: 'arc-level-strip', role: 'group', 'aria-label': t('arccity.levels', 'Levels'), style: { marginBottom: 12, display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-start' } },
          DISTRICTS.map(function (d) {
            var chips = levelBtns.slice(d.from, d.to + 1);
            if (!chips.length) return null;
            var hereNow = lIdx >= d.from && lIdx <= d.to;
            return h('div', { key: 'district-' + d.key, role: 'group', 'aria-label': d.label, style: { display: 'flex', flexDirection: 'column', gap: 5 } },
              h('div', { key: 'dl', style: { fontSize: 10, fontWeight: 800, letterSpacing: '.05em', textTransform: 'uppercase', color: INK, opacity: hereNow ? 0.95 : 0.65 } }, d.label),
              h('div', { key: 'dc', style: { display: 'flex', gap: 6, flexWrap: 'wrap' } }, chips));
          }));

        // ── Board legend. The board speaks in colour and shape; a two-line key turns
        // "what is that violet bar?" into a glance instead of a guess. Swatch + word
        // together (never colour alone), and it mirrors the coordinate list's icons.
        var legendItems = isMatch
          ? [{ c: GATE, k: 'ghost', label: t('arccity.legend_ghost', 'target curve — overlay yours onto it') }]
          : [{ c: NODE_OFF, k: 'node', label: t('arccity.legend_node', 'node to light') }];
        if (!isMatch && (level.gates || []).length) legendItems.push({ c: GATE, k: 'gate', label: t('arccity.legend_gate', 'gate — pass through the opening') });
        if ((level.walls || []).length) legendItems.push({ c: WALL, k: 'wall', label: t('arccity.legend_wall', 'wall — clear the top') });
        legendItems.push({ c: BEAM, k: 'beam', label: t('arccity.legend_beam', 'your beam') });
        var boardLegend = h('div', { key: 'legend', 'aria-hidden': 'true', style: { display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8, fontSize: 11, color: INK, opacity: 0.85 } },
          legendItems.map(function (li) {
            return h('span', { key: 'lg-' + li.k, style: { display: 'inline-flex', alignItems: 'center', gap: 5 } },
              h('span', { key: 'sw', style: { width: 11, height: 11, borderRadius: 3, background: li.c, display: 'inline-block' } }), li.label);
          }));

        var tierBtns = TIERS.map(function (tr) {
          var active = tr === tier;
          return h('button', {
            key: 'tier-' + tr, type: 'button', 'aria-pressed': active ? 'true' : 'false',
            'aria-label': t('arccity.tier', 'Tier:') + ' ' + tierLabel(tr) + ' — ' + tierBlurb(tr),
            onClick: function () { setTier(tr); },
            style: {
              padding: '5px 10px', borderRadius: 8, fontSize: 12, fontWeight: active ? 800 : 600,
              border: '1px solid ' + (active ? BEAM : GRID), background: active ? 'rgba(34,211,238,0.15)' : 'transparent', color: INK, cursor: 'pointer'
            }
          }, tierLabel(tr));
        });
        var tierBar = h('div', { key: 'tierbar', role: 'group', 'aria-label': t('arccity.tier_select', 'Authoring tier'), style: { display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 } },
          [h('span', { key: 'tlab', style: { fontSize: 12, color: INK, opacity: 0.7 } }, t('arccity.tier', 'Tier:'))]
            .concat(tierBtns)
            .concat([h('span', { key: 'tblurb', style: { fontSize: 11, color: INK, opacity: 0.65 } }, tierBlurb(tier))]));

        // ── Badge case. Earned badges came first; the ones still out there were
        // invisible, so the set read as "whatever happened to turn up" rather than as
        // something to go after. Unearned badges now show dimmed and greyed with their
        // action name intact (they are action descriptions — "re-lit a node using
        // vertex form" — never ability claims, §9.4), so the case is a map of what the
        // city still needs. Earned count is stated in text, never colour alone.
        var earnedCount = badges.length;
        var badgeStrip = h('div', { key: 'badges', role: 'group', 'aria-label': t('arccity.badges', 'Badges earned'), style: { marginTop: 14 } },
          h('details', { key: 'bchips', 'data-arccity-badges': 'true' },
            h('summary', { style: { cursor: 'pointer', fontSize: 11, fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', color: INK, opacity: 0.75, padding: '5px 0' } },
              t('arccity.badges', 'Badges earned') + ' — ' + earnedCount + ' / ' + BADGES.length),
            h('div', { key: 'blist', style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 } },
              BADGES.map(function (bd) {
                var got = badges.indexOf(bd.id) >= 0;
                // Chip shows the badge's NAME; the full action description rides the
                // title + accessible name, so 13 chips stay a scannable grid instead of
                // thirteen sentences.
                var shortName = bd.label.split(' — ')[0];
                return h('span', {
                  key: 'badge-' + bd.id, title: bd.label,
                  'aria-label': bd.label + (got ? ' — ' + t('arccity.badge_earned', 'earned') : ' — ' + t('arccity.badge_not_yet', 'not yet earned')),
                  style: {
                    fontSize: 11, padding: '3px 8px', borderRadius: 999, color: INK,
                    border: '1px solid ' + (got ? NODE_ON : GRID),
                    background: got ? 'rgba(52,211,153,0.12)' : 'transparent',
                    opacity: got ? 1 : 0.65, fontWeight: got ? 700 : 500
                  }
                }, (got ? '🏅 ' : '🔒 ') + shortName);
              }))),
          // The full badge descriptions used to live ONLY in title/aria-label -- fine
          // for a screen reader, invisible on a touchscreen, unreachable by keyboard
          // (the chips are spans). This disclosure is the same content as visible text;
          // the chips above stay a scannable grid.
          h('details', { key: 'blegend', style: { marginTop: 8, fontSize: 12, color: INK } },
            // Vertical padding, NOT display:flex + min-height — a flex <summary> stops
            // being a list-item and the browser drops its disclosure triangle, which is
            // exactly how the Match options panel came to look like an inert heading.
            h('summary', { style: { cursor: 'pointer', fontWeight: 700, opacity: 0.85, padding: '5px 0' } },
              t('arccity.badge_legend', 'What each badge means')),
            h('ul', { style: { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 } },
              BADGES.map(function (bd) {
                var got = badges.indexOf(bd.id) >= 0;
                return h('li', { key: 'bl-' + bd.id, style: { opacity: got ? 1 : 0.8 } },
                  (got ? '🏅 ' : '🔒 ') + bd.label);
              }))));

        // ── View toggle (Play ↔ Circuit Clash ↔ Teacher) as WAI-ARIA tablist ──
        var VIEW_IDS = ['battle', 'play', 'teacher'];
        function onViewTabKeyDown(ev, v) {
          if (!ev || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
          if (ev.isComposing || (ev.nativeEvent && ev.nativeEvent.isComposing) || ev.keyCode === 229) return;
          var idx = VIEW_IDS.indexOf(v);
          if (idx < 0) return;
          var nextIdx = -1;
          if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') nextIdx = (idx + 1) % VIEW_IDS.length;
          else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') nextIdx = (idx - 1 + VIEW_IDS.length) % VIEW_IDS.length;
          else if (ev.key === 'Home') nextIdx = 0;
          else if (ev.key === 'End') nextIdx = VIEW_IDS.length - 1;
          if (nextIdx >= 0) {
            ev.preventDefault();
            var nextView = VIEW_IDS[nextIdx];
            setView(nextView);
            if (typeof document !== 'undefined' && typeof window !== 'undefined' && window.setTimeout) {
              window.setTimeout(function () {
                var el = document.getElementById('arccity-tab-' + nextView);
                if (el && typeof el.focus === 'function') el.focus();
              }, 0);
            }
          }
        }
        function viewBtn(v, label) {
          var active = view === v;
          return h('button', {
            key: 'view-' + v, id: 'arccity-tab-' + v, type: 'button', role: 'tab',
            'aria-selected': active ? 'true' : 'false',
            'aria-controls': 'arccity-panel-' + v,
            tabIndex: active ? 0 : -1,
            onKeyDown: function (ev) { onViewTabKeyDown(ev, v); },
            onClick: function () { setView(v); },
            style: {
              padding: '7px 13px', borderRadius: 10, fontSize: 12.5, fontWeight: active ? 800 : 600,
              border: '1px solid ' + (active ? BEAM : GRID),
              background: active ? (THEME === 'contrast' ? '#ffff00' : 'rgba(34,211,238,0.16)') : 'transparent',
              color: active && THEME === 'contrast' ? '#000000' : INK, cursor: 'pointer'
            }
          }, label);
        }
        var viewToggle = h('div', { key: 'viewtoggle', role: 'tablist', 'aria-label': t('arccity.view', 'View'), style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 } },
          viewBtn('battle', '⚔️ Circuit Clash'),
          viewBtn('play', '🎮 ' + t('arccity.play', 'Play')), viewBtn('teacher', '📋 ' + t('arccity.teacher', 'Teacher view')));

        // ── Teacher panel: honest, anonymous, deterministic; FERPA export OFF by default (§9.5) ──
        var summary = teacherSummary(byLevel, badges);
        var teacherPanel = h('div', { key: 'teacherpanel', style: { marginTop: 4 } },
          h('div', { key: 'caveat', role: 'note', style: { fontSize: 13, lineHeight: 1.5, color: INK, padding: '10px 12px', borderRadius: 8, border: '1px solid ' + GRID, background: 'rgba(148,163,184,0.10)', marginBottom: 12 } }, '⚠️ ' + summary.caveat),
          h('h3', { key: 'psh', style: { fontSize: 15, margin: '0 0 8px', color: INK } }, t('arccity.progress_summary', 'Progress summary')),
          // Two figure tiles instead of two sentences: a teacher scanning this panel
          // between students needs the counts to land in one glance. Both stay
          // countable observations (§9.4) — a tally of levels and of stars, never a
          // rate, percentile, or score attached to the person.
          h('div', { key: 'tstats', style: { display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 6 } },
            [
              { k: 'lv', label: t('arccity.levels_solved', 'Levels solved:'), val: summary.nodesReLit + ' / ' + summary.totalLevels },
              { k: 'st', label: t('arccity.stars', 'Stars:'), val: summary.stars + ' / ' + summary.starsMax }
            ].map(function (tile) {
              return h('div', { key: 'tstat-' + tile.k, style: { flex: '1 1 140px', padding: '10px 12px', borderRadius: 10, border: '1px solid ' + GRID, background: 'rgba(148,163,184,0.08)' } },
                h('div', { key: 'l', style: { fontSize: 11, color: INK, opacity: 0.75, marginBottom: 2 } }, tile.label),
                h('div', { key: 'v', style: { fontSize: 20, fontWeight: 800, color: INK, fontVariantNumeric: 'tabular-nums' } }, tile.val));
            })),
          h('div', { key: 'starlegend', style: { fontSize: 11, color: INK, opacity: 0.65, marginBottom: 12 } }, summary.starLegend),
          h('h3', { key: 'fh', style: { fontSize: 14, margin: '0 0 6px', color: INK } }, t('arccity.functions', 'Functions')),
          // Each family gets its status as a chip, tinted by which of the three states
          // it is in. The state WORD is always present — the tint is redundant, never
          // the carrier — and the wording stays "explored / with scaffold /
          // independently", never a mastery claim.
          h('ul', { key: 'fams', style: { listStyle: 'none', padding: 0, margin: '0 0 12px', fontSize: 13, color: INK, display: 'flex', flexDirection: 'column', gap: 4 } },
            Object.keys(summary.families).map(function (f) {
              var st = summary.families[f];
              var tone = /independent/i.test(st) ? NODE_ON : (/scaffold/i.test(st) ? BEAM : GRID);
              return h('li', { key: 'fam-' + f, style: { display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' } },
                h('span', { key: 'n', style: { fontWeight: 700, minWidth: 92 } }, f),
                h('span', { key: 's', style: { fontSize: 12, padding: '2px 8px', borderRadius: 999, border: '1px solid ' + tone, color: INK } }, st));
            })),
          h('div', { key: 'indepnote', style: { fontSize: 11, color: INK, opacity: 0.65, margin: '0 0 12px' } }, t('arccity.indep_def', '"Used independently" = solved with the preview hidden and without using the hint.')),
          h('h3', { key: 'lh', style: { fontSize: 14, margin: '0 0 6px', color: INK } }, t('arccity.levels', 'Levels')),
          h('ul', { key: 'lvls', style: { listStyle: 'none', padding: 0, margin: '0 0 12px', fontSize: 13, color: INK } },
            summary.levels.map(function (l) {
              var bit = l.status;
              if (l.status === 'completed') bit += l.independent ? ' (independently)' : ' (with live preview)';
              if (l.status !== 'not started') bit += ' — ' + l.shots + ' shot' + (l.shots === 1 ? '' : 's') + ' (' + l.exploredAdjustments + ' missed)';
              return h('li', { key: 'tl-' + l.id, style: { marginBottom: 3 } },
                l.title + ': ' + bit,
                // Decorative glyphs, then the same fact in words for anyone listening.
                l.stars ? h('span', { key: 'tlg-' + l.id, 'aria-hidden': 'true', style: { marginLeft: 6, letterSpacing: '1px', color: PAL.warn } }, '★★★☆☆☆'.slice(3 - l.stars, 6 - l.stars)) : null,
                l.stars ? h('span', { key: 'tls-' + l.id, style: ARC_SR_ONLY }, ' — ' + l.stars + ' of 3 stars') : null);
            })),
          // Transformations: a separate objective, so a separate section with its own
          // count — never folded into "Levels solved". Rendered only once the player
          // has touched them, so an untouched world does not add a wall of
          // "not started" to a panel a teacher scans between students.
          (summary.transformations || []).some(function (l) { return l.status !== 'not started'; }) ? h('div', { key: 'tfwrap', style: { marginBottom: 12 } },
            h('h3', { key: 'tfh', style: { fontSize: 14, margin: '0 0 2px', color: INK } }, t('arccity.transformations', 'Transformations')),
            h('div', { key: 'tfnote', style: { fontSize: 11, color: INK, opacity: 0.65, marginBottom: 6 } }, t('arccity.transformations_note', 'Matching a ghost curve — a different goal from re-lighting a node, so these are counted separately.') + ' ' + t('arccity.matched', 'Matched') + ': ' + summary.transformationsMatched + ' / ' + summary.transformationsTotal),
            h('ul', { key: 'tflist', style: { listStyle: 'none', padding: 0, margin: 0, fontSize: 13, color: INK } },
              summary.transformations.map(function (l) {
                var bit = l.status;
                if (l.status === 'completed') bit += l.independent ? ' (independently)' : ' (with live preview)';
                if (l.status !== 'not started') bit += ' — ' + l.shots + ' shot' + (l.shots === 1 ? '' : 's') + ' (' + l.exploredAdjustments + ' missed)';
                return h('li', { key: 'tf-' + l.id, style: { marginBottom: 3 } },
                  l.title + ': ' + bit,
                  l.stars ? h('span', { key: 'tfg-' + l.id, 'aria-hidden': 'true', style: { marginLeft: 6, letterSpacing: '1px', color: PAL.warn } }, '★★★☆☆☆'.slice(3 - l.stars, 6 - l.stars)) : null,
                  l.stars ? h('span', { key: 'tfs-' + l.id, style: ARC_SR_ONLY }, ' — ' + l.stars + ' of 3 stars') : null);
              }))) : null,
          summary.badges.length ? h('div', { key: 'tbadges', style: { fontSize: 13, color: INK, marginBottom: 12 } }, t('arccity.badges', 'Badges earned') + ': ' + summary.badges.join(', ')) : null,
          h('div', { key: 'exportbox', style: { borderTop: '1px solid ' + GRID, paddingTop: 10 } },
            // The checkbox itself is user-agent sized (13px); what a finger hits is this
            // label, so give it a comfortable height rather than resizing the native box.
            h('label', { key: 'el', style: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: INK, minHeight: 28, padding: '3px 0', cursor: 'pointer' } },
              h('input', { key: 'ec', type: 'checkbox', checked: exportEnabled, onChange: toggleExport }),
              t('arccity.export_note', 'Enable export (off by default — local only, contains no student names)')),
            h('button', { key: 'eb', type: 'button', disabled: !exportEnabled, onClick: copySummary,
              style: { marginTop: 8, padding: '8px 12px', borderRadius: 8, border: '1px solid ' + GRID, background: exportEnabled ? 'rgba(34,211,238,0.12)' : 'transparent', color: INK, fontSize: 13, fontWeight: 700, cursor: exportEnabled ? 'pointer' : 'not-allowed', opacity: exportEnabled ? 1 : 0.5 } },
              '📋 ' + t('arccity.copy_summary', 'Copy summary'))));

        // ── Gauntlet banner (progress + transparent "why this one") + advance ──
        var gDoneCount = (gauntlet && !gauntlet.empty) ? gauntlet.order.filter(function (sid) { var st = byLevel['G-' + sid]; return !!(st && st.solved); }).length : 0;
        var gauntletBanner = !gauntlet ? null : (gauntlet.empty
          ? h('div', { key: 'gbanner', role: 'status', style: { marginBottom: 12, padding: '10px 12px', borderRadius: 10, border: '1px solid ' + BEAM, background: 'rgba(34,211,238,0.10)', color: INK, fontSize: 14, fontWeight: 700 } },
            '🏆 ' + t('arccity.gauntlet', 'The Gauntlet') + ' — ' + t('arccity.gauntlet_empty', 'Solve a few function families first, then come back — the Gauntlet replays the ones you’ve learned.'))
          : h('div', { key: 'gbanner', role: 'status', style: { marginBottom: 12, padding: '10px 12px', borderRadius: 10, border: '1px solid ' + BEAM, background: 'rgba(34,211,238,0.10)', color: INK } },
          // The heading is the SR text-equivalent for the (aria-hidden) dot row, so
          // it must carry the completion count too — not just the current position.
          h('div', { key: 'gt', style: { fontSize: 14, fontWeight: 800 } }, '🏆 ' + t('arccity.gauntlet', 'The Gauntlet') + ' — ' + t('arccity.challenge', 'Challenge') + ' ' + (gauntlet.idx + 1) + '/' + gauntlet.total + ' (' + gDoneCount + ' ' + t('arccity.done', 'done') + '): ' + levelById(gauntlet.stageId).title),
          h('div', { key: 'gw', style: { fontSize: 12, opacity: 0.85, marginTop: 2 } }, gauntlet.why),
          // Dots are decorative (aria-hidden — the heading is the SR equivalent). Each
          // state is distinguished by COLOR + SHAPE so it survives low-vision and
          // colour-blindness: done = filled green w/ ✓, current = filled teal w/ ring +
          // larger, to-do = empty w/ outline. Colours are the contrast-tested palette
          // tokens (NODE_ON/BEAM), not low-opacity tints.
          h('div', { key: 'gd', 'aria-hidden': 'true', style: { display: 'flex', gap: 6, marginTop: 8, alignItems: 'center' } }, gauntlet.order.map(function (sid, gi) {
            var done = !!(byLevel['G-' + sid] && byLevel['G-' + sid].solved);
            var cur = gi === gauntlet.idx;
            return h('span', { key: 'gdot-' + sid, title: levelById(sid).title, style: {
              width: cur ? 16 : 13, height: cur ? 16 : 13, borderRadius: 999,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 9, fontWeight: 800, color: '#ffffff', lineHeight: 1,
              border: '2px solid ' + (done ? NODE_ON : (cur ? INK : GRID)),
              background: done ? NODE_ON : (cur ? BEAM : 'transparent')
            } }, done ? '✓' : '');
          }))));
        var gauntletNav = (gauntlet && ls.solved)
          ? (gauntlet.idx < gauntlet.total - 1
            ? h('button', { key: 'gnext', type: 'button', onClick: advanceGauntlet, 'aria-label': t('arccity.next_challenge_aria', 'Next challenge — advance to the next function family in the Gauntlet'), style: { marginTop: 12, padding: '10px 16px', borderRadius: 10, border: '1px solid ' + BEAM, background: 'rgba(34,211,238,0.15)', color: INK, fontSize: 14, fontWeight: 800, cursor: 'pointer' } }, t('arccity.next_challenge', 'Next challenge →'))
            : h('div', { key: 'gdonewrap', style: { marginTop: 12 } },
              h('div', { key: 'gdone', role: 'status', style: { padding: '10px 12px', borderRadius: 10, border: '1px solid ' + GRID, background: 'rgba(52,211,153,0.12)', color: INK, fontSize: 14, fontWeight: 800 } }, '🏆 ' + t('arccity.gauntlet_done', 'Gauntlet complete — you re-lit a node with every function family you had solved!')),
              h('button', { key: 'grestart', type: 'button', onClick: resetGauntlet, 'aria-label': t('arccity.restart_gauntlet_aria', 'Restart the Gauntlet — clear this run and start a fresh adaptive sequence'), style: { marginTop: 10, padding: '9px 14px', borderRadius: 10, border: '1px solid ' + BEAM, background: 'transparent', color: INK, fontSize: 13, fontWeight: 700, cursor: 'pointer' } }, '🔄 ' + t('arccity.restart_gauntlet', 'Restart Gauntlet (fresh adaptive run)'))))
          : null;

        // In the Gauntlet the tier is locked (preview-hidden), so swap the tier
        // picker for a plain notice explaining the proving-ground rule.
        var gauntletTierLock = gauntlet ? h('div', { key: 'gtierlock', role: 'note', style: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: INK, opacity: 0.85, marginBottom: 12, padding: '6px 10px', borderRadius: 8, border: '1px solid ' + GRID, background: 'rgba(148,163,184,0.10)' } },
          '🔒 ' + t('arccity.gauntlet_tier_lock', 'The Gauntlet runs preview-hidden — predict where the beam goes, then Fire. A hint appears if you miss a few times.')) : null;

        // ── Circuit Clash tactical projection. The SVG is the complete, accessible
        // game surface; the optional Three.js arena added below is a peer view only.
        var battleReplay = battle.status === 'won' ? battleReplayFrame(battle) : null;
        var battleReplayComparisonData = battleReplay ? battleReplayComparison(battle, battleReplay.index) : null;
        var battleSeat = battleReplay ? battleReplay.trail.seat : battle.turn;
        var battleDefender = battleSeat === 0 ? 1 : 0;
        var battleLaneIndex = battleReplay ? battleReplay.lane : battle.selectedLane[battleSeat];
        var battleLevel = battleLane(battleLaneIndex, battle.arena);
        var battleParams = battleReplay ? (battleReplay.trail.params || defaultParams(battleLevel)) : battle.drafts[battleSeat][battleLaneIndex];
        var battlePreview = sampleCurve(battleLevel, battleParams);
        var battlePreviewBaseResult = classifyShot(battleLevel, battleParams);
        var battleWeapon = battleReplay ? (battleReplay.trail.weapon === 'phase' ? 'phase' : 'standard') : (battle.trailRule === 'walls' && battle.weapon[battleSeat] === 'phase' && battle.phaseCharges[battleSeat] > 0 ? 'phase' : 'standard');
        var battlePreviewResult = battleWeapon === 'phase' ? battlePreviewBaseResult : (battleTrailCollision(battleLevel, battlePreview, battle, battleSeat, battleLaneIndex, battlePreviewBaseResult) || battlePreviewBaseResult);
        var battleHandoff = battle.mode === 'hotseat' && battle.handoff && battle.status !== 'won';
        var battleLocked = battle.status === 'won' || battleHandoff || (battle.mode === 'cpu' && battleSeat === 1);
        var battlePreviewVisible = battle.status !== 'won' && !battleHandoff && battle.assist !== 'challenge' && !(battle.mode === 'cpu' && battleSeat === 1);
        var BW = 640, BH = 340;
        function bsx(x) { return x / 10 * BW; }
        function bsy(y) { return BH - y / 8 * BH; }
        function battleGlobalX(localX, seat) { return seat === 0 ? localX : 10 - localX; }
        function battlePoints(samples, seat, killX) {
          var out = '';
          for (var bi = 0; bi < samples.length; bi++) {
            var pt = samples[bi];
            if (killX != null && pt.x > killX + 0.001) continue;
            if (!isFinite(pt.y) || pt.y < -1 || pt.y > 9) continue;
            out += bsx(battleGlobalX(pt.x, seat)) + ',' + bsy(pt.y) + ' ';
          }
          return out.trim();
        }
        var battleSvgEls = [];
        // ── BUG FIX: this board referenced url(#arc-glow) seven times (the authored
        // preview, the replay trail, and all six relay targets) while defining no
        // filters at all — the play view owns `defs`, and the play view is not mounted
        // in this mode. An unresolvable filter IRI means the element is NOT RENDERED,
        // so Circuit Clash was dropping the player's own curve and every relay node.
        // The same defs the play board builds are emitted here.
        battleSvgEls.push(defs);
        battleSvgEls.push(h('rect', { key: 'bg', x: 0, y: 0, width: BW, height: BH, fill: THEME === 'light' ? '#f8fafc' : '#070b18' }));
        for (var bgx = 0; bgx <= 10; bgx++) battleSvgEls.push(h('line', { key: 'bgx' + bgx, x1: bsx(bgx), y1: 0, x2: bsx(bgx), y2: BH, stroke: GRID, strokeWidth: 0.6, opacity: 0.35 }));
        for (var bgy = 0; bgy <= 8; bgy++) battleSvgEls.push(h('line', { key: 'bgy' + bgy, x1: 0, y1: bsy(bgy), x2: BW, y2: bsy(bgy), stroke: GRID, strokeWidth: 0.6, opacity: 0.35 }));
        // Coordinate ticks — the play board got these long ago; without them a player
        // authoring y = m·x + b here is counting unlabelled gridlines. Decorative: the
        // board's aria-label already states every position in words.
        var _bhalo = THEME === 'light' ? 'rgba(255,255,255,0.7)' : 'rgba(2,8,6,0.55)';
        var _btick = { paintOrder: 'stroke', stroke: _bhalo, strokeWidth: 2.5 };
        for (var btx = 1; btx <= 9; btx++) battleSvgEls.push(h('text', { key: 'btx' + btx, x: bsx(btx), y: BH - 5, textAnchor: 'middle', fill: INK, fontSize: 10, fontWeight: 600, opacity: 0.85, style: _btick, 'aria-hidden': 'true' }, String(btx)));
        for (var bty = 1; bty <= 7; bty++) battleSvgEls.push(h('text', { key: 'bty' + bty, x: 5, y: bsy(bty) + 3, textAnchor: 'start', fill: INK, fontSize: 10, fontWeight: 600, opacity: 0.85, style: _btick, 'aria-hidden': 'true' }, String(bty)));
        // Halfway line: this board is two mirrored halves and nothing said where they
        // met, so "whose side is that trail on?" had no visual answer.
        battleSvgEls.push(h('line', { key: 'bmid', x1: bsx(5), y1: 0, x2: bsx(5), y2: BH, stroke: INK, strokeWidth: 1.5, strokeDasharray: '6 6', opacity: 0.5, 'aria-hidden': 'true' }));
        battleSvgEls.push(h('text', { key: 'p1label', x: 10, y: 20, fill: INK, fontSize: 12, fontWeight: 800 }, 'PLAYER 1'));
        battleSvgEls.push(h('text', { key: 'p2label', x: BW - 10, y: 20, fill: INK, fontSize: 12, fontWeight: 800, textAnchor: 'end' }, battle.mode === 'cpu' ? 'CPU' : 'PLAYER 2'));
        // Draw previous shots as bounded Tron-like light trails.
        battle.trails.forEach(function (trail, ti) {
          var meta = battleLaneMeta[trail.lane] || battleLaneMeta[0];
          battleSvgEls.push(h('polyline', {
            key: 'bt-' + trail.id + '-' + ti,
            points: battlePoints(trail.samples || [], trail.seat, trail.killedAt && trail.killedAt.x),
            fill: 'none', stroke: trail.weapon === 'phase' ? '#ffffff' : arcLaneColor(battleArenaConfig, trail.lane, THEME), strokeWidth: trail.weapon === 'phase' ? 4 : 2.5,
            strokeDasharray: trail.weapon === 'phase' || trail.result === 'hit' ? null : '7 5', opacity: trail.weapon === 'phase' ? 0.9 : 0.42,
            'aria-hidden': 'true'
          }));
          if (trail.result === 'trail' && trail.killedAt) {
            battleSvgEls.push(h('circle', { key: 'bt-hit-' + trail.id + '-' + ti, cx: bsx(battleGlobalX(trail.killedAt.x, trail.seat)), cy: bsy(trail.killedAt.y), r: 6, fill: PAL.danger, stroke: '#ffffff', strokeWidth: 1.5, 'aria-hidden': 'true' }));
          }
        });
        if (battleReplay) {
          if (battleReplayComparisonData && battleReplayComparisonData.comparable) {
            var compareTrail = battleReplayComparisonData.previousTrail;
            var compareKillX = compareTrail.killedAt && compareTrail.killedAt.x;
            battleSvgEls.push(h('polyline', { key: 'battle-replay-compare-trail', points: battlePoints(compareTrail.samples || [], compareTrail.seat, compareKillX), fill: 'none', stroke: '#94a3b8', strokeWidth: 3, strokeDasharray: '4 4', opacity: 0.82, 'aria-hidden': 'true' }));
          }
          var replayTrail = battleReplay.trail, replayKillX = replayTrail.killedAt && replayTrail.killedAt.x, replayEndpoint = null;
          for (var replayPointIndex = 0; replayPointIndex < (replayTrail.samples || []).length; replayPointIndex++) {
            var replayPoint = replayTrail.samples[replayPointIndex];
            if (replayKillX != null && replayPoint.x > replayKillX + 0.001) continue;
            if (!isFinite(replayPoint.y) || replayPoint.y < -1 || replayPoint.y > 9) continue;
            replayEndpoint = replayPoint;
          }
          battleSvgEls.push(h('polyline', { key: 'battle-replay-trail', points: battlePoints(replayTrail.samples || [], replayTrail.seat, replayKillX), fill: 'none', stroke: '#ffffff', strokeWidth: 6, opacity: 1, filter: GLOW, 'aria-hidden': 'true' }));
          if (replayEndpoint) {
            battleSvgEls.push(h('circle', { key: 'battle-replay-end', cx: bsx(battleGlobalX(replayEndpoint.x, replayTrail.seat)), cy: bsy(replayEndpoint.y), r: 7, fill: '#111827', stroke: '#ffffff', strokeWidth: 3, 'aria-hidden': 'true' }));
          }
        }
        // Obstacles are mirrored into the active player's firing direction.
        (battleLevel.walls || []).forEach(function (wall, wi) {
          var wx = battleGlobalX(wall.x, battleSeat);
          battleSvgEls.push(h('rect', { key: 'bwall' + wi, x: bsx(wx) - 5, y: bsy(wall.height), width: 10, height: bsy(0) - bsy(wall.height), fill: WALL, rx: 2 }));
          battleSvgEls.push(h('line', { key: 'bwallcap' + wi, x1: bsx(wx) - 11, y1: bsy(wall.height), x2: bsx(wx) + 11, y2: bsy(wall.height), stroke: WALL, strokeWidth: 3, strokeLinecap: 'round', 'aria-hidden': 'true' }));
        });
        (battleLevel.gates || []).forEach(function (gate, gi2) {
          var gx2 = battleGlobalX(gate.x, battleSeat);
          battleSvgEls.push(h('rect', { key: 'bglo' + gi2, x: bsx(gx2) - 5, y: bsy(gate.lo), width: 10, height: bsy(0) - bsy(gate.lo), fill: GATE, opacity: 0.82, rx: 2 }));
          battleSvgEls.push(h('rect', { key: 'bghi' + gi2, x: bsx(gx2) - 5, y: 0, width: 10, height: bsy(gate.hi), fill: GATE, opacity: 0.82, rx: 2 }));
          // Same aperture treatment as the play board: the opening is the target, so it
          // is drawn as an object rather than left as the gap between two bars.
          battleSvgEls.push(h('rect', { key: 'bgslot' + gi2, x: bsx(gx2) - 7, y: bsy(gate.hi), width: 14, height: Math.max(0, bsy(gate.lo) - bsy(gate.hi)), fill: GATE, opacity: 0.16, rx: 2, 'aria-hidden': 'true' }));
          [gate.lo, gate.hi].forEach(function (edge, ei2) {
            battleSvgEls.push(h('line', { key: 'bglip' + gi2 + ei2, x1: bsx(gx2) - 13, y1: bsy(edge), x2: bsx(gx2) + 13, y2: bsy(edge), stroke: GATE, strokeWidth: 2, strokeLinecap: 'round', opacity: 0.75, 'aria-hidden': 'true' }));
          });
        });
        // Current authored function preview.
        if (battlePreviewVisible) {
          battleSvgEls.push(h('polyline', {
            key: 'battle-preview', points: battlePoints(battlePreview, battleSeat, battlePreviewResult.killedAt && battlePreviewResult.killedAt.x),
            // The mark the player aims with. Its seat colour was a hard-coded neon,
            // which is 1.81:1 on the white default board — mapped for the ground now.
            fill: 'none', stroke: battleWeapon === 'phase' ? '#ffffff' : arcInkForGround(battleSeat === 0 ? '#22d3ee' : '#f472b6', THEME),
            strokeWidth: battleWeapon === 'phase' ? 4 : 3.5, strokeDasharray: battleWeapon === 'phase' ? null : '5 4', filter: GLOW
          }));
          if (battlePreviewResult.result === 'trail' && battlePreviewResult.killedAt) {
            battleSvgEls.push(h('circle', { key: 'battle-preview-collision', cx: bsx(battleGlobalX(battlePreviewResult.killedAt.x, battleSeat)), cy: bsy(battlePreviewResult.killedAt.y), r: 7, fill: '#ef4444', stroke: '#ffffff', strokeWidth: 2, 'aria-hidden': 'true' }));
          }
        } else {
          battleSvgEls.push(h('text', { key: 'battle-preview-hidden', x: BW / 2, y: 42, textAnchor: 'middle', fill: INK, opacity: 0.7, fontSize: 13, fontWeight: 800 }, battleHandoff ? 'PASS DEVICE — CONTROLS HIDDEN' : (battle.mode === 'cpu' && battleSeat === 1 ? 'CPU TRAJECTORY HIDDEN' : 'CHALLENGE AIM — PREVIEW HIDDEN')));
        }
        // Three relays per side. Each lane keeps its own forcing-certified target.
        [0, 1].forEach(function (defender) {
          for (var laneNo = 0; laneNo < 3; laneNo++) {
            var relayLevel = battleLane(laneNo, battle.arena);
            var shooter = defender === 1 ? 0 : 1;
            var relayX = battleGlobalX(relayLevel.node.x, shooter);
            var relayY = relayLevel.node.y;
            var relayOn = battle.shields[defender][laneNo];
            var selectedTarget = defender === battleDefender && laneNo === battleLaneIndex;
            if (selectedTarget) battleSvgEls.push(h('circle', { key: 'bring' + defender + '-' + laneNo, cx: bsx(relayX), cy: bsy(relayY), r: 19, fill: 'none', stroke: PAL.warn, strokeWidth: 2.5, strokeDasharray: '4 3' }));
            battleSvgEls.push(h('circle', {
              key: 'brelay' + defender + '-' + laneNo,
              cx: bsx(relayX), cy: bsy(relayY), r: 10,
              fill: relayOn ? arcLaneColor(battleArenaConfig, laneNo, THEME) : '#64748b',
              stroke: relayOn ? '#ffffff' : '#334155', strokeWidth: 2,
              opacity: relayOn ? 1 : 0.45, filter: relayOn ? GLOW : null
            }));
          }
        });
        var battleBoardLabel = battleReplay ? 'Circuit Clash ' + battleArenaConfig.title + ' replay board. ' + battleReplay.announcement + ' ' + battleReplayComparisonData.summary + ' ' + describeBoard(battleLevel) : 'Circuit Clash ' + battleArenaConfig.title + ' tactical board. ' + (battleHandoff ? 'Turn handoff pending for ' + battlePlayerLabel(battle, battleSeat) + '. Controls and preview are hidden.' : battlePlayerLabel(battle, battleSeat) + ' is aiming at the ' + battleLaneMeta[battleLaneIndex].title + '. ' + describeBoard(battleLevel)) + (battle.trailRule === 'walls' ? ' Failed opposing trails are active light walls.' : ' Trails are visual history only.');
        if (battlePreviewVisible && battlePreviewResult.result === 'trail') battleBoardLabel += ' Guided preview predicts a collision with ' + battlePlayerLabel(battle, battlePreviewResult.trailSeat) + '\'s failed trail at x ' + round1(battlePreviewResult.at) + '.';
        var battleSvg = h('svg', {
          key: 'battle-svg', className: 'arc-battle-board', viewBox: '0 0 ' + BW + ' ' + BH, width: '100%', role: 'img',
          'aria-label': battleBoardLabel,
          style: { display: 'block', maxHeight: '48vh', border: '1px solid ' + GRID, borderRadius: 12, overflow: 'hidden' }
        }, battleSvgEls);

        function battleShieldCard(seat) {
          return h('div', { key: 'shield-card-' + seat, style: { flex: 1, minWidth: 210, padding: '10px 12px', border: '1px solid ' + (seat === battleSeat ? BEAM : GRID), borderRadius: 10, background: seat === battleSeat ? 'rgba(34,211,238,0.09)' : 'rgba(148,163,184,0.06)' } },
            h('div', { key: 'name', style: { color: INK, fontSize: 13, fontWeight: 800, marginBottom: 6 } }, battlePlayerLabel(battle, seat) + (seat === battleSeat && battle.status !== 'won' ? (battleHandoff ? ' — awaiting handoff' : ' — active turn') : '')),
            h('div', { key: 'relays', style: { display: 'flex', gap: 6, flexWrap: 'wrap' } }, battleLaneMeta.map(function (meta, laneNo) {
              var active = battle.shields[seat][laneNo];
              // Same ground mapping as the board. These chips are the board's legend,
              // so a lane has to look like the same lane in both places — a neon border
              // beside a deep-teal relay reads as two different circuits.
              return h('span', { key: 'shield-' + seat + '-' + laneNo, style: { padding: '3px 7px', borderRadius: 999, border: '1px solid ' + (active ? arcLaneColor(battleArenaConfig, laneNo, THEME) : GRID), color: INK, fontSize: 11, opacity: active ? 1 : 0.55 } }, (active ? '● ' : '○ ') + meta.short + (active ? ' online' : ' offline'));
            })));
        }

        function battleParamControl(name) {
          var spec = battleLevel.params[name], value = battleParams[name];
          var display = spec.asPeriod ? periodOf(value) + ' units' : fmtVal(value, spec.step);
          if (spec.locked) return h('div', { key: 'bp-' + name, className: 'arc-battle-param', style: { marginBottom: 8, color: INK, fontSize: 12, opacity: 0.72 } }, spec.label + ': ' + display + ' (fixed)');
          // Every input below is `disabled: battleLocked` — while the match is over, or
          // it is the CPU's turn, they cannot be moved. They used to render at full
          // strength anyway, so a finished match still showed a slider that looked
          // draggable. Dim the whole control, label included, to the same 0.55 the
          // locked relay buttons and the Fire button use.
          if (spec.snapValues) return h('label', { key: 'bp-' + name, className: 'arc-battle-param arc-battle-param-snap', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(110px,180px)', gap: 10, alignItems: 'center', marginBottom: 9, color: INK, fontSize: 12, opacity: battleLocked ? 0.55 : 1 } },
            h('span', { key: 'label' }, spec.label),
            h('select', { key: 'select', value: String(value), disabled: battleLocked, onChange: function (e) { setBattleParam(name, e.target.value); }, style: { width: '100%', padding: '7px 8px', borderRadius: 8, border: '1px solid ' + GRID, background: 'var(--allo-stem-panel, #ffffff)', color: INK } }, spec.snapValues.map(function (snap) {
              return h('option', { key: 'snap-' + snap, value: String(snap) }, periodOf(snap) + ' units');
            })));
          return h('div', { key: 'bp-' + name, className: 'arc-battle-param', style: { marginBottom: 9, opacity: battleLocked ? 0.55 : 1 } },
            h('label', { key: 'label', htmlFor: 'arc-battle-' + name, style: { display: 'flex', justifyContent: 'space-between', gap: 8, color: INK, fontSize: 12, marginBottom: 4 } }, h('span', { key: 'txt' }, spec.label), h('span', { key: 'val', style: { fontWeight: 800 } }, display)),
            h('div', { key: 'inputs', className: 'arc-battle-param-inputs', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 86px', gap: 8, alignItems: 'center' } },
              h('input', { key: 'range', id: 'arc-battle-' + name, type: 'range', min: spec.min, max: spec.max, step: spec.step, value: value, disabled: battleLocked, 'aria-valuetext': spec.label + ': ' + display, onChange: function (e) { setBattleParam(name, e.target.value); }, style: { width: '100%', minHeight: 44, accentColor: BEAM } }),
              h('input', { key: 'number', type: 'number', min: spec.min, max: spec.max, step: spec.step, value: value, disabled: battleLocked, 'aria-label': spec.label + ' exact value', onChange: function (e) { setBattleParam(name, e.target.value); }, style: { width: '100%', boxSizing: 'border-box', padding: '6px 7px', borderRadius: 8, border: '1px solid ' + GRID, background: 'var(--allo-stem-panel, #ffffff)', color: INK } })));
        }

        var battleReview = battle.status === 'won' ? battleRecap(battle) : null;
        var battleReplayPanel = battleReplay ? h('section', { key: 'battle-replay', className: 'arc-battle-replay', 'aria-labelledby': 'arc-battle-replay-title', style: { margin: '10px 0', padding: '9px 10px', border: '1px solid ' + GRID, borderRadius: 9, background: 'rgba(255,255,255,0.05)' } },
          h('h3', { key: 'title', id: 'arc-battle-replay-title', style: { margin: '0 0 6px', fontSize: 13 } }, 'Shot replay'),
          h('div', { key: 'battle-replay-frame', id: 'arc-battle-replay-frame', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', style: { fontSize: 12, lineHeight: 1.45 } },
            // (was mojibake: a UTF-8 em dash that had been decoded as CP1252, so this
            // line rendered "Shot 1 of 3 aEUR" and — worse — was ANNOUNCED that way,
            // since the frame below is role=status aria-live.)
            h('div', { key: 'position', style: { fontWeight: 800 } }, 'Shot ' + battleReplay.number + ' of ' + battleReplay.total + ' — ' + battleReplay.player + ' — ' + battleReplay.laneTitle),
            h('div', { key: 'equation' }, battleReplay.equation),
            h('div', { key: 'outcome', style: { opacity: 0.82 } }, 'Result: ' + battleReplay.outcome),
            h('div', { key: 'battle-replay-comparison', role: 'note', style: { marginTop: 8, padding: '7px 8px', borderLeft: '3px dashed #94a3b8', background: 'rgba(148,163,184,0.08)' } },
              h('div', { key: 'title', style: { fontWeight: 800 } }, battleReplayComparisonData.comparable ? 'Compared with shot ' + battleReplayComparisonData.previousNumber : 'Revision comparison'),
              battleReplayComparisonData.comparable
                ? (battleReplayComparisonData.changes.length
                  ? h('ul', { key: 'changes', style: { margin: '4px 0', paddingLeft: 20 } }, battleReplayComparisonData.changes.map(function (change) { return h('li', { key: 'change-' + change.name }, change.text); }))
                  : h('p', { key: 'unchanged', style: { margin: '4px 0' } }, 'Equation parameters were unchanged.'))
                : h('p', { key: 'first', style: { margin: '4px 0' } }, battleReplayComparisonData.summary),
              battleReplayComparisonData.comparable ? h('p', { key: 'comparison-outcome', style: { margin: '4px 0 0', opacity: 0.82 } }, battleReplayComparisonData.outcomeText) : null)),
          h('div', { key: 'controls', role: 'group', 'aria-label': __alloT('stem.arccity.shot_replay_navigation','Shot replay navigation'), style: { display: 'flex', gap: 8, marginTop: 8 } },
            h('button', { key: 'battle-replay-prev', type: 'button', disabled: battleReplay.index === 0, 'aria-controls': 'arc-battle-replay-frame', onClick: function () { setBattleReplay(battleReplay.index - 1); }, style: { padding: '6px 9px', borderRadius: 8, border: '1px solid ' + GRID, background: 'transparent', color: INK, opacity: battleReplay.index === 0 ? 0.5 : 1 } }, 'Previous shot'),
            h('button', { key: 'battle-replay-next', type: 'button', disabled: battleReplay.index === battleReplay.total - 1, 'aria-controls': 'arc-battle-replay-frame', onClick: function () { setBattleReplay(battleReplay.index + 1); }, style: { padding: '6px 9px', borderRadius: 8, border: '1px solid ' + GRID, background: 'transparent', color: INK, opacity: battleReplay.index === battleReplay.total - 1 ? 0.5 : 1 } }, 'Next shot'))
        ) : null;

        var battleRecapPanel = battleReview ? h('section', { key: 'battle-recap', 'aria-labelledby': 'arc-battle-recap-title', style: { marginTop: 14, padding: '12px 14px', border: '1px solid ' + NODE_ON, borderRadius: 10, background: 'rgba(52,211,153,0.08)', color: INK } },
          h('h2', { key: 'title', id: 'arc-battle-recap-title', style: { margin: '0 0 6px', fontSize: 16 } }, 'Post-match analysis'),
          h('p', { key: 'summary', style: { margin: '0 0 8px', fontSize: 12, lineHeight: 1.45 } }, battleReview.winnerLabel + ' won ' + battleReview.arenaTitle + ' after ' + battleReview.totalShots + ' total shots.'),
          h('div', { key: 'players', style: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 } }, battleReview.players.map(function (player) {
            return h('span', { key: 'recap-player-' + player.seat, style: { padding: '4px 7px', border: '1px solid ' + GRID, borderRadius: 999, fontSize: 11 } }, player.label + ': ' + player.captures + '/' + player.shots + ' captures (' + player.accuracy + '%)');
          })),
          battleReview.hardestLaneTitle ? h('p', { key: 'hardest', style: { margin: '0 0 8px', fontSize: 12 } }, 'Most difficult circuit: ' + battleReview.hardestLaneTitle + '.') : h('p', { key: 'hardest', style: { margin: '0 0 8px', fontSize: 12 } }, 'No missed trajectories were recorded.'),
          battleReplayPanel,
          h('h3', { key: 'recent-title', style: { margin: '8px 0 5px', fontSize: 13 } }, 'Recent function shots'),
          battleReview.recent.length ? h('ol', { key: 'battle-recap-shots', style: { margin: 0, paddingLeft: 22, fontSize: 11, lineHeight: 1.45 } }, battleReview.recent.map(function (shot, shotIndex) {
            return h('li', { key: 'recap-shot-' + shotIndex, style: { marginBottom: 6 } },
              h('div', { key: 'who', style: { fontWeight: 800 } }, shot.player + ' — ' + shot.laneTitle),
              h('div', { key: 'equation' }, shot.equation),
              h('div', { key: 'outcome', style: { opacity: 0.82 } }, 'Result: ' + shot.outcome));
          })) : h('p', { key: 'no-shots', style: { fontSize: 12 } }, 'No shot history is available.'),
          h('div', { key: 'recap-next', role: 'note', style: { marginTop: 8, padding: '7px 9px', borderRadius: 8, background: 'rgba(34,211,238,0.09)', fontSize: 12 } }, 'Next step: ' + battleReview.recommendation)
        ) : null;


        var battleSetupSummary = (battle.mode === 'cpu' ? 'Solo vs CPU' : 'Two-player hot-seat') + ' / ' + battleArenaConfig.title + ' / ' + (battle.assist === 'challenge' ? 'Predict then fire' : 'Guided preview') + ' / ' + (battle.mode === 'cpu' ? (battle.cpuLevel === 'practice' ? 'Practice probe' : 'Standard solver') : (battle.trailRule === 'walls' ? 'Trail walls' : 'Visual trails')) + (S.battle3d ? ' / 3D on' : ' / tactical view');
        var battlePanel = h('div', { key: 'battle-panel', className: 'arc-battle-panel' },
          h('div', {
            key: 'battle-intro',
            style: {
              padding: '12px 14px', borderRadius: 12, border: '1px solid ' + BEAM,
              background: THEME === 'contrast' ? '#000000' : (THEME === 'dark' ? 'linear-gradient(135deg, rgba(14,22,48,0.92), rgba(34,211,238,0.12))' : 'rgba(14,116,144,0.06)'),
              color: INK, marginBottom: 12
            }
          },
            h('div', { key: 'bt-top', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' } },
              h('div', { key: 'title', style: { fontSize: 17, fontWeight: 900 } }, '⚔️ Circuit Clash'),
              h('div', { key: 'bt-pills', style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
                h('span', { key: 'bp-arena', className: 'arc-telemetry-pill', style: { background: pillBg, color: INK, border: '1px solid ' + GRID } }, battleArenaConfig.title),
                h('span', { key: 'bp-round', className: 'arc-telemetry-pill', style: { background: pillBg, color: BEAM_INK, border: '1px solid ' + BEAM } }, 'Round ' + battle.round)
              )
            ),
            h('div', { key: 'copy', style: { fontSize: 12, lineHeight: 1.45, opacity: 0.85, marginTop: 4 } }, 'Turn-based neon function battle. Capture all three opposing relays. Every shot leaves a light trail; there is no timer.')),
          h('details', { key: 'battle-help', style: { marginBottom: 10, padding: '7px 10px', border: '1px solid ' + GRID, borderRadius: 8, color: INK, fontSize: 12 } },
            // Padding, not display:flex — see the badge legend and Match options: a flex
            // <summary> loses its disclosure triangle.
            h('summary', { key: 'summary', style: { cursor: 'pointer', fontWeight: 800, padding: '5px 0' } }, 'How to play Circuit Clash'),
            h('ul', { key: 'steps', style: { margin: '7px 0 2px', paddingLeft: 20, lineHeight: 1.45 } },
              h('li', { key: 'goal' }, 'Capture all three opposing relays by authoring a function that clears its circuit.'),
              h('li', { key: 'turns' }, 'Choose a relay, adjust the equation, and fire. Every valid shot ends the turn.'),
              h('li', { key: 'aim' }, 'Guided Preview shows the trajectory; Predict Then Fire keeps it hidden until the shot.'),
              h('li', { key: 'handoff' }, 'In hot-seat play, pass the device when prompted. The next player confirms before controls reappear.'),
              h('li', { key: 'trail-walls' }, 'Optional Trail Walls make failed opposing trails block later beams in that circuit. Change the curve to route around them.'),
              h('li', { key: 'phase-pulse' }, 'Each Trail Walls player gets one Phase Pulse. It passes through light trails, but walls, gates, and the target still use the authored function.'))),

          h('details', { key: 'battle-options', className: 'arc-battle-options', style: { marginBottom: 10, padding: '5px 10px 9px', border: '1px solid ' + GRID, borderRadius: 9, color: INK } },
            h('summary', { key: 'battle-options-summary', 'aria-label': 'Match options. Current setup: ' + battleSetupSummary }, 'Match options'),
            h('div', { key: 'current-setup', className: 'arc-battle-secondary', style: { margin: '0 0 9px', opacity: 0.78 } }, 'Current setup: ' + battleSetupSummary),
          h('div', { key: 'battle-mode', className: 'arc-battle-option-group', role: 'group', 'aria-label': __alloT('stem.arccity.battle_opponent','Battle opponent'), style: { display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 10 } },
            h('button', { key: 'cpu', type: 'button', 'aria-pressed': battle.mode === 'cpu', onClick: function () { setBattleMode('cpu'); }, style: { padding: '6px 10px', borderRadius: 8, border: '1px solid ' + (battle.mode === 'cpu' ? BEAM : GRID), background: battle.mode === 'cpu' ? 'rgba(34,211,238,0.14)' : 'transparent', color: INK, fontWeight: 700 } }, 'Solo vs CPU'),
            h('button', { key: 'hotseat', type: 'button', 'aria-pressed': battle.mode === 'hotseat', onClick: function () { setBattleMode('hotseat'); }, style: { padding: '6px 10px', borderRadius: 8, border: '1px solid ' + (battle.mode === 'hotseat' ? BEAM : GRID), background: battle.mode === 'hotseat' ? 'rgba(34,211,238,0.14)' : 'transparent', color: INK, fontWeight: 700 } }, 'Two-player hot-seat'),
            h('button', { key: 'toggle-3d', type: 'button', 'aria-pressed': !!S.battle3d, onClick: toggleBattle3D, style: { marginLeft: 'auto', padding: '6px 10px', borderRadius: 8, border: '1px solid ' + GRID, background: S.battle3d ? 'rgba(244,114,182,0.13)' : 'transparent', color: INK, fontWeight: 700 } }, S.battle3d ? 'Hide 3D arena' : 'Show 3D arena')),
          h('div', { key: 'battle-arena', className: 'arc-battle-option-group', role: 'group', 'aria-label': __alloT('stem.arccity.battle_arena','Battle arena'), style: { display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap', marginBottom: 5 } },
            h('span', { key: 'label', style: { color: INK, fontSize: 12, fontWeight: 800 } }, 'Arena:'),
            Object.keys(BATTLE_ARENAS).map(function (arenaId) {
              var arenaOption = BATTLE_ARENAS[arenaId], active = battle.arena === arenaId;
              return h('button', { key: 'battle-arena-' + arenaId, type: 'button', 'aria-pressed': active, onClick: function () { setBattleArena(arenaId); }, style: { padding: '5px 9px', borderRadius: 8, border: '1px solid ' + (active ? '#a78bfa' : GRID), background: active ? 'rgba(167,139,250,0.14)' : 'transparent', color: INK } }, arenaOption.title);
            })),
          h('div', { key: 'battle-arena-blurb', style: { color: INK, fontSize: 11, opacity: 0.72, marginBottom: 8 } }, battleArenaConfig.blurb),
          h('div', { key: 'battle-assist', className: 'arc-battle-option-group', role: 'group', 'aria-label': __alloT('stem.arccity.trajectory_preview_rule','Trajectory preview rule'), style: { display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap', marginBottom: 8 } },
            h('span', { key: 'label', style: { color: INK, fontSize: 12, fontWeight: 800 } }, 'Aim rule:'),
            h('button', { key: 'battle-assist-guided', type: 'button', 'aria-pressed': battle.assist === 'guided', onClick: function () { setBattleAssist('guided'); }, style: { padding: '5px 9px', borderRadius: 8, border: '1px solid ' + (battle.assist === 'guided' ? BEAM : GRID), background: battle.assist === 'guided' ? 'rgba(34,211,238,0.14)' : 'transparent', color: INK } }, 'Guided preview'),
            h('button', { key: 'battle-assist-challenge', type: 'button', 'aria-pressed': battle.assist === 'challenge', onClick: function () { setBattleAssist('challenge'); }, style: { padding: '5px 9px', borderRadius: 8, border: '1px solid ' + (battle.assist === 'challenge' ? '#facc15' : GRID), background: battle.assist === 'challenge' ? 'rgba(250,204,21,0.12)' : 'transparent', color: INK } }, 'Predict then fire')),
          battle.mode === 'hotseat' ? h('div', { key: 'battle-trail-rule', className: 'arc-battle-option-group', role: 'group', 'aria-label': __alloT('stem.arccity.persistent_trail_collision_rule','Persistent trail collision rule'), style: { display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap', marginBottom: 8 } },
            h('span', { key: 'label', style: { color: INK, fontSize: 12, fontWeight: 800 } }, 'Trail rule:'),
            h('button', { key: 'battle-trails-visual', type: 'button', 'aria-pressed': battle.trailRule === 'visual', onClick: function () { setBattleTrailRule('visual'); }, style: { padding: '5px 9px', borderRadius: 8, border: '1px solid ' + (battle.trailRule === 'visual' ? BEAM : GRID), background: battle.trailRule === 'visual' ? 'rgba(34,211,238,0.14)' : 'transparent', color: INK } }, 'Visual only'),
            h('button', { key: 'battle-trails-walls', type: 'button', 'aria-pressed': battle.trailRule === 'walls', onClick: function () { setBattleTrailRule('walls'); }, style: { padding: '5px 9px', borderRadius: 8, border: '1px solid ' + (battle.trailRule === 'walls' ? '#ef4444' : GRID), background: battle.trailRule === 'walls' ? 'rgba(239,68,68,0.12)' : 'transparent', color: INK } }, 'Trail walls'),
            h('span', { key: 'note', style: { color: INK, fontSize: 11, opacity: 0.72 } }, battle.trailRule === 'walls' ? 'Failed opposing trails block later shots.' : 'Trails show history without blocking.')) : null,
          battle.mode === 'cpu' ? h('div', { key: 'battle-cpu-level', className: 'arc-battle-option-group', role: 'group', 'aria-label': __alloT('stem.arccity.cpu_strategy','CPU strategy'), style: { display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap', marginBottom: 10 } },
            h('span', { key: 'label', style: { color: INK, fontSize: 12, fontWeight: 800 } }, 'CPU strategy:'),
            h('button', { key: 'cpu-level-practice', type: 'button', 'aria-pressed': battle.cpuLevel === 'practice', onClick: function () { setBattleCpuLevel('practice'); }, style: { padding: '5px 9px', borderRadius: 8, border: '1px solid ' + (battle.cpuLevel === 'practice' ? '#f472b6' : GRID), background: battle.cpuLevel === 'practice' ? 'rgba(244,114,182,0.13)' : 'transparent', color: INK } }, 'Practice probe'),
            h('button', { key: 'cpu-level-standard', type: 'button', 'aria-pressed': battle.cpuLevel === 'standard', onClick: function () { setBattleCpuLevel('standard'); }, style: { padding: '5px 9px', borderRadius: 8, border: '1px solid ' + (battle.cpuLevel === 'standard' ? '#f472b6' : GRID), background: battle.cpuLevel === 'standard' ? 'rgba(244,114,182,0.13)' : 'transparent', color: INK } }, 'Standard solver')) : null),
          h('div', { key: 'score', className: 'arc-battle-score', style: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 7 } }, battleShieldCard(0), battleShieldCard(1)),
          h('div', { key: 'battle-stats', className: 'arc-battle-secondary', 'aria-label': __alloT('stem.arccity.match_statistics','Match statistics'), style: { display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 10, color: INK, fontSize: 11, opacity: 0.82 } }, [0, 1].map(function (seat) {
            var stat = battle.stats[seat], accuracy = stat.shots ? Math.round(stat.captures / stat.shots * 100) : 0;
            return h('span', { key: 'battle-stat-' + seat }, battlePlayerLabel(battle, seat) + ': ' + stat.captures + ' captures / ' + stat.shots + ' shots (' + accuracy + '%)');
          })),
          S.battle3d ? h(ArcCityBattle3D, { key: 'battle3d-' + battle.arena + '-' + THEME, React: React, battle: battle, theme: THEME }) : null,
          battleSvg,
          h('div', { key: 'turn', role: 'status', style: { margin: '10px 0', padding: '8px 10px', borderRadius: 8, background: battle.status === 'won' ? 'rgba(52,211,153,0.14)' : (battleHandoff ? 'rgba(250,204,21,0.11)' : 'rgba(148,163,184,0.09)'), color: INK, fontWeight: 800, fontSize: 13 } }, battle.status === 'won' ? battlePlayerLabel(battle, battle.winner) + ' won in round ' + battle.round + '.' : (battleHandoff ? 'Pass the device to ' + battlePlayerLabel(battle, battleSeat) + '. Controls remain hidden until they confirm.' : 'Round ' + battle.round + ' — ' + battlePlayerLabel(battle, battleSeat) + ' turn')),
          h('div', { key: 'lane-group', className: 'arc-battle-lanes', role: 'group', 'aria-label': __alloT('stem.arccity.target_circuit','Target circuit'), style: { display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 12 } }, battleLaneMeta.map(function (meta, laneNo) {
            var selected = laneNo === battleLaneIndex, available = battle.shields[battleDefender][laneNo];
            return h('button', { key: 'lane-' + laneNo, type: 'button', disabled: battleLocked || !available, 'aria-pressed': selected, onClick: function () { setBattleLane(laneNo); }, style: { padding: '7px 10px', borderRadius: 8, border: '1px solid ' + (selected ? meta.color : GRID), background: selected ? 'rgba(34,211,238,0.11)' : 'transparent', color: INK, opacity: !available ? 0.48 : (battleLocked ? 0.55 : 1), fontWeight: selected ? 800 : 600, cursor: battleLocked || !available ? 'not-allowed' : 'pointer' } }, meta.short + (available ? ' relay' : ' captured'));
          })),
          !battleHandoff && battle.trailRule === 'walls' && battle.status !== 'won' ? h('div', { key: 'battle-weapon', className: 'arc-battle-loadout', role: 'group', 'aria-label': __alloT('stem.arccity.shot_loadout','Shot loadout'), style: { display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap', marginBottom: 10 } },
            h('span', { key: 'label', style: { color: INK, fontSize: 12, fontWeight: 800 } }, 'Loadout:'),
            h('button', { key: 'battle-weapon-standard', type: 'button', 'aria-pressed': battleWeapon === 'standard', onClick: function () { setBattleWeapon('standard'); }, style: { padding: '6px 9px', borderRadius: 8, border: '1px solid ' + (battleWeapon === 'standard' ? BEAM : GRID), background: battleWeapon === 'standard' ? 'rgba(34,211,238,0.14)' : 'transparent', color: INK } }, 'Standard trail'),
            h('button', { key: 'battle-weapon-phase', type: 'button', disabled: battle.phaseCharges[battleSeat] < 1, 'aria-pressed': battleWeapon === 'phase', onClick: function () { setBattleWeapon('phase'); }, style: { padding: '6px 9px', borderRadius: 8, border: '1px solid ' + (battleWeapon === 'phase' ? '#ffffff' : GRID), background: battleWeapon === 'phase' ? 'rgba(255,255,255,0.14)' : 'transparent', color: INK, opacity: battle.phaseCharges[battleSeat] > 0 ? 1 : 0.5 } }, 'Phase pulse (' + battle.phaseCharges[battleSeat] + ')'),
            h('span', { key: 'note', style: { color: INK, fontSize: 11, opacity: 0.72 } }, battleWeapon === 'phase' ? 'Ignores light trails; circuit geometry still applies.' : 'Persistent trails can collide.')) : null,
          battleHandoff ? h('div', { key: 'battle-handoff-card', role: 'status', style: { padding: '12px 14px', borderRadius: 10, border: '1px solid ' + PAL.warn, background: 'rgba(250,204,21,0.08)', color: INK, fontSize: 13, fontWeight: 800, textAlign: 'center' } }, 'Pass the device. Equation controls and trajectory are hidden for ' + battlePlayerLabel(battle, battleSeat) + '.') : h('div', { key: 'battle-equation', 'aria-label': describeEquation(battleLevel, battleParams), style: { color: INK, fontSize: 13, fontWeight: 700, marginBottom: 10 } }, battleLaneMeta[battleLaneIndex].title + ' — ' + describeEquation(battleLevel, battleParams)),
          battleHandoff ? null : h('div', { key: 'battle-params', className: 'arc-battle-params' }, battleLevel.paramOrder.map(battleParamControl)),
          h('div', { key: 'battle-actions', className: 'arc-battle-actions', style: { display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 } },
            battleHandoff
              ? h('button', { key: 'battle-begin-turn', type: 'button', autoFocus: true, onClick: beginBattleTurn, style: { flex: 1, padding: '11px 14px', border: 'none', borderRadius: 10, background: '#facc15', color: '#111827', fontWeight: 900 } }, 'Start ' + battlePlayerLabel(battle, battleSeat) + ' turn')
              : (battle.mode === 'cpu' && battleSeat === 1 && battle.status !== 'won'
                ? h('button', { key: 'cpu-turn', type: 'button', onClick: runBattleCpu, style: { flex: 1, padding: '10px 14px', border: 'none', borderRadius: 10, background: '#f472b6', color: '#111827', fontWeight: 900 } }, 'Run CPU turn')
                : h('button', { key: 'battle-fire', type: 'button', disabled: battle.status === 'won', onClick: fireBattle, style: { flex: 1, padding: '10px 14px', border: 'none', borderRadius: 10, background: battleWeapon === 'phase' ? '#ffffff' : BEAM, color: battleWeapon === 'phase' ? '#111827' : PAL.btnText, fontWeight: 900, opacity: battle.status === 'won' ? 0.55 : 1 } }, battleWeapon === 'phase' ? 'Fire phase pulse' : 'Fire function trail')),
            h('button', { key: 'battle-reset', type: 'button', onClick: resetBattle, style: resetBtnStyle }, battle.status === 'won' ? 'Rematch' : 'Reset match')),
          h('div', { key: 'preview-readout', className: 'arc-battle-secondary', style: { marginTop: 9, color: battlePreviewVisible && battlePreviewResult.result === 'hit' ? NODE_ON : PAL.warn, fontSize: 12 } }, battle.status === 'won' ? 'Match complete. Choose Rematch to keep these rules.' : (battleHandoff ? 'Hot-seat handoff pending. No equation or trajectory is visible.' : (battle.mode === 'cpu' && battleSeat === 1 ? 'CPU controls and trajectory are hidden. Run the CPU turn when ready.' : (battlePreviewVisible ? 'Prediction: ' + describeResult(battleLevel, battlePreviewResult, 1) : 'Challenge aim: trajectory and result stay hidden until Fire.')))),
          battleRecapPanel,
          h('h3', { key: 'log-title', style: { color: INK, fontSize: 14, margin: '14px 0 5px' } }, 'Battle log'),
          h('ol', { key: 'battle-log', 'aria-label': __alloT('stem.arccity.circuit_clash_battle_log_newest_first','Circuit Clash battle log, newest first'), style: { margin: 0, paddingLeft: 22, color: INK, fontSize: 12, lineHeight: 1.5 } }, battle.log.map(function (entry, logIndex) { return h('li', { key: 'blog-' + battle.shots + '-' + logIndex }, entry); })));

        // Compact Active Level Mission Brief above the live tactical SVG board
        var activeMissionStrip = (gauntlet && gauntlet.empty) ? null : h('div', {
          key: 'missionstrip', className: 'arc-mission-strip',
          style: { background: THEME === 'contrast' ? '#000000' : (THEME === 'dark' ? 'rgba(15,23,42,0.72)' : '#f8fafc') }
        },
          h('div', { key: 'ms-left', style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } },
            h('span', { key: 'ms-title', style: { fontSize: 13, fontWeight: 900, color: INK } }, level.title),
            h('span', { key: 'ms-fam', className: 'arc-telemetry-pill', style: { background: THEME === 'contrast' ? '#000000' : 'rgba(34,211,238,0.12)', color: BEAM_INK, border: '1px solid ' + BEAM } },
              familyTagOf(level.family, level.goal) || level.family)
          ),
          h('div', { key: 'ms-right', style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: 11, fontWeight: 700, color: INK, opacity: 0.85 } },
            isMatch
              ? h('span', { key: 'ms-match' }, '🎯 ' + t('arccity.goal_match_chip', 'Match target curve'))
              : h('span', { key: 'ms-target' }, '🎯 (' + level.node.x + ', ' + level.node.y + ')'),
            (level.gates && level.gates.length) ? h('span', { key: 'ms-gates' }, '· ' + level.gates.length + ' ' + (level.gates.length === 1 ? t('arccity.gate_one', 'gate') : t('arccity.gate_many', 'gates'))) : null,
            (level.walls && level.walls.length) ? h('span', { key: 'ms-walls' }, '· ' + level.walls.length + ' ' + (level.walls.length === 1 ? t('arccity.wall_one', 'wall') : t('arccity.wall_many', 'walls'))) : null
          )
        );

        var body = view === 'teacher'
          ? teacherPanel
          : (view === 'battle'
            ? battlePanel
            : ((gauntlet && gauntlet.empty)
              ? h('div', { key: 'game' }, introCard, levelBar, progressBar, gauntletBanner) // no board until families are solved
              // Two columns on a wide viewport (stylesheet-driven; a single column
              // below 900px keeps the original top-to-bottom reading order, which is
              // also the DOM/tab order — so nothing about keyboard or SR play changes).
              : h('div', { key: 'game' }, introCard, levelBar, progressBar, gauntletBanner,
                h('div', { key: 'playgrid', className: 'arc-play-grid' },
                  h('div', { key: 'boardcol', className: 'arc-board-col' }, (gauntlet ? gauntletTierLock : tierBar), activeMissionStrip, svg, city3dEl, boardLegend),
                  h('div', { key: 'ctlcol', className: 'arc-ctl-col' }, controls, gauntletNav, badgeStrip)),
                h(ArcCityThrustCanvas, { key: 'arccity-thrust-lab', React: React, isDark: THEME === 'dark', isContrast: THEME === 'contrast', reduceMotion: calm || !!(ctx && ctx.reduceMotion), announceToSR: ctx && ctx.announceToSR }))));

        // ── Tool-scoped shortcuts (§8.1). Bound to the root element rather than to
        // `window`, so there is no global listener to leak and no interference with
        // the rest of the page — they fire only while focus is inside Arc City.
        // Typing targets and the arrow-key sliders keep their own handling.
        function onRootKey(e) {
          if (!e || e.altKey || e.ctrlKey || e.metaKey) return;
          var tgt = e.target || {};
          var tag = (tgt.tagName || '').toUpperCase();
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tgt.isContentEditable) return;
          var k = (e.key || '').toLowerCase();
          if (k === 'f') { e.preventDefault(); fire(); }
          else if (k === 'r') { e.preventDefault(); resetLevel(); }
          else if (k === 'c') { e.preventDefault(); toggleCalm(); }
          else if (k === '?' || k === '/') { e.preventDefault(); toggleKeys(); }
          else if (k === 'b') { e.preventDefault(); announceArc(ctx, describeBoard(level)); }
          else if (k === 'h') {
            e.preventDefault();
            // Never a shortcut to a tip you have not earned: below the miss threshold
            // it says why rather than silently doing nothing.
            if (hintDue) openHint();
            else announceArc(ctx, t('arccity.hint_not_yet', 'No tip yet — take a few more tries first, then press H.'));
          } else if (k === '1' || k === '2' || k === '3') {
            // Tier is locked in the Gauntlet (it is the proving ground), so the key is
            // inert there rather than quietly overriding the lock.
            if (gauntlet) { e.preventDefault(); announceArc(ctx, t('arccity.tier_locked_key', 'The Gauntlet locks the tier — the preview stays hidden until you fire.')); }
            else { e.preventDefault(); setTier(TIERS[Number(k) - 1]); }
          }
        }

        var exportArcCitySheetHtml = function () {
          var esc = function (s) {
            return String(s == null ? '' : s)
              .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
          };
          var lvlKeys = Object.keys(byLevel || {});
          var solvedCount = lvlKeys.filter(function (k) { return byLevel[k] && byLevel[k].solved; }).length;
          var indepCount = lvlKeys.filter(function (k) { return byLevel[k] && byLevel[k].solved && byLevel[k].independent; }).length;
          var badgeCount = Array.isArray(S.badges) ? S.badges.length : 0;
          var lvlId = (level && level.id) ? String(level.id) : String(S.levelId || 'L1');
          var lvlTitle = (level && level.title) ? String(level.title) : '';
          var lvlFamily = (level && level.family) ? String(level.family) : 'linear';
          var targetStr = (level && level.node && typeof level.node.x === 'number' && typeof level.node.y === 'number')
            ? '(' + level.node.x + ', ' + level.node.y + ')'
            : 'Match target function curve';
          var metaRows = [
            ['Active View', String(view || 'play')],
            ['Active Level', lvlTitle ? (lvlId + ' \u2014 ' + lvlTitle) : lvlId],
            ['Function Family', lvlFamily],
            ['Scaffolding Tier', String(tier || 'practice')],
            ['Target Node', targetStr],
            ['Progress Telemetry', String(solvedCount) + ' solved (' + String(indepCount) + ' independent) \u00B7 ' + String(badgeCount) + ' badges']
          ].map(function (r) {
            return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>';
          }).join('');
          var html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
            '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; object-src \'none\'">' +
            '<meta name="referrer" content="no-referrer"><title>Arc City Function Graphing Lab Sheet</title>' +
            '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:780px;margin:24px auto;padding:0 16px;color:#0f172a;line-height:1.5;}h1{color:#86198f;margin:0 0 6px;}h2{color:#a21caf;margin:18px 0 6px;font-size:16px;}.idbar{display:flex;flex-wrap:wrap;gap:14px;border:1px solid #cbd5e1;border-radius:8px;padding:10px 12px;margin:12px 0;font-size:13px;}table{width:100%;border-collapse:collapse;margin:12px 0;}th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left;vertical-align:top;}th{background:#fdf4ff;}.box{border:1.5px solid #c026d3;border-radius:8px;padding:12px;background:#fdf4ff;margin-top:14px;}@media print{body{margin:0;}}@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important;}}@media (forced-colors: active){.box,.idbar,th,td{border-color:CanvasText;}}</style></head><body><main>' +
            '<h1>AlloFlow Arc City: Function Graphing Lab Sheet</h1>' +
            '<p>Zero-PII printable offline algebra &amp; graphing lab sheet \u00B7 Function families, parameter transformations, and trajectory clearance.</p>' +
            '<div class="idbar"><span><strong>Name:</strong> ________________________</span><span><strong>Date:</strong> ______________</span><span><strong>Class:</strong> ______________</span></div>' +
            '<table><tbody>' + metaRows + '</tbody></table>' +
            '<h2>Function Family Reference</h2><table><thead><tr><th>Family</th><th>Standard Form &amp; Role of Parameters</th></tr></thead><tbody>' +
            '<tr><td><strong>Linear</strong></td><td>y = m x + b (m controls slope/rate of change; b shifts the y-intercept)</td></tr>' +
            '<tr><td><strong>Quadratic</strong></td><td>y = a(x \u2212 h)\u00B2 + k (a sets width &amp; concavity; (h, k) is the vertex)</td></tr>' +
            '<tr><td><strong>Absolute Value</strong></td><td>y = a|x \u2212 h| + k (V-shaped bounce with vertex at (h, k))</td></tr>' +
            '<tr><td><strong>Periodic / Growth</strong></td><td>Sine y = a sin(b(x \u2212 c)) + k; Exponential y = a e^(bx) + k; Log y = a ln(x + c) + k</td></tr>' +
            '</tbody></table>' +
            '<div class="box"><strong>Student Algebraic Reasoning Reflection</strong>' +
            '<p>1. Record the equation you tested on this Arc City level and explain how changing one parameter moved the curve:<br>________________________________________________________________________</p>' +
            '<p>2. How did you verify that your curve clears every gate/wall while reaching the target node?<br>________________________________________________________________________</p></div>' +
            '</main></body></html>';
          try {
            var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'alloflow-arccity-lab-sheet.html';
            a.rel = 'noopener noreferrer';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1200);
            var srMsg = t('arccity.sr_sheet_exported', 'Exported printable zero-PII Arc City Lab Sheet (.html).');
            if (typeof ctx.announceToSR === 'function') ctx.announceToSR(srMsg);
            if (typeof ctx.addToast === 'function') ctx.addToast(t('arccity.toast_sheet_exported', 'Arc City Lab Sheet (.html) downloaded'), 'success');
          } catch (_) {}
        };

        return h('div', {
          id: 'allo-arccity-root', className: 'arc-city-root' + (calm ? ' arc-calm' : ''),
          onKeyDown: (view === 'play' && controls) ? onRootKey : null,
          // ★ OWN GROUND. The root declared INK (which resolves LIGHT in dark
          // theme) and painted no background, and stem_lab renders every tool on
          // a WHITE card in BOTH themes — so any text not inside one of the
          // painted panels was light ink on white. Uses the same stem token the
          // rest of the file reads. Uses the tool's own THEME rather than
          // var(--allo-stem-canvas) so the value is verifiable in the harness;
          // the literals match app_styles' canvas token per theme.
          style: { padding: 16, maxWidth: view === 'play' ? 1180 : 760, margin: '0 auto', color: INK, background: THEME === 'contrast' ? '#000000' : (THEME === 'dark' ? '#0f172a' : 'transparent'), borderRadius: 14 }
        }, header, viewToggle, h('div', { id: 'arccity-panel-' + view, role: 'tabpanel', 'aria-labelledby': 'arccity-tab-' + view }, body), h(ArcCitySheetExportBar, {
          React: React,
          isDark: THEME === 'dark',
          isContrast: THEME === 'contrast',
          onExport: exportArcCitySheetHtml,
          ariaLabel: t('arccity.export_lab_sheet_aria', 'Export printable zero-PII Arc City Lab Sheet HTML'),
          label: '\uD83D\uDDA8\uFE0F ' + t('arccity.export_lab_sheet', 'Lab Sheet (.html)')
        }));

      } catch (e) {
        var _errTheme = arcTheme();
        return h('div', { style: { padding: 16, color: (_errTheme === 'dark' || _errTheme === 'contrast') ? '#fca5a5' : '#b91c1c', fontSize: 14 } },
          'Arc City could not render: ' + (e && e.message ? e.message : String(e)));
      }
    }
  });

})();
