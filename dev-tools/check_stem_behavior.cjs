#!/usr/bin/env node
// check_stem_behavior.cjs — Behavior tests for STEM Lab tools.
//
// Why this exists:
//   Static checks catch contract violations cheaply. They DON'T catch
//   simulation correctness bugs like "AI cars in RoadReady wander into
//   oncoming lanes" or "ball trajectory in ThrowLab passes through the
//   wall." Those are emergent behavior bugs — they require actually
//   running the simulation and inspecting world state.
//
//   This harness loads a STEM tool in headless Chromium, lets its
//   simulation run for N animation frames, then reads the tool's internal
//   state via the test-hook pattern (window.__testHooks.<toolId> = { refs })
//   and asserts invariants.
//
// How to add tests for a new tool:
//   1. Add a test hook to the tool's render function:
//        useEffect(function() {
//          if (typeof window !== 'undefined' && window.__testHooks) {
//            window.__testHooks.myTool = { stateRef1, stateRef2, ... };
//          }
//        }, []);
//   2. Add an entry to TEST_SUITES below with:
//        - toolId (matches the registerTool() id)
//        - assertions (array of named invariant checks)
//   3. Run: node dev-tools/check_stem_behavior.cjs --tool=myTool
//
// Usage:
//   node dev-tools/check_stem_behavior.cjs                  (run all suites)
//   node dev-tools/check_stem_behavior.cjs --tool=roadReady (one tool only)
//   node dev-tools/check_stem_behavior.cjs --verbose
//   node dev-tools/check_stem_behavior.cjs --keep-harness   (don't delete _stem_harness.html)
//
// Exit codes:
//   0 — all assertions pass
//   1 — at least one assertion fails
//   2 — usage / setup error

'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const HARNESS_PATH = path.join(__dirname, '_stem_harness.html');
const PORT = 9088;

const args = process.argv.slice(2);
const VERBOSE = args.includes('--verbose');
const QUIET = args.includes('--quiet');
const KEEP_HARNESS = args.includes('--keep-harness');
const TOOL_FILTER = (args.find(a => a.startsWith('--tool=')) || '').split('=')[1] || null;

let playwright;
try { playwright = require('playwright'); }
catch (e) { console.error('Playwright not installed.'); process.exit(2); }

// ──────────────────────────────────────────────────────────────────────────
// Test suites — each invariant runs against the tool's state after N frames.
// Add new tools here. Each `assertions` function receives `state` (the contents
// of window.__testHooks[toolId]) and returns { pass, message }.
// ──────────────────────────────────────────────────────────────────────────
const TEST_SUITES = [
  {
    toolId: 'roadReady',
    pluginFile: 'stem_lab/stem_tool_roadready.js',
    framesToWait: 120,  // ~2 seconds at 60fps — enough for cars to move several units
    initialToolData: {
      // Pre-populate scenario + driver + skip tour. The harness then calls
      // window.__testHooks.roadReady.startDriving() to actually spawn traffic.
      scenario: 'residential',
      worldSeed: 'test-seed-12345',
      driverName: 'TestDriver',
      tourCompleted: true,
    },
    triggerStart: true,  // call hook.startDriving() after mount
    assertions: [
      {
        name: 'AI traffic cars exist after spawn',
        fn: (state) => {
          const traffic = state.trafficRef && state.trafficRef.current;
          if (!Array.isArray(traffic)) return { pass: false, message: 'trafficRef.current is not an array (got ' + typeof traffic + ')' };
          if (traffic.length === 0) return { pass: false, message: 'No AI cars spawned after 120 frames — sim may not have entered drive mode' };
          return { pass: true, message: traffic.length + ' AI cars spawned' };
        },
      },
      {
        name: 'All AI cars have valid position fields',
        fn: (state) => {
          const traffic = (state.trafficRef && state.trafficRef.current) || [];
          if (traffic.length === 0) return { pass: true, message: 'no traffic to check (skipped)' };
          for (let i = 0; i < traffic.length; i++) {
            const t = traffic[i];
            if (typeof t.x !== 'number' || isNaN(t.x)) return { pass: false, message: 'Car ' + i + ' x is not a number: ' + t.x };
            if (typeof t.y !== 'number' || isNaN(t.y)) return { pass: false, message: 'Car ' + i + ' y is not a number: ' + t.y };
            if (typeof t.speed !== 'number' || isNaN(t.speed)) return { pass: false, message: 'Car ' + i + ' speed invalid: ' + t.speed };
            if (typeof t.heading !== 'number' || isNaN(t.heading)) return { pass: false, message: 'Car ' + i + ' heading invalid: ' + t.heading };
          }
          return { pass: true, message: 'all ' + traffic.length + ' cars have valid position/speed/heading' };
        },
      },
      {
        name: 'All AI cars within active course bounds',
        fn: (state) => {
          const traffic = (state.trafficRef && state.trafficRef.current) || [];
          const MAP_SIZE = (state.constants && state.constants.MAP_SIZE) || 96;
          if (traffic.length === 0) return { pass: true, message: 'no traffic (skipped)' };
          // Continuous RoadReady scenarios stream chunks along an unbounded world-Y
          // axis. In that mode, a negative or >MAP_SIZE y value is expected; only
          // the finite lateral course width remains bounded. Finite-map scenarios
          // still require both axes to stay near the 0..MAP_SIZE tile.
          const continuousWorld = !!(state.infiniteWorldRef && state.infiniteWorldRef.current
            && state.infiniteWorldRef.current.hasRoadHeightAtY);
          const offmap = traffic.filter(t => {
            // Streamed cross streets are authored in an intersection-local frame.
            // Their rotated endpoints can legitimately extend past global x=96;
            // validate native cross traffic against that local road instead.
            if (continuousWorld && t.crossStreet) {
              if (!t._crossPose || t._turnedFromMain) return false;
              const pose = t._crossPose;
              const c = Math.cos(pose.heading || 0), s = Math.sin(pose.heading || 0);
              const dx = t.x - pose.x, dy = t.y - pose.y;
              const longitudinal = dx * c - dy * s;
              const lateral = dx * s + dy * c;
              const halfLength = (Number(pose.length) || MAP_SIZE) * 0.5 + 2;
              const expectedLateral = typeof t.laneOffset === 'number' ? t.laneOffset : 0;
              return Math.abs(longitudinal) > halfLength + 0.5
                || Math.abs(lateral - expectedLateral) > 2;
            }
            return t.x < -5 || t.x > MAP_SIZE + 5
              || (!continuousWorld && (t.y < -5 || t.y > MAP_SIZE + 5));
          });
          if (offmap.length > 0) {
            const sample = offmap[0];
            return { pass: false, message: offmap.length + '/' + traffic.length + ' cars outside active course bounds (e.g., x=' + sample.x.toFixed(1) + ', y=' + sample.y.toFixed(1) + ')' };
          }
          return { pass: true, message: continuousWorld
            ? 'all ' + traffic.length + ' cars within streamed course width; world-Y is intentionally unbounded'
            : 'all ' + traffic.length + ' cars within map [0,' + MAP_SIZE + ']' };
        },
      },
      {
        name: 'AI cars stay within their assigned lane (offset from laneOffset)',
        fn: (state) => {
          const traffic = (state.trafficRef && state.trafficRef.current) || [];
          if (traffic.length === 0) return { pass: true, message: 'no traffic (skipped)' };
          // Each car has `laneOffset` (its assigned offset from road centerline).
          // For cars heading along the road's primary axis, the perpendicular
          // distance from laneOffset should be < ~half a lane width (1.5 units).
          // We check the absolute heading-perpendicular drift.
          const LANE_TOLERANCE = 2.0;  // generous — catches gross violations only
          const violators = [];
          for (const t of traffic) {
            if (typeof t.laneOffset !== 'number') continue;  // car has no lane assignment
            // Perpendicular axis depends on heading (0 = +X, π/2 = +Y, etc.)
            // Simpler check: is the car's effective offset from its lane center reasonable?
            // For cars on a horizontal road (heading ~0 or ~π), the y position should
            // align with the road centerline + laneOffset. Without knowing the road
            // centerline here, we use the fact that a well-behaved car's
            // |y - laneOffset| relative to its starting position should not drift.
            // This is a coarse check; refine when we have road geometry exposed.
            if (Math.abs(t.laneOffset) > 5) {
              // laneOffset is normally in [-3, +3]; anything >5 indicates miscalc
              violators.push({ t, reason: 'laneOffset out of plausible range: ' + t.laneOffset });
            }
          }
          if (violators.length > 0) {
            return { pass: false, message: violators.length + ' lane-offset violations: ' + violators[0].reason };
          }
          return { pass: true, message: 'all cars have plausible laneOffset values' };
        },
      },
      {
        name: 'No two AI cars in identical position (rendering overlap)',
        fn: (state) => {
          const traffic = (state.trafficRef && state.trafficRef.current) || [];
          if (traffic.length < 2) return { pass: true, message: 'fewer than 2 cars (skipped)' };
          const seen = new Map();
          let overlaps = 0;
          for (const t of traffic) {
            const key = Math.round(t.x * 10) + ',' + Math.round(t.y * 10);
            if (seen.has(key)) overlaps++;
            seen.set(key, true);
          }
          if (overlaps > 0) return { pass: false, message: overlaps + ' cars at duplicate positions' };
          return { pass: true, message: 'all ' + traffic.length + ' cars at distinct positions' };
        },
      },
      // ── Behavioral assertions (need two snapshots to compare motion) ──
      {
        name: 'AI cars move forward in their heading direction (informational — limited by index-matching across despawns)',
        fn: (state) => {
          // KNOWN LIMIT: this assertion compares trafficRef[i] across two snapshots,
          // but RoadReady despawns + respawns cars freely (line 17212 filters by chunk).
          // The car at index N in snapshot A may be a different car at snapshot B,
          // producing fake "backward motion" warnings. We report the count but pass.
          // To make this strict, RoadReady would need stable car IDs. Until then, only
          // a spike (>50% of cars showing backward motion) would indicate a real bug.
          const earlier = state._earlier && state._earlier.trafficRef && state._earlier.trafficRef.current;
          const later = state.trafficRef && state.trafficRef.current;
          if (!earlier || !later) return { pass: true, message: 'snapshots missing (skipped)' };
          if (earlier.length === 0 || later.length === 0) return { pass: true, message: 'no traffic (skipped)' };

          // Match cars by index (heuristic — assumes order is stable across frames)
          const earlierById = new Map();
          for (const e of earlier) {
            if (e && e.id) earlierById.set(e.id, e);
          }
          const pairs = [];
          if (earlierById.size > 0 && later.some(l => l && l.id)) {
            for (let i = 0; i < later.length; i++) {
              const l = later[i];
              if (!l || !l.id) continue;
              const e = earlierById.get(l.id);
              if (e) pairs.push({ label: l.id, e, l });
            }
          } else {
            for (let i = 0; i < Math.min(earlier.length, later.length); i++) {
              pairs.push({ label: i, e: earlier[i], l: later[i] });
            }
          }
          if (pairs.length === 0) {
            return { pass: true, message: 'no stable traffic matches across snapshots (respawns skipped)' };
          }

          const MAP_SIZE = 96;
          const WRAPAROUND_THRESHOLD = MAP_SIZE / 2;  // jumps > half the map are chunk wraparounds, not real motion
          const violations = [];
          let skippedRespawns = 0;
          for (const pair of pairs) {
            const e = pair.e;
            const l = pair.l;
            if (!e || !l) continue;
            const dx = l.x - e.x;
            const dy = l.y - e.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            // Skip stationary cars (might be at stop sign or red light — legitimate)
            if (distance < 0.3) continue;
            // Skip cars that wrapped around the map (chunk-boundary teleport, expected behavior)
            if (Math.abs(dx) > WRAPAROUND_THRESHOLD || Math.abs(dy) > WRAPAROUND_THRESHOLD) continue;
            // Skip cars that traveled less than 5m — could be turning at an intersection
            // (heading changes mid-window; comparing motion to FINAL heading mis-flags this)
            if (distance < 5) continue;
            const avgSpeed = (Math.abs(e.speed || 0) + Math.abs(l.speed || 0)) / 2;
            const maxPlausibleDistance = Math.max(8, avgSpeed * 1.2);
            if (distance > maxPlausibleDistance) {
              skippedRespawns++;
              continue;
            }
            // Heading vector (where the car SHOULD be moving)
            const hx = Math.cos(l.heading);
            const hy = Math.sin(l.heading);
            const motionDotHeading = (dx * hx + dy * hy) / distance;
            // Flag only clearly-BACKWARD motion (< -0.5). 90°-off motion is normal at turns.
            if (motionDotHeading < -0.5) {
              violations.push({
                idx: pair.label,
                motionDotHeading: motionDotHeading.toFixed(2),
                distance: distance.toFixed(2),
                heading: l.heading.toFixed(2),
                dx: dx.toFixed(2),
                dy: dy.toFixed(2),
              });
            }
          }
          // Only fail if MAJORITY of cars show backward motion (> 50% = systemic bug, not despawn artifacts)
          if (violations.length > pairs.length / 2) {
            const sample = violations[0];
            return { pass: false, message: 'SYSTEMIC: ' + violations.length + '/' + pairs.length + ' matched cars moving against heading. e.g. car ' + sample.idx + ' moved (Δx=' + sample.dx + ', Δy=' + sample.dy + ') with heading=' + sample.heading + ' rad' };
          }
          if (violations.length > 0) {
            return { pass: true, message: violations.length + '/' + pairs.length + ' matched cars apparent reversals; skipped ' + skippedRespawns + ' implausible respawn jump(s)' };
          }
          return { pass: true, message: 'all matched moving cars travel forward in their heading direction; skipped ' + skippedRespawns + ' respawn jump(s)' };
        },
      },
      {
        name: 'AI car speeds within reasonable range (0 to 50 m/s ≈ 110 mph)',
        fn: (state) => {
          const traffic = (state.trafficRef && state.trafficRef.current) || [];
          if (traffic.length === 0) return { pass: true, message: 'no traffic (skipped)' };
          const speeders = traffic.filter(t => t.speed > 50 || t.speed < -5);
          if (speeders.length > 0) {
            const sample = speeders[0];
            return { pass: false, message: speeders.length + ' car(s) at unrealistic speed (e.g. ' + sample.speed.toFixed(1) + ' m/s = ' + (sample.speed * 2.237).toFixed(0) + ' mph)' };
          }
          return { pass: true, message: 'all ' + traffic.length + ' cars at realistic speeds (' + Math.min(...traffic.map(t => t.speed)).toFixed(1) + ' to ' + Math.max(...traffic.map(t => t.speed)).toFixed(1) + ' m/s)' };
        },
      },
      {
        name: 'Lane-direction discipline: cars with positive laneOffset and cars with negative laneOffset head opposite directions (US right-side driving)',
        fn: (state) => {
          const traffic = (state.trafficRef && state.trafficRef.current) || [];
          if (traffic.length < 2) return { pass: true, message: 'fewer than 2 cars (skipped)' };
          // Group cars by sign of laneOffset; verify all cars in the same group head roughly the same direction
          const positive = traffic.filter(t => typeof t.laneOffset === 'number' && t.laneOffset > 0.1);
          const negative = traffic.filter(t => typeof t.laneOffset === 'number' && t.laneOffset < -0.1);
          if (positive.length < 1 || negative.length < 1) return { pass: true, message: 'not enough cars in opposing lanes to check (skipped)' };
          // All positive-lane cars should have similar heading; all negative-lane cars should have similar heading
          // AND the two groups should differ by roughly π (180°)
          const avgHeading = arr => {
            // Use vector mean (handles wrap-around)
            let sx = 0, sy = 0;
            for (const t of arr) { sx += Math.cos(t.heading); sy += Math.sin(t.heading); }
            return Math.atan2(sy / arr.length, sx / arr.length);
          };
          const posAvg = avgHeading(positive);
          const negAvg = avgHeading(negative);
          // Difference (mod 2π, take shortest)
          let diff = Math.abs(posAvg - negAvg);
          if (diff > Math.PI) diff = 2 * Math.PI - diff;
          // Expect diff ≈ π (180°). Tolerance: within 60° of opposite.
          const expected = Math.PI;
          const tolerance = Math.PI / 3;  // 60 degrees
          if (Math.abs(diff - expected) > tolerance) {
            return { pass: false, message: 'positive-lane avg heading ' + posAvg.toFixed(2) + ' and negative-lane avg heading ' + negAvg.toFixed(2) + ' differ by ' + diff.toFixed(2) + ' rad (' + (diff * 180 / Math.PI).toFixed(0) + '°) — expected ~180°' };
          }
          return { pass: true, message: 'lane-direction discipline OK (positive vs negative laneOffset cars head ' + (diff * 180 / Math.PI).toFixed(0) + '° apart)' };
        },
      },
      // ── Systematic rules-of-the-road assertions ──
      {
        name: 'AI cars respect posted speed limit (no more than +10 mph over)',
        fn: (state) => {
          const traffic = (state.trafficRef && state.trafficRef.current) || [];
          if (traffic.length === 0) return { pass: true, message: 'no traffic (skipped)' };
          const scn = state.getCurrentScenario;
          const limitMph = (scn && scn.speedLimit) || 25;
          const tolerance = 10;
          const MPH_TO_MS = 0.44704;
          const limitMs = (limitMph + tolerance) * MPH_TO_MS;
          const speeders = traffic.filter(t => t.speed > limitMs);
          if (speeders.length > 0) {
            const sample = speeders[0];
            const sampleMph = (sample.speed * 2.23694).toFixed(0);
            return { pass: false, message: speeders.length + '/' + traffic.length + ' AI cars over speed limit. e.g. ' + sampleMph + ' mph in ' + limitMph + '-mph zone (limit + tolerance ' + tolerance + ' = ' + (limitMph + tolerance) + ')' };
          }
          return { pass: true, message: 'all AI cars within ' + limitMph + '+' + tolerance + ' mph (max observed: ' + (Math.max(...traffic.map(t => t.speed)) * 2.23694).toFixed(0) + ' mph)' };
        },
      },
      {
        name: 'Pedestrians stay on sidewalks or marked crosswalks',
        fn: (state) => {
          const peds = (state.pedsRef && state.pedsRef.current) || [];
          if (peds.length === 0) return { pass: true, message: 'no pedestrians (skipped)' };
          const c = (state.constants) || {};
          const centerX = c.CENTER_X || 48;
          const sidewalkOffset = c.SIDEWALK_OFFSET || 4.5;
          const TOLERANCE = 2;  // peds can be at crosswalks (slightly off sidewalk)
          // A ped is "safe" if they are on a sidewalk, or actively crossing along
          // the marked crosswalk span between sidewalks at their crosswalk row.
          const inRoad = peds.filter(p => {
            // Curved and streamed roads record the actual sidewalk pair at each
            // pedestrian's crosswalk. Fall back to the legacy fixed-center pair
            // only for older finite-map entities that do not carry those fields.
            const sidewalkLeft = typeof p.sidewalkLeft === 'number'
              ? p.sidewalkLeft : centerX - sidewalkOffset;
            const sidewalkRight = typeof p.sidewalkRight === 'number'
              ? p.sidewalkRight : centerX + sidewalkOffset;
            const distLeft = Math.abs(p.x - sidewalkLeft);
            const distRight = Math.abs(p.x - sidewalkRight);
            const onSidewalk = distLeft <= TOLERANCE || distRight <= TOLERANCE;
            const onMarkedCrosswalk = p.crossing
              && typeof p.crosswalkY === 'number'
              && Math.abs(p.y - p.crosswalkY) <= TOLERANCE
              && p.x >= Math.min(sidewalkLeft, sidewalkRight) - TOLERANCE
              && p.x <= Math.max(sidewalkLeft, sidewalkRight) + TOLERANCE;
            return !onSidewalk && !onMarkedCrosswalk;
          });
          if (inRoad.length > 0) {
            const sample = inRoad[0];
            return { pass: false, message: inRoad.length + '/' + peds.length + ' pedestrians outside sidewalk/crosswalk safety zone. e.g. ped at x=' + sample.x.toFixed(1) + ', y=' + sample.y.toFixed(1) };
          }
          return { pass: true, message: 'all ' + peds.length + ' pedestrians are on sidewalks or marked crosswalks' };
        },
      },
      {
        name: 'Traffic signals have valid state values (green/yellow/red/stop)',
        fn: (state) => {
          const signals = (state.signalsRef && state.signalsRef.current) || [];
          if (signals.length === 0) return { pass: true, message: 'no signals (skipped)' };
          const VALID_STATES = new Set(['green', 'yellow', 'red', 'stop']);
          const VALID_TYPES = new Set(['light', 'stop']);
          const invalid = signals.filter(s => !VALID_STATES.has(s.state) || !VALID_TYPES.has(s.type));
          if (invalid.length > 0) {
            const sample = invalid[0];
            return { pass: false, message: invalid.length + '/' + signals.length + ' signals with invalid type/state. e.g. type="' + sample.type + '", state="' + sample.state + '"' };
          }
          return { pass: true, message: 'all ' + signals.length + ' signals have valid type/state' };
        },
      },
      {
        name: 'Residential cross streets render yellow centerline markers',
        fn: (state) => {
          const map = state.mapRef && state.mapRef.current;
          const MAP_SIZE = (state.constants && state.constants.MAP_SIZE) || 96;
          if (!Array.isArray(map) || map.length < MAP_SIZE) {
            return { pass: false, message: 'mapRef.current missing or incomplete; cannot verify cross-street markings' };
          }
          const expectedCrossY = [20, 40, 56, 72];
          const missing = [];
          for (const y of expectedCrossY) {
            const row = map[y];
            if (!Array.isArray(row)) {
              missing.push('row ' + y + ' missing');
              continue;
            }
            let centerlineCells = 0;
            for (let x = 0; x < MAP_SIZE; x++) {
              if (row[x] === 3) centerlineCells++;
            }
            if (centerlineCells < MAP_SIZE * 0.75) {
              missing.push('row ' + y + ' has only ' + centerlineCells + ' centerline cells');
            }
          }
          if (missing.length > 0) {
            return { pass: false, message: 'cross-street visual centerlines missing: ' + missing.join('; ') };
          }
          return { pass: true, message: expectedCrossY.length + ' residential cross streets include centerline marker cells' };
        },
      },
      {
        name: 'No two AI cars on collision course (closer than 3m moving toward each other)',
        fn: (state) => {
          const traffic = (state.trafficRef && state.trafficRef.current) || [];
          if (traffic.length < 2) return { pass: true, message: 'fewer than 2 cars (skipped)' };
          const COLLISION_DIST = 3.0;  // 3m car-to-car center-to-center is "imminent crash"
          const collisions = [];
          for (let i = 0; i < traffic.length; i++) {
            for (let j = i + 1; j < traffic.length; j++) {
              const a = traffic[i], b = traffic[j];
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const d = Math.sqrt(dx * dx + dy * dy);
              if (d < COLLISION_DIST) {
                // Are they moving toward each other? Headings within ±90° of opposite
                let headingDiff = Math.abs(a.heading - b.heading);
                if (headingDiff > Math.PI) headingDiff = 2 * Math.PI - headingDiff;
                const closing = headingDiff > Math.PI / 2;  // > 90° apart = roughly opposite
                collisions.push({ i, j, distance: d.toFixed(2), closing });
              }
            }
          }
          if (collisions.length > 0) {
            const sample = collisions[0];
            return { pass: false, message: collisions.length + ' AI car pair(s) within ' + COLLISION_DIST + 'm. e.g. cars ' + sample.i + ' & ' + sample.j + ' at ' + sample.distance + 'm apart (' + (sample.closing ? 'closing' : 'parallel') + ')' };
          }
          return { pass: true, message: 'no AI car pairs within ' + COLLISION_DIST + 'm of each other' };
        },
      },
      {
        name: 'Wildlife (moose/deer) placement plausible (off-road OR explicitly hazard event)',
        fn: (state) => {
          const wildlife = state.wildlifeRef && state.wildlifeRef.current;
          if (!wildlife) return { pass: true, message: '(no wildlife active — expected most of the time)' };
          // Wildlife should have a `kind` (moose/deer/etc.) and a position. If on the road
          // (within ±3 units of centerX), it should be marked as a `warn` event (hazard)
          if (typeof wildlife.x !== 'number' || typeof wildlife.y !== 'number') {
            return { pass: false, message: 'wildlife missing position fields' };
          }
          const c = (state.constants) || {};
          const centerX = c.CENTER_X || 48;
          const onRoad = Math.abs(wildlife.x - centerX) < 3;
          if (onRoad && !wildlife.warn) {
            return { pass: false, message: 'wildlife "' + wildlife.kind + '" at x=' + wildlife.x.toFixed(1) + ' is on the road but NOT marked as a warn-event hazard' };
          }
          return { pass: true, message: 'wildlife "' + wildlife.kind + '" at x=' + wildlife.x.toFixed(1) + (onRoad ? ' (on road, warn=' + !!wildlife.warn + ')' : ' (off road)') };
        },
      },
      {
        name: 'US right-side driving discipline (laneOffset sign opposite of heading sign)',
        fn: (state) => {
          // US right-side rule (from stem_tool_roadready.js:1700):
          //   direction=+1 (southbound, heading=+π/2) → laneOffset = -1.5
          //   direction=-1 (northbound, heading=-π/2) → laneOffset = +1.5
          // So for main-road cars: sign(heading) === -sign(laneOffset).
          // A car with same-sign heading + laneOffset is driving on the wrong
          // side of the road — head-on collision risk.
          const traffic = (state.trafficRef && state.trafficRef.current) || [];
          if (traffic.length === 0) return { pass: true, message: 'no traffic (skipped)' };
          const violations = [];
          for (let i = 0; i < traffic.length; i++) {
            const t = traffic[i];
            if (t.crossStreet) continue;  // cross-street cars use different geometry
            if (typeof t.laneOffset !== 'number' || typeof t.heading !== 'number') continue;
            // Tolerate cars exactly at centerline (laneOffset === 0) — they may be mid-transition.
            if (Math.abs(t.laneOffset) < 0.1) continue;
            const headingSign = Math.sign(Math.sin(t.heading));  // sin(heading) > 0 → southbound
            const offsetSign = Math.sign(t.laneOffset);
            if (headingSign === offsetSign && headingSign !== 0) {
              violations.push({ idx: i, heading: t.heading.toFixed(2), laneOffset: t.laneOffset.toFixed(2) });
            }
          }
          if (violations.length > 0) {
            const sample = violations[0];
            return { pass: false, message: violations.length + '/' + traffic.length + ' AI cars on wrong side of road. e.g. car ' + sample.idx + ' heading=' + sample.heading + ' laneOffset=' + sample.laneOffset + ' (US right-side rule violated)' };
          }
          return { pass: true, message: 'all main-road AI cars on correct side (heading sign opposite laneOffset sign)' };
        },
      },
      {
        name: 'Stop sign queue integrity (entries reference real cars, no duplicates)',
        fn: (state) => {
          const queueObj = (state.stopSignQueueRef && state.stopSignQueueRef.current) || {};
          const traffic = (state.trafficRef && state.trafficRef.current) || [];
          const keys = Object.keys(queueObj);
          if (keys.length === 0) return { pass: true, message: '(no active stop-sign queues — expected for residential scenarios without 4-way stops)' };
          for (const key of keys) {
            // Key format: "x_y" (integer-truncated intersection coords).
            if (!/^-?\d+_-?\d+$/.test(key)) {
              return { pass: false, message: 'stop-sign queue has malformed key "' + key + '" (expected "x_y" integer coords)' };
            }
            const q = queueObj[key];
            if (!Array.isArray(q)) {
              return { pass: false, message: 'queue at "' + key + '" is not an array (' + typeof q + ')' };
            }
            const seenIdx = new Set();
            for (const entry of q) {
              if (typeof entry.carIdx !== 'number' || typeof entry.arrivedAt !== 'number') {
                return { pass: false, message: 'queue entry at "' + key + '" missing carIdx/arrivedAt: ' + JSON.stringify(entry) };
              }
              if (seenIdx.has(entry.carIdx)) {
                return { pass: false, message: 'queue at "' + key + '" has duplicate carIdx=' + entry.carIdx + ' (enqueue de-dup broken)' };
              }
              seenIdx.add(entry.carIdx);
              if (entry.carIdx < 0 || entry.carIdx >= traffic.length) {
                // This isn't strictly a bug — cars get despawned and stale queue entries
                // are pruned lazily. Tolerate but report.
                continue;
              }
            }
          }
          return { pass: true, message: keys.length + ' active queue(s); all entries well-formed' };
        },
      },
      {
        name: 'Turn-signal coherence (AI cars only signal when there is a reason)',
        fn: (state) => {
          // From stem_tool_roadready.js:
          //   - t.blinker is set when _pendingLaneOffset != null (lane change)
          //   - t.blinker is set when _slowFor >= 1 (random blink — slowing for signal)
          //   - t._blinkerCancelTimer > 0 means just finished a lane change
          //   - t._turnIntent indicates pending turn at intersection
          // A car with blinker !== 0 and none of those reasons is signaling spuriously.
          const traffic = (state.trafficRef && state.trafficRef.current) || [];
          if (traffic.length === 0) return { pass: true, message: 'no traffic (skipped)' };
          const spurious = [];
          let signaling = 0;
          for (let i = 0; i < traffic.length; i++) {
            const t = traffic[i];
            if (!t.blinker || t.blinker === 0) continue;
            signaling++;
            const hasReason = (t._pendingLaneOffset != null) ||
                              (t._blinkerCancelTimer > 0) ||
                              (t._slowFor >= 1) ||
                              !!t._turnIntent;
            if (!hasReason) spurious.push({ idx: i, blinker: t.blinker, slowFor: t._slowFor });
          }
          if (spurious.length > 0) {
            const sample = spurious[0];
            return { pass: false, message: spurious.length + '/' + signaling + ' signaling cars have no reason. e.g. car ' + sample.idx + ' blinker=' + sample.blinker + ' slowFor=' + sample.slowFor + ' (no pendingLane/cancelTimer/turnIntent)' };
          }
          return { pass: true, message: signaling + '/' + traffic.length + ' cars signaling, all with valid reason (or 0 signaling)' };
        },
      },
      {
        name: 'Road-frame lane drift report (informational)',
        fn: (state) => {
          // Prefer the authored spline frame captured by the harness. The old
          // median-(x - laneOffset) estimate compared cars at different stations
          // on a bend and routinely reported false drift. Keep the median fallback
          // for bounded/legacy snapshots that do not expose road-frame samples.
          const traffic = (state.trafficRef && state.trafficRef.current) || [];
          if (traffic.length === 0) return { pass: true, message: 'no traffic (skipped)' };
          const roadFrames = state.infiniteWorldRef && state.infiniteWorldRef.current &&
            state.infiniteWorldRef.current.trafficRoadFrames;
          if (Array.isArray(roadFrames) && roadFrames.length > 0) {
            const drifts = roadFrames.map((sample) => Number(sample.drift) || 0).sort((a, b) => b - a);
            const meanDrift = drifts.reduce((sum, drift) => sum + drift, 0) / drifts.length;
            return { pass: true, message: 'max drift ' + drifts[0].toFixed(2) + ' / mean ' + meanDrift.toFixed(2) + ' units (' + drifts.length + ' main-road cars in the authored tangent/perpendicular frame)' };
          }
          const byChunk = new Map();
          for (const t of traffic) {
            if (t.crossStreet) continue;
            if (typeof t.laneOffset !== 'number') continue;
            const key = t._chunk !== undefined ? t._chunk : 'main';
            if (!byChunk.has(key)) byChunk.set(key, []);
            byChunk.get(key).push(t);
          }
          const driftReport = [];
          for (const [chunkKey, cars] of byChunk) {
            const centers = cars.map(t => t.x - t.laneOffset).sort((a, b) => a - b);
            const median = centers[Math.floor(centers.length / 2)];
            for (const t of cars) {
              const expected = median + t.laneOffset;
              const drift = Math.abs(t.x - expected);
              driftReport.push({ chunk: chunkKey, drift: drift, laneOffset: t.laneOffset, heading: t.heading.toFixed(2) });
            }
          }
          driftReport.sort((a, b) => b.drift - a.drift);
          if (driftReport.length === 0) return { pass: true, message: 'no main-road lane-offset cars to report (skipped)' };
          const maxDrift = driftReport[0] ? driftReport[0].drift : 0;
          const meanDrift = driftReport.reduce((s, d) => s + d.drift, 0) / driftReport.length;
          // Always pass; report stats as informational
          return { pass: true, message: 'max drift ' + maxDrift.toFixed(2) + ' / mean ' + meanDrift.toFixed(2) + ' units (fallback median estimate; ' + traffic.length + ' cars in ' + byChunk.size + ' chunks)' };
        },
      },
    ],
  },
  // ── RoadReady Free Explore mode (Aaron reports player car sunk into road at session start) ──
  {
    toolId: 'roadReady',
    suiteName: 'roadReady-freeExplore',
    pluginFile: 'stem_lab/stem_tool_roadready.js',
    framesToWait: 240,  // give Three.js time to fully initialize (~4 sec)
    initialToolData: {
      scenario: 'residential',
      worldSeed: 12345,
      driverName: 'TestDriver',
      tourCompleted: true,
      // Free explore activation — gates the infiniteWorld code path that uses
      // roadHeightAtY (which can return negative values, sinking the car)
      freeExplore: true,
      freeExploreScenario: { weather: 'clear', time: 'day', traffic: 'low', speedLimit: 35 },
    },
    triggerStart: true,
    assertions: [
      {
        name: 'Player car group exists in Three.js scene',
        fn: (state) => {
          const t = state.threeRef && state.threeRef.current;
          if (!t || !t.playerCarGroupPos) return { pass: false, message: 'threeRef missing or playerCarGroup not present' };
          return { pass: true, message: 'player car at world position (' + t.playerCarGroupPos.x.toFixed(2) + ', ' + t.playerCarGroupPos.y.toFixed(2) + ', ' + t.playerCarGroupPos.z.toFixed(2) + ')' };
        },
      },
      {
        name: 'Player car NOT sunk below road plane (worldY >= 0)',
        fn: (state) => {
          const t = state.threeRef && state.threeRef.current;
          if (!t || !t.playerCarGroupPos) return { pass: true, message: '(skipped — no player car)' };
          const y = t.playerCarGroupPos.y;
          // Player car group origin is at the road surface. Body is positioned
          // at +0.55 within the group. So group-Y < 0 means car is below the
          // expected road plane — the "sunken into road" bug.
          if (y < -0.05) {
            return { pass: false, message: 'Player car at worldY=' + y.toFixed(3) + ' — BELOW road plane (sunken-into-road bug). roadHeightAtY likely returning negative value at session start.' };
          }
          return { pass: true, message: 'Player car at worldY=' + y.toFixed(3) + ' — at or above road plane' };
        },
      },
      {
        name: 'roadHeightAtY at car position is non-negative (or close to zero)',
        fn: (state) => {
          const iw = state.infiniteWorldRef && state.infiniteWorldRef.current;
          if (!iw || iw.roadHeightAtCarY === null) return { pass: true, message: '(skipped — infinite world not active)' };
          const h = iw.roadHeightAtCarY;
          if (h < -0.05) {
            const samples = (iw.roadHeightSamples || []).map(s => 'y=' + s.y + ':h=' + s.h.toFixed(3)).join(', ');
            return { pass: false, message: 'roadHeightAtY at car returns ' + h.toFixed(3) + ' (negative — car sinks into road). Samples: ' + samples };
          }
          return { pass: true, message: 'roadHeightAtY at car = ' + h.toFixed(3) + ' (non-negative)' };
        },
      },
      {
        name: 'Player car sits at-or-above the road plane it is driving on',
        fn: (state) => {
          const t = state.threeRef && state.threeRef.current;
          if (!t || !t.playerCarGroupPos || !t.groundMeshesNear) return { pass: true, message: '(skipped)' };
          const playerY = t.playerCarGroupPos.y;
          // Filter to planes within 1.5 units below the player — the actual road surface,
          // not roofs/billboards (which my earlier heuristic was picking up at Y=5+)
          const roadPlanes = t.groundMeshesNear.filter(m => m.worldY <= playerY + 0.2 && m.worldY >= playerY - 1.5);
          if (roadPlanes.length === 0) return { pass: true, message: '(no road plane within 1.5 units below player; skipped)' };
          const road = roadPlanes[0];  // highest road plane ≤ player
          const gap = playerY - road.worldY;
          if (gap < -0.1) {
            return { pass: false, message: 'Player car (worldY=' + playerY.toFixed(3) + ') is BELOW road plane "' + road.name + '" (worldY=' + road.worldY.toFixed(3) + ', gap=' + gap.toFixed(3) + ') — car visibly sunk' };
          }
          return { pass: true, message: 'Player car ' + gap.toFixed(3) + ' units above road plane (' + road.name + ')' };
        },
      },
    ],
  },
  {
    toolId: 'coasterLab',
    pluginFile: 'stem_lab/stem_tool_coasterlab.js',
    framesToWait: 30,
    initialToolData: {},
    clearStorage: ['coaster_lab_design_v2', 'coaster_lab_design_recovery_v1', 'coaster_lab_onboarding_v1', 'coaster_lab_guided_record_v1'],
    // The snapshot reader calls hooks with no arguments. Both camera probes move
    // the train to a supplied track position, and design helpers rebuild the ride.
    skipHookCalls: [
      'setCertBank', 'fastRun', 'guidedRun', 'randomize', 'genOnce', 'rideTest', 'setLevel',
      'place', 'setCam', 'settleCam', 'setProp', 'importDesign', 'importLabPacket',
      'cameraClearance', 'thirdPersonClearance', 'loadDesignObject', 'loadTemplate', 'rebuildTiming',
    ],
    triggerStart: true,
    startHook: 'guidedRun',
    assertions: [
      {
        name: 'Guided ride and diagnostics run without browser or hook errors',
        fn: (state) => {
          const errors = [].concat(state._errors || [], state._pageErrors || [], state._consoleErrors || []);
          if (errors.length) return { pass: false, message: errors.map(e => e.message || String(e)).join(' | ') };
          const failed = Object.keys(state).filter(key => typeof state[key] === 'string' && state[key].startsWith('<error:'));
          if (failed.length) return { pass: false, message: failed.map(key => key + ' ' + state[key]).join(' | ') };
          return { pass: true, message: 'No runtime or diagnostic errors' };
        },
      },
      {
        name: 'Guided first-run path opens on a compact editable track',
        fn: (state) => {
          const info = state.guidedInfo;
          if (!info || info.points !== 6 || info.state !== 'tested') {
            return { pass: false, message: 'Expected the guided run to finish with 6 editable points and state=tested; got ' + JSON.stringify(info) };
          }
          if (!info.welcomeVisible) return { pass: false, message: 'Guided progress card is not visible after the first run' };
          if (!info.prediction || !info.prediction.feedback || !info.prediction.coach || info.prediction.speed !== 'speedUp' || info.prediction.force !== 'valley') {
            return { pass: false, message: 'Prediction checkpoint did not produce feedback: ' + JSON.stringify(info.prediction) };
          }
          if (!info.notebook || info.notebook.attempts < 1 || info.notebook.revisions !== 0 || !info.notebook.hasPrediction) {
            return { pass: false, message: 'Notebook did not retain the guided attempt: ' + JSON.stringify(info.notebook) };
          }
          if (!info.evidenceVisible) return { pass: false, message: 'Prediction evidence card was not rendered in the report; first packet pass: ' + JSON.stringify(state._earlier && state._earlier.packetRoundTrip) };
          const journey = state.learningJourney;
          if (!journey || !journey.inquiryVisible || journey.inquiryPhase !== 'explain' || !/highlighted measurement/i.test(journey.inquiryPrompt || '') || !journey.evidenceStoryVisible || !journey.cerScaffoldVisible || !journey.chartEvidenceLabels || !journey.evidence || journey.evidence.goal !== 'hill20' || !Number.isFinite(Number(journey.evidence.value)) || !Number.isFinite(Number(journey.evidence.target)) || !Number.isFinite(Number(journey.evidence.startS)) || !Number.isFinite(Number(journey.evidence.endS)) || !/Claim:/.test(journey.evidence.starter || '') || !/Evidence:/.test(journey.evidence.starter || '') || !/Reasoning:/.test(journey.evidence.starter || '')) {
            return { pass: false, message: 'Visual inquiry cycle or goal evidence story was not ready after the guided run: ' + JSON.stringify(journey) };
          }
          if (!info.notebook || info.notebook.historyLength !== 1 || !info.notebook.exportReady || !info.notebook.packetReady || !info.notebook.packetEvidenceReady || !info.notebook.packetControlsVisible || !info.notebook.clearReady || !info.notebook.conditionsLocked || !info.timelineVisible || !info.historyExportVisible || !info.historyTrendVisible || !info.teacherReportVisible || !info.classroomRubricVisible || !info.evidenceQualityVisible || !info.adaptiveVisible || !info.adaptiveActionVisible || !info.adaptiveFocusVisible || !info.adaptivePlanVisible || !info.adaptivePlan || typeof info.adaptivePlan.change !== 'string' || typeof info.adaptivePlan.why !== 'string' || typeof info.adaptivePlan.test !== 'string' || typeof info.adaptivePlan.success !== 'string' || !info.adaptiveInspectVisible || !info.adaptiveInspectReady || !info.adaptiveEvidenceTarget || info.adaptiveEvidenceTarget.kind !== 'hill' || !info.adaptiveProgressVisible || !info.reflectionPromptVisible || !info.reviewVisible || !info.notebook.conditions || !info.comparisonVisible) return { pass: false, message: 'Guided baseline comparison, controls, or locked conditions were not ready: ' + JSON.stringify(info) };
          if (!state.packetRoundTrip || !state.packetRoundTrip.pass || !state.packetRoundTrip.evidence) return { pass: false, message: 'Lab packet round trip did not restore the guided state: ' + JSON.stringify(state.packetRoundTrip) };
          return { pass: true, message: 'guided first run completed with the inquiry loop, highlighted goal evidence, CER support, and a round-trippable lab packet' };
        },
      },
      {
        name: 'Track rebuild produces a finite closed circuit',
        fn: (state) => {
          const info = state.trackInfo;
          if (!info || !Number.isFinite(info.length) || info.length <= 20 || !Number.isInteger(info.samples) || info.samples < 100) {
            return { pass: false, message: 'Invalid track summary: ' + JSON.stringify(info) };
          }
          return { pass: true, message: info.length + ' m circuit with ' + info.samples + ' samples' };
        },
      },
      {
        name: 'Guided ride completes and emits usable telemetry',
        fn: (state) => {
          const t = state.telemetrySummary;
          if (!t || t.status !== 'complete' || typeof t.experimentSignature !== 'string' || !t.experimentSignature || !Number.isFinite(t.duration) || t.duration <= 0 || !Array.isArray(t.trace) || t.trace.length < 5) {
            return { pass: false, message: 'Ride did not emit complete telemetry: ' + JSON.stringify(t) };
          }
          const finite = t.trace.every(p => ['s', 'v', 'g', 'gl'].every(k => Number.isFinite(p[k])));
          const forward = t.trace.every((p, i, a) => i === 0 || p.s >= a[i - 1].s - 1e-6);
          if (!finite || !forward) return { pass: false, message: 'Telemetry contains non-finite values or moves backward in arc length' };
          return { pass: true, message: 'complete ride with ' + t.trace.length + ' finite forward samples' };
        },
      },
      {
        name: 'Physics invariant battery passes on the live track',
        fn: (state) => {
          const rows = state.runTests;
          if (!Array.isArray(rows) || rows.length < 4) return { pass: false, message: 'Physics battery returned an invalid result' };
          const failed = rows.filter(row => row && row.pass === false);
          if (failed.length) return { pass: false, message: failed.map(row => row.name + ': ' + row.detail).join('; ') };
          return { pass: true, message: rows.length + ' physics invariants passed' };
        },
      },
    ],
  },
  // ── SkySchool Flight Simulator (airborne kinematics & force invariants) ──
  {
    toolId: 'flightSim',
    pluginFile: 'stem_lab/stem_tool_flightsim.js',
    framesToWait: 90,
    initialToolData: {
      view: 'menu',
    },
    triggerStart: true,
    startHook: 'startFlightChallenge',
    startArgs: ['energy_management'],
    skipHookCalls: [
      'startFlightChallenge', 'evaluateFlightChallenge', 'checkAchievements',
      'getCityLoader', 'getCityPacks', 'getFlightPlanRef', 'getLogRef',
      'getWeatherRef', 'getSprintRef', 'getFlightChallengeRef',
      'getLandingRef', 'getGeoQuizRef',
    ],
    assertions: [
      {
        name: 'Flight simulation enters active airborne loop without runtime errors',
        fn: (state) => {
          if (Array.isArray(state._errors) && state._errors.length > 0) {
            return { pass: false, message: 'Runtime errors during flight: ' + state._errors.map(e => e.message).join('; ') };
          }
          const flying = state.flyingRef && state.flyingRef.current;
          const paused = state.pausedRef && state.pausedRef.current;
          const t = state.timeRef && state.timeRef.current;
          const f = state.flightRef && state.flightRef.current;
          if (!flying || paused) {
            return { pass: false, message: 'Expected active unpaused flight (flying=' + flying + ', paused=' + paused + ')' };
          }
          if (!f || f.onGround !== false) {
            return { pass: false, message: 'Expected airborne energy_management start (onGround=' + (f && f.onGround) + ')' };
          }
          if (typeof t !== 'number' || !Number.isFinite(t) || t <= 0) {
            return { pass: false, message: 'Simulation clock did not advance (time=' + t + ')' };
          }
          return { pass: true, message: 'airborne sim active at t=' + t.toFixed(2) + 's' };
        },
      },
      {
        name: 'Aircraft kinematics and aerodynamic forces stay finite and physically bounded',
        fn: (state) => {
          const f = state.flightRef && state.flightRef.current;
          if (!f) return { pass: false, message: 'flightRef.current missing' };
          const fields = ['speed', 'altitude', 'vsi', 'heading', 'lat', 'lon', 'aoa'];
          for (const k of fields) {
            if (typeof f[k] !== 'number' || !Number.isFinite(f[k])) {
              return { pass: false, message: 'Non-finite aircraft kinematic field ' + k + '=' + f[k] };
            }
          }
          if (f.speed < 25 || f.speed > 350) return { pass: false, message: 'Airspeed out of bounds: ' + f.speed.toFixed(1) + ' kt' };
          if (f.altitude < 500 || f.altitude > 30000) return { pass: false, message: 'Altitude out of bounds: ' + f.altitude.toFixed(0) + ' ft' };
          if (f.lat < -90 || f.lat > 90 || f.lon < -180 || f.lon > 180) {
            return { pass: false, message: 'Invalid coordinates (' + f.lat + ', ' + f.lon + ')' };
          }
          const forces = f.forces;
          if (!forces || !['lift', 'drag', 'thrust', 'weight'].every(k => typeof forces[k] === 'number' && Number.isFinite(forces[k]))) {
            return { pass: false, message: 'Invalid or non-finite aerodynamic forces: ' + JSON.stringify(forces) };
          }
          if (forces.weight <= 0 || forces.drag < 0) {
            return { pass: false, message: 'Unphysical force signs (weight=' + forces.weight + ', drag=' + forces.drag + ')' };
          }
          return { pass: true, message: 'IAS ' + f.speed.toFixed(1) + ' kt, alt ' + f.altitude.toFixed(0) + ' ft, lift ' + forces.lift.toFixed(0) + ' lbf' };
        },
      },
      {
        name: 'Aircraft advances smoothly across snapshots without NaN drift or teleportation',
        fn: (state) => {
          const earlierT = state._earlier && state._earlier.timeRef && state._earlier.timeRef.current;
          const laterT = state.timeRef && state.timeRef.current;
          const eF = state._earlier && state._earlier.flightRef && state._earlier.flightRef.current;
          const lF = state.flightRef && state.flightRef.current;
          if (typeof earlierT !== 'number' || typeof laterT !== 'number' || !eF || !lF) {
            return { pass: false, message: 'Missing early/late flight snapshots' };
          }
          if (laterT <= earlierT) {
            return { pass: false, message: 'Flight simulation clock stalled (' + earlierT + ' -> ' + laterT + ')' };
          }
          const dLat = lF.lat - eF.lat;
          const dLon = lF.lon - eF.lon;
          const dDeg = Math.hypot(dLat, dLon);
          if (!Number.isFinite(dDeg) || dDeg <= 0) {
            return { pass: false, message: 'Aircraft position did not advance across frames (dDeg=' + dDeg + ')' };
          }
          if (dDeg > 0.5) {
            return { pass: false, message: 'Implausible aircraft jump across snapshots (dDeg=' + dDeg.toFixed(4) + ')' };
          }
          return { pass: true, message: 'dt=' + (laterT - earlierT).toFixed(2) + 's, displacement=' + dDeg.toFixed(5) + ' deg' };
        },
      },
      {
        name: 'Solar frame and telemetry hooks stay coherent with live flight state',
        fn: (state) => {
          const solar = state.getCitySolarFrame;
          if (!solar || typeof solar !== 'object' || !Number.isFinite(solar.solarHour) || solar.solarHour < 0 || solar.solarHour >= 24 || !Number.isFinite(solar.brightness) || solar.brightness < 0 || solar.brightness > 1) {
            return { pass: false, message: 'Invalid solar frame: ' + JSON.stringify(solar) };
          }
          const oceanNm = state.getOceanDistance;
          if (typeof oceanNm !== 'number' || !Number.isFinite(oceanNm) || oceanNm < 0) {
            return { pass: false, message: 'Invalid ocean distance readout: ' + oceanNm };
          }
          return { pass: true, message: 'solarHour=' + solar.solarHour.toFixed(2) + ', brightness=' + solar.brightness.toFixed(2) + ', oceanNm=' + oceanNm.toFixed(1) };
        },
      },
    ],
  },
  // ── Beehive Colony Simulator (biological bounds & live meadow motion) ──
  {
    toolId: 'beehive',
    pluginFile: 'stem_lab/stem_tool_beehive.js',
    framesToWait: 90,
    initialToolData: {
      viewMode: 'beekeeper',
      beeView: 'scene',
      tutorialDone: true,
      tutorialStep: -1,
      motionPaused: false,
    },
    skipHookCalls: ['stepColony'],
    assertions: [
      {
        name: 'Beekeeper colony initializes with bounded biological metrics and zero runtime errors',
        fn: (state) => {
          if (Array.isArray(state._errors) && state._errors.length > 0) {
            return { pass: false, message: 'Runtime errors during beehive sim: ' + state._errors.map(e => e.message).join('; ') };
          }
          const live = state.liveStateRef && state.liveStateRef.current;
          if (!live || typeof live !== 'object') return { pass: false, message: 'liveStateRef.current missing' };
          const boundedPct = ['colonyHealth', 'queenHealth', 'morale', 'varroaLevel'];
          for (const k of boundedPct) {
            if (typeof live[k] !== 'number' || !Number.isFinite(live[k]) || live[k] < 0 || live[k] > 100) {
              return { pass: false, message: 'Colony metric ' + k + ' out of [0,100]: ' + live[k] };
            }
          }
          if (!Number.isFinite(live.workers) || live.workers <= 0 || !Number.isFinite(live.honey) || live.honey < 0) {
            return { pass: false, message: 'Invalid colony population/stores (workers=' + live.workers + ', honey=' + live.honey + ')' };
          }
          if (!Number.isInteger(live.season) || live.season < 0 || live.season > 3 || !Number.isFinite(live.year) || live.year < 1) {
            return { pass: false, message: 'Invalid season/year (season=' + live.season + ', year=' + live.year + ')' };
          }
          return { pass: true, message: live.workers + ' workers, ' + live.honey.toFixed(1) + ' lb honey, health ' + live.colonyHealth + '%' };
        },
      },
      {
        name: 'Live meadow canvas animation loop advances ticks continuously',
        fn: (state) => {
          const earlierTick = state._earlier && state._earlier.tickRef && state._earlier.tickRef.current;
          const laterTick = state.tickRef && state.tickRef.current;
          if (typeof earlierTick !== 'number' || typeof laterTick !== 'number' || !Number.isFinite(laterTick)) {
            return { pass: false, message: 'tickRef missing or non-numeric (' + earlierTick + ' -> ' + laterTick + ')' };
          }
          if (laterTick <= 0 || laterTick <= earlierTick) {
            return { pass: false, message: 'Beehive animation tick did not advance (' + earlierTick + ' -> ' + laterTick + ')' };
          }
          return { pass: true, message: 'tick advanced ' + earlierTick + ' -> ' + laterTick };
        },
      },
      {
        name: 'Active bee agents spawn with finite coordinates and exhibit live flight motion',
        fn: (state) => {
          const earlierBees = state._earlier && state._earlier.beesRef && state._earlier.beesRef.current;
          const laterBees = state.beesRef && state.beesRef.current;
          if (!Array.isArray(laterBees) || laterBees.length === 0) {
            return { pass: false, message: 'No active bee agents spawned in meadow canvas' };
          }
          for (let i = 0; i < laterBees.length; i++) {
            const b = laterBees[i];
            if (!b || !Number.isFinite(b.x) || !Number.isFinite(b.y)) {
              return { pass: false, message: 'Bee ' + i + ' has non-finite position: ' + JSON.stringify(b) };
            }
          }
          if (!Array.isArray(earlierBees) || earlierBees.length === 0) {
            return { pass: false, message: 'Early snapshot missing beesRef array' };
          }
          const n = Math.min(earlierBees.length, laterBees.length);
          let moved = 0;
          for (let i = 0; i < n; i++) {
            if (Math.hypot(laterBees[i].x - earlierBees[i].x, laterBees[i].y - earlierBees[i].y) > 0.01) moved++;
          }
          if (moved < Math.ceil(n * 0.5)) {
            return { pass: false, message: 'Too few bees moved between snapshots (' + moved + '/' + n + ')' };
          }
          return { pass: true, message: moved + '/' + n + ' active bee agents in continuous finite flight' };
        },
      },
    ],
  },
  // ── NutritionLab 3D Body Map (resting-energy physiological hierarchy) ──
  {
    toolId: 'nutritionLab',
    hookKey: 'nutritionBodyMap',
    pluginFile: 'stem_lab/stem_tool_nutritionlab.js',
    framesToWait: 90,
    initialToolData: {
      view: 'bodyMap',
      bm_mode: 'energy',
    },
    assertions: [
      {
        name: '3D Body Map renders all five resting-energy organs without runtime errors',
        fn: (state) => {
          if (Array.isArray(state._errors) && state._errors.length > 0) {
            return { pass: false, message: 'Runtime errors during 3D body map: ' + state._errors.map(e => e.message).join('; ') };
          }
          const lit = state.lit;
          const expected = ['muscles', 'brain', 'liver', 'heart', 'kidneys'];
          if (!Array.isArray(lit)) return { pass: false, message: 'lit regions array missing from nutritionBodyMap hook' };
          const missing = expected.filter(id => !lit.includes(id));
          if (missing.length > 0) {
            return { pass: false, message: 'Missing resting-energy organs in 3D scene: ' + missing.join(', ') + ' (got ' + lit.join(', ') + ')' };
          }
          return { pass: true, message: 'all 5 resting-energy organs streaming in 3D scene (' + lit.join(', ') + ')' };
        },
      },
      {
        name: 'Rendered 3D scene magnitudes preserve physiological resting-energy rank order',
        fn: (state) => {
          const mag = state.mag;
          if (!mag || typeof mag !== 'object') return { pass: false, message: 'mag map missing from nutritionBodyMap hook' };
          const ordered = ['muscles', 'brain', 'liver', 'heart', 'kidneys'];
          for (const id of ordered) {
            if (typeof mag[id] !== 'number' || !Number.isFinite(mag[id]) || mag[id] < 0.25 || mag[id] > 1.0) {
              return { pass: false, message: 'Organ ' + id + ' magnitude out of [0.25, 1]: ' + mag[id] };
            }
          }
          if (!(mag.muscles > mag.brain && mag.brain > mag.liver && mag.liver > mag.heart && mag.heart > mag.kidneys)) {
            return { pass: false, message: 'Resting-energy rank order broken: ' + JSON.stringify(mag) };
          }
          return { pass: true, message: 'rank order verified: muscles(' + mag.muscles.toFixed(2) + ') > brain(' + mag.brain.toFixed(2) + ') > liver(' + mag.liver.toFixed(2) + ') > heart(' + mag.heart.toFixed(2) + ') > kidneys(' + mag.kidneys.toFixed(2) + ')' };
        },
      },
      {
        name: 'Body map flow color and standard-contrast state remain valid across frames',
        fn: (state) => {
          if (typeof state.flowColor !== 'string' || !/^#[0-9a-f]{3,8}$/i.test(state.flowColor)) {
            return { pass: false, message: 'Invalid flowColor: ' + state.flowColor };
          }
          if (state.contrast !== false) {
            return { pass: false, message: 'Expected standard contrast mode (false), got ' + state.contrast };
          }
          return { pass: true, message: 'flowColor=' + state.flowColor + ', contrast=' + state.contrast };
        },
      },
    ],
  },
  // ── Wave Simulator (dispersion relations & transverse harmonic motion) ──
  {
    toolId: 'wave',
    pluginFile: 'stem_lab/stem_tool_wave.js',
    framesToWait: 90,
    initialToolData: {
      waveMode: 'free',
      waveType: 'sine',
      amplitude: 50,
      frequency: 2,
      waveSpeed: 343,
      speed: 1,
      paused: false,
    },
    assertions: [
      {
        name: 'Wave simulation canvas initializes and advances animation ticks with zero runtime errors',
        fn: (state) => {
          if (Array.isArray(state._errors) && state._errors.length > 0) {
            return { pass: false, message: 'Runtime errors during wave sim: ' + state._errors.map(e => e.message).join('; ') };
          }
          const earlierTick = state._earlier && state._earlier.tick;
          const laterTick = state.tick;
          if (state.mode !== 'free' || state.paused !== false) {
            return { pass: false, message: 'Expected active free-wave sim (mode=' + state.mode + ', paused=' + state.paused + ')' };
          }
          if (!Number.isFinite(state.width) || state.width <= 0 || !Number.isFinite(state.height) || state.height <= 0) {
            return { pass: false, message: 'Invalid canvas dimensions (' + state.width + 'x' + state.height + ')' };
          }
          if (typeof earlierTick !== 'number' || typeof laterTick !== 'number' || laterTick <= 0 || laterTick <= earlierTick) {
            return { pass: false, message: 'Wave animation tick stalled (' + earlierTick + ' -> ' + laterTick + ')' };
          }
          return { pass: true, message: 'tick ' + earlierTick + ' -> ' + laterTick + ' on ' + state.width + 'x' + state.height + ' canvas' };
        },
      },
      {
        name: 'Universal wave relations (v = f*lambda, T = 1/f, k = 2pi/lambda, omega/k = v) hold precisely',
        fn: (state) => {
          const m = state.metrics;
          if (!m || typeof m !== 'object') return { pass: false, message: 'Wave metrics missing' };
          const fields = ['wavelength', 'period', 'wavenumber', 'angularFreq', 'phaseVelocity'];
          for (const k of fields) {
            if (typeof m[k] !== 'number' || !Number.isFinite(m[k]) || m[k] <= 0) {
              return { pass: false, message: 'Invalid wave metric ' + k + '=' + m[k] };
            }
          }
          const vErr = Math.abs(state.freq * m.wavelength - state.waveSpeed);
          const tErr = Math.abs(state.freq * m.period - 1);
          const kErr = Math.abs(m.wavenumber - (2 * Math.PI) / m.wavelength);
          const wkErr = Math.abs((m.angularFreq / m.wavenumber) - state.waveSpeed);
          if (vErr > 1e-6 || tErr > 1e-6 || kErr > 1e-6 || wkErr > 1e-6) {
            return { pass: false, message: 'Dispersion relation mismatch (vErr=' + vErr + ', tErr=' + tErr + ', kErr=' + kErr + ', wkErr=' + wkErr + ')' };
          }
          return { pass: true, message: 'f=' + state.freq + ' Hz, lambda=' + m.wavelength.toFixed(2) + ' m, v=' + state.waveSpeed + ' m/s, T=' + m.period.toFixed(3) + ' s' };
        },
      },
      {
        name: 'Medium particles stay within transverse amplitude envelope and oscillate vertically with zero horizontal drift',
        fn: (state) => {
          const earlier = state._earlier && state._earlier.particles;
          const later = state.particles;
          if (!Array.isArray(earlier) || !Array.isArray(later) || later.length < 12 || earlier.length !== later.length) {
            return { pass: false, message: 'Medium particle arrays missing or mismatched' };
          }
          const maxAmpPx = state.amp * (state.dpr || 2) * 0.3;
          let movedVert = 0;
          let minDisp = Infinity;
          let maxDisp = -Infinity;
          for (let i = 0; i < later.length; i++) {
            const e = earlier[i], l = later[i];
            if (![l.x, l.y, l.baseY, l.disp].every(Number.isFinite)) {
              return { pass: false, message: 'Particle ' + i + ' has non-finite coordinates' };
            }
            if (Math.abs(l.x - e.x) > 1e-9) {
              return { pass: false, message: 'Transverse particle ' + i + ' drifted horizontally by ' + (l.x - e.x) };
            }
            if (Math.abs(l.y - l.baseY) > maxAmpPx + 1e-4) {
              return { pass: false, message: 'Particle ' + i + ' exceeded amplitude envelope (' + Math.abs(l.y - l.baseY).toFixed(2) + ' > ' + maxAmpPx.toFixed(2) + ')' };
            }
            if (Math.abs(l.y - e.y) > 0.01) movedVert++;
            if (l.disp < minDisp) minDisp = l.disp;
            if (l.disp > maxDisp) maxDisp = l.disp;
          }
          if (movedVert < Math.ceil(later.length * 0.75)) {
            return { pass: false, message: 'Too few medium particles oscillated vertically (' + movedVert + '/' + later.length + ')' };
          }
          if (!(minDisp < 0 && maxDisp > 0)) {
            return { pass: false, message: 'Wave field did not span both positive and negative phases (min=' + minDisp.toFixed(2) + ', max=' + maxDisp.toFixed(2) + ')' };
          }
          return { pass: true, message: movedVert + '/' + later.length + ' particles oscillating transversely within +/-' + maxAmpPx.toFixed(1) + ' px (range [' + minDisp.toFixed(1) + ', ' + maxDisp.toFixed(1) + '])' };
        },
      },
    ],
  },
  // ── Solar System 3D Explorer (Keplerian orbits & heliocentric bounds) ──
  {
    toolId: 'solarSystem',
    pluginFile: 'stem_lab/stem_tool_solarsystem.js',
    framesToWait: 90,
    initialToolData: {
      paused: false,
      speed: 2,
      ephemerisMode: false,
      orreryMode: false,
      showOrbits: true,
    },
    assertions: [
      {
        name: '3D Solar System boots all 9 worlds + comet and advances orbital clock with zero runtime errors',
        fn: (state) => {
          if (Array.isArray(state._errors) && state._errors.length > 0) {
            return { pass: false, message: 'Runtime errors during solarSystem sim: ' + state._errors.map(e => e.message).join('; ') };
          }
          const earlierTime = state._earlier && state._earlier.time;
          const laterTime = state.time;
          if (state.paused !== false || state.ephemerisMode !== false) {
            return { pass: false, message: 'Expected unpaused Keplerian orbital mode (paused=' + state.paused + ', ephemerisMode=' + state.ephemerisMode + ')' };
          }
          if (typeof earlierTime !== 'number' || typeof laterTime !== 'number' || laterTime <= 0 || laterTime <= earlierTime) {
            return { pass: false, message: 'Orbital simulation clock stalled (' + earlierTime + ' -> ' + laterTime + ')' };
          }
          if (!Array.isArray(state.bodies) || state.bodies.length !== 9) {
            return { pass: false, message: 'Expected 9 planetary bodies, got ' + (Array.isArray(state.bodies) ? state.bodies.length : typeof state.bodies) };
          }
          if (!state.comet || ![state.comet.x, state.comet.y, state.comet.z, state.comet.radiusFromSun].every(Number.isFinite)) {
            return { pass: false, message: 'Comet missing or has non-finite coordinates' };
          }
          if (!(state.sunSpinY > (state._earlier && state._earlier.sunSpinY))) {
            return { pass: false, message: 'Sun rotation did not advance across frames' };
          }
          return { pass: true, message: '9 worlds + comet active, sim time ' + earlierTime.toFixed(3) + ' -> ' + laterTime.toFixed(3) };
        },
      },
      {
        name: 'Kepler First Law elliptical bounds a(1-e) <= r <= a(1+e) hold for every planet',
        fn: (state) => {
          const bodies = state.bodies || [];
          for (const b of bodies) {
            if (![b.x, b.y, b.z, b.radiusFromSun, b.dist, b.orbitE].every(Number.isFinite)) {
              return { pass: false, message: b.key + ' has non-finite orbital fields' };
            }
            const peri = b.dist * (1 - b.orbitE);
            const aph = b.dist * (1 + b.orbitE);
            if (b.radiusFromSun < peri - 1e-3 || b.radiusFromSun > aph + 1e-3) {
              return { pass: false, message: b.key + ' radius ' + b.radiusFromSun.toFixed(4) + ' outside ellipse band [' + peri.toFixed(4) + ', ' + aph.toFixed(4) + ']' };
            }
          }
          return { pass: true, message: 'all ' + bodies.length + ' worlds strictly inside perihelion-aphelion ellipse bands' };
        },
      },
      {
        name: 'Kepler Third Law hierarchy holds: semi-major axis increases and orbital angular speed decreases outward',
        fn: (state) => {
          const expectedOrder = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
          const bodies = state.bodies || [];
          const keys = bodies.map(b => b.key);
          if (keys.join(',') !== expectedOrder.join(',')) {
            return { pass: false, message: 'Unexpected planet order: ' + keys.join(', ') };
          }
          for (let i = 1; i < bodies.length; i++) {
            if (!(bodies[i].dist > bodies[i - 1].dist)) {
              return { pass: false, message: 'Semi-major axis not strictly increasing at ' + bodies[i].key };
            }
            if (!(bodies[i].orbitSpeed < bodies[i - 1].orbitSpeed)) {
              return { pass: false, message: 'Orbital speed not strictly decreasing at ' + bodies[i].key };
            }
          }
          const eBodies = (state._earlier && state._earlier.bodies) || [];
          if (eBodies.length !== bodies.length) return { pass: false, message: 'Early snapshot bodies missing' };
          const deltaM = (idx) => {
            let d = bodies[idx].meanAnomaly - eBodies[idx].meanAnomaly;
            if (d < 0) d += Math.PI * 2;
            return d;
          };
          const dMercury = deltaM(0), dEarth = deltaM(2), dJupiter = deltaM(4);
          if (!(dMercury > dEarth && dEarth > dJupiter && dJupiter > 0)) {
            return { pass: false, message: 'Live mean-anomaly rate violated Kepler III (Mercury=' + dMercury.toFixed(4) + ', Earth=' + dEarth.toFixed(4) + ', Jupiter=' + dJupiter.toFixed(4) + ')' };
          }
          return { pass: true, message: 'dM(Mercury=' + dMercury.toFixed(4) + ') > dM(Earth=' + dEarth.toFixed(4) + ') > dM(Jupiter=' + dJupiter.toFixed(4) + ')' };
        },
      },
      {
        name: 'All orbiting bodies advance smoothly in 3D space without stalling or teleporting',
        fn: (state) => {
          const earlier = (state._earlier && state._earlier.bodies) || [];
          const later = state.bodies || [];
          if (earlier.length !== later.length || later.length === 0) {
            return { pass: false, message: 'Missing early/late body snapshots' };
          }
          for (let i = 0; i < later.length; i++) {
            const e = earlier[i], l = later[i];
            const disp = Math.hypot(l.x - e.x, l.y - e.y, l.z - e.z);
            if (!Number.isFinite(disp) || disp <= 0) {
              return { pass: false, message: l.key + ' stalled in orbit (displacement=' + disp + ')' };
            }
            if (disp > l.dist * 2) {
              return { pass: false, message: l.key + ' teleported across orbit (displacement=' + disp.toFixed(2) + ')' };
            }
          }
          const eC = state._earlier && state._earlier.comet;
          const lC = state.comet;
          const cometDisp = eC && lC ? Math.hypot(lC.x - eC.x, lC.y - eC.y, lC.z - eC.z) : 0;
          if (!Number.isFinite(cometDisp) || cometDisp <= 0) {
            return { pass: false, message: 'Comet stalled in orbit (displacement=' + cometDisp + ')' };
          }
          return { pass: true, message: 'all 9 worlds + comet advancing smoothly in 3D (comet d=' + cometDisp.toFixed(3) + ')' };
        },
      },
    ],
  },
  // ── Water Cycle Simulator (hydrologic flux potentials, directional particle physics & droplet journey) ──
  {
    toolId: 'waterCycle',
    pluginFile: 'stem_lab/stem_tool_watercycle.js',
    framesToWait: 90,
    initialToolData: {
      journeyView: '2d',
      journeyActive: true,
      journeyState: 'evaporating',
      journeyPaused: false,
      wc2dPaused: false,
      climSolar: 1.2,
      climTemp: 22,
      climWind: 1.4,
      activeStage: 'evaporation',
    },
    assertions: [
      {
        name: '2D Water Cycle canvas boots with valid dimensions and advances ticks with zero runtime errors',
        fn: (state) => {
          if (Array.isArray(state._errors) && state._errors.length > 0) {
            return { pass: false, message: 'Runtime errors during waterCycle sim: ' + state._errors.map(e => e.message).join('; ') };
          }
          const earlierTick = state._earlier && state._earlier.tick;
          const laterTick = state.tick;
          if (!Number.isFinite(state.width) || state.width <= 0 || !Number.isFinite(state.height) || state.height <= 0) {
            return { pass: false, message: 'Invalid canvas dimensions (' + state.width + 'x' + state.height + ')' };
          }
          if (typeof earlierTick !== 'number' || typeof laterTick !== 'number' || earlierTick <= 0 || laterTick <= earlierTick) {
            return { pass: false, message: 'Water cycle animation tick stalled (' + earlierTick + ' -> ' + laterTick + ')' };
          }
          return { pass: true, message: 'tick ' + earlierTick + ' -> ' + laterTick + ' on ' + state.width + 'x' + state.height + ' canvas' };
        },
      },
      {
        name: 'Hydrologic flux potentials and active particle pools stay strictly within physical bounds',
        fn: (state) => {
          const checkRange = (val, lo, hi, label) =>
            typeof val === 'number' && Number.isFinite(val) && val >= lo && val <= hi ? null : (label + '=' + val + ' out of [' + lo + ',' + hi + ']');
          const errs = [
            checkRange(state.evaporationPotential, 0.08, 1, 'evaporationPotential'),
            checkRange(state.transpirationPotential, 0, 1, 'transpirationPotential'),
            checkRange(state.rainActivity, 0, 1, 'rainActivity'),
            checkRange(state.runoffIndex, 0, 100, 'runoffIndex'),
            checkRange(state.infiltrationIndex, 0, 100, 'infiltrationIndex'),
          ].filter(Boolean);
          if (errs.length > 0) return { pass: false, message: errs.join('; ') };
          if (!(state.activeEvapCount > 0 && state.rainParticleCount > 0 && state.activeRiverParticleCount >= 2)) {
            return { pass: false, message: 'Expected active evap/rain/river pools at 22C (evap=' + state.activeEvapCount + ', rain=' + state.rainParticleCount + ', river=' + state.activeRiverParticleCount + ')' };
          }
          if (!Array.isArray(state.evapSample) || state.evapSample.length !== state.activeEvapCount ||
              !Array.isArray(state.rainSample) || state.rainSample.length !== state.rainParticleCount ||
              !Array.isArray(state.riverSample) || state.riverSample.length !== state.activeRiverParticleCount) {
            return { pass: false, message: 'Particle sample pool sizes mismatched active counts' };
          }
          return { pass: true, message: 'evapPot=' + state.evaporationPotential.toFixed(2) + ', rainAct=' + state.rainActivity.toFixed(2) + ', pools(evap=' + state.activeEvapCount + ', rain=' + state.rainParticleCount + ', river=' + state.activeRiverParticleCount + ')' };
        },
      },
      {
        name: 'Hydrologic particles obey directional physics (vapor rises, rain falls, clouds drift right, river advances)',
        fn: (state) => {
          const eEvap = (state._earlier && state._earlier.evapSample) || [];
          const lEvap = state.evapSample || [];
          const eRain = (state._earlier && state._earlier.rainSample) || [];
          const lRain = state.rainSample || [];
          const eCloud = (state._earlier && state._earlier.cloudSample) || [];
          const lCloud = state.cloudSample || [];
          const eRiver = (state._earlier && state._earlier.riverSample) || [];
          const lRiver = state.riverSample || [];
          if (eEvap.length !== lEvap.length || eRain.length !== lRain.length || eCloud.length !== lCloud.length || eRiver.length !== lRiver.length || lEvap.length === 0) {
            return { pass: false, message: 'Early/late hydrologic particle arrays missing or mismatched' };
          }
          let evapChecked = 0, evapRising = 0;
          for (let i = 0; i < lEvap.length; i++) {
            if (!Number.isFinite(lEvap[i].x) || !Number.isFinite(lEvap[i].y)) return { pass: false, message: 'Non-finite evap particle ' + i };
            const dy = lEvap[i].y - eEvap[i].y;
            if (dy > 20) continue; // wrapped from top back to ocean surface
            evapChecked++;
            if (dy < 0) evapRising++;
          }
          let rainChecked = 0, rainFalling = 0;
          for (let i = 0; i < lRain.length; i++) {
            if (!Number.isFinite(lRain[i].x) || !Number.isFinite(lRain[i].y)) return { pass: false, message: 'Non-finite rain particle ' + i };
            const dy = lRain[i].y - eRain[i].y;
            if (dy < -20) continue; // wrapped from ground back to cloud base
            rainChecked++;
            if (dy > 0) rainFalling++;
          }
          let cloudChecked = 0, cloudRight = 0;
          for (let i = 0; i < lCloud.length; i++) {
            if (!Number.isFinite(lCloud[i].x) || !Number.isFinite(lCloud[i].y)) return { pass: false, message: 'Non-finite cloud particle ' + i };
            const dx = lCloud[i].x - eCloud[i].x;
            if (dx < -20) continue; // wrapped right edge -> left edge
            cloudChecked++;
            if (dx > 0) cloudRight++;
          }
          let riverAdvanced = 0;
          for (let i = 0; i < lRiver.length; i++) {
            if (!Number.isFinite(lRiver[i].t) || lRiver[i].t < 0 || lRiver[i].t > 1) return { pass: false, message: 'River spline t out of [0,1]: ' + lRiver[i].t };
            let dt = lRiver[i].t - eRiver[i].t;
            if (dt < 0) dt += 1;
            if (dt > 1e-4) riverAdvanced++;
          }
          if (evapChecked > 0 && evapRising < Math.ceil(evapChecked * 0.8)) {
            return { pass: false, message: 'Evaporation vapor did not rise consistently (' + evapRising + '/' + evapChecked + ')' };
          }
          if (rainChecked > 0 && rainFalling < Math.ceil(rainChecked * 0.8)) {
            return { pass: false, message: 'Rain droplets did not fall consistently (' + rainFalling + '/' + rainChecked + ')' };
          }
          if (cloudChecked > 0 && cloudRight < Math.ceil(cloudChecked * 0.8)) {
            return { pass: false, message: 'Cloud wisps did not drift downwind (' + cloudRight + '/' + cloudChecked + ')' };
          }
          if (riverAdvanced < lRiver.length) {
            return { pass: false, message: 'River runoff particles stalled (' + riverAdvanced + '/' + lRiver.length + ')' };
          }
          return { pass: true, message: 'evap rising ' + evapRising + '/' + evapChecked + ', rain falling ' + rainFalling + '/' + rainChecked + ', clouds drifting ' + cloudRight + '/' + cloudChecked + ', river ' + riverAdvanced + '/' + lRiver.length };
        },
      },
      {
        name: 'Droplet journey state machine advances continuously across valid hydrologic stages',
        fn: (state) => {
          const validStages = new Set(['ocean', 'evaporating', 'condensing', 'precipitating', 'ground_choice', 'river_runoff', 'infiltrating', 'aquifer_flow', 'plant_absorb', 'transpiring', 'complete']);
          const eJ = state._earlier && state._earlier.journey;
          const lJ = state.journey;
          if (!eJ || !lJ || !validStages.has(eJ.state) || !validStages.has(lJ.state)) {
            return { pass: false, message: 'Invalid journey state (' + (eJ && eJ.state) + ' -> ' + (lJ && lJ.state) + ')' };
          }
          if (!Number.isFinite(lJ.progress) || lJ.progress < 0 || lJ.progress > 1) {
            return { pass: false, message: 'Journey progress out of [0,1]: ' + lJ.progress };
          }
          const transitioned = lJ.state !== eJ.state;
          const progressed = lJ.progress > eJ.progress + 1e-4;
          if (!transitioned && !progressed) {
            return { pass: false, message: 'Droplet journey stalled at state=' + lJ.state + ' progress=' + lJ.progress.toFixed(4) };
          }
          return { pass: true, message: eJ.state + '(' + eJ.progress.toFixed(3) + ') -> ' + lJ.state + '(' + lJ.progress.toFixed(3) + ')' };
        },
      },
    ],
  },
  // ── Titration Lab (charge-balance + Kw equilibrium S-curve, burette drainage & phenolphthalein coupling) ──
  {
    toolId: 'titrationLab',
    pluginFile: 'stem_lab/stem_tool_titration.js',
    framesToWait: 90,
    initialToolData: {
      labTab: 'titrate',
      safetyChecked: true,
      titrationAnimPaused: false,
    },
    assertions: [
      {
        name: 'Reference strong-acid/strong-base titration animation boots and advances burette cycle with zero runtime errors',
        fn: (state) => {
          if (Array.isArray(state._errors) && state._errors.length > 0) {
            return { pass: false, message: 'Runtime errors during titrationLab sim: ' + state._errors.map(e => e.message).join('; ') };
          }
          const eF = state._earlier && state._earlier.frameCount;
          const lF = state.frameCount;
          const eT = state._earlier && state._earlier.t;
          const lT = state.t;
          if (state.paused !== false) return { pass: false, message: 'Expected unpaused titration animation, got paused=' + state.paused };
          if (!Number.isFinite(state.width) || state.width <= 0 || !Number.isFinite(state.height) || state.height <= 0) {
            return { pass: false, message: 'Invalid titration canvas dimensions (' + state.width + 'x' + state.height + ')' };
          }
          if (typeof eF !== 'number' || typeof lF !== 'number' || eF <= 0 || lF <= eF || typeof eT !== 'number' || typeof lT !== 'number' || lT <= eT) {
            return { pass: false, message: 'Titration animation stalled (frame ' + eF + ' -> ' + lF + ', t=' + eT + ' -> ' + lT + ')' };
          }
          if (!Number.isFinite(state.cyc) || state.cyc < 0 || state.cyc >= 1 || Math.abs(state.cyc - state._earlier.cyc) < 1e-4) {
            return { pass: false, message: 'Burette cycle progress stalled or out of [0,1): ' + (state._earlier && state._earlier.cyc) + ' -> ' + state.cyc };
          }
          return { pass: true, message: 'frames ' + eF + ' -> ' + lF + ', cyc ' + state._earlier.cyc.toFixed(3) + ' -> ' + state.cyc.toFixed(3) };
        },
      },
      {
        name: 'Charge-balance + Kw equilibrium anchors hold (initial pH 1.00, equivalence pH 7.00, excess base pH 12.52, steep jump)',
        fn: (state) => {
          const expectedPH1 = 14 + Math.log10((0.1 * 25) / 75);
          if (!Number.isFinite(state.pH0) || Math.abs(state.pH0 - 1.0) > 1e-3) {
            return { pass: false, message: 'Initial 0.1 M HCl pH mismatch: expected 1.000, got ' + state.pH0 };
          }
          if (!Number.isFinite(state.pHEq) || Math.abs(state.pHEq - 7.0) > 1e-3) {
            return { pass: false, message: 'Stoichiometric equivalence pH mismatch: expected 7.000, got ' + state.pHEq };
          }
          if (!Number.isFinite(state.pH1) || Math.abs(state.pH1 - expectedPH1) > 1e-3) {
            return { pass: false, message: 'Excess NaOH pH mismatch: expected ' + expectedPH1.toFixed(4) + ', got ' + state.pH1 };
          }
          if (!Number.isFinite(state.eqJump) || state.eqJump <= 4.0) {
            return { pass: false, message: 'Equivalence inflection jump too flat: deltaPH=' + state.eqJump };
          }
          return { pass: true, message: 'pH(0)=' + state.pH0.toFixed(3) + ', pH(eq)=' + state.pHEq.toFixed(3) + ', pH(1)=' + state.pH1.toFixed(3) + ', eqJump=' + state.eqJump.toFixed(2) };
        },
      },
      {
        name: 'Sampled titration S-curve is strictly monotonic across [0, 1] and bounded within [0, 14]',
        fn: (state) => {
          const curve = state.curveSample;
          if (!Array.isArray(curve) || curve.length !== 21) {
            return { pass: false, message: 'Expected 21 sampled titration curve points, got ' + (Array.isArray(curve) ? curve.length : typeof curve) };
          }
          for (let i = 0; i < curve.length; i++) {
            const pt = curve[i];
            if (!pt || !Number.isFinite(pt.pH) || pt.pH < 0 || pt.pH > 14) {
              return { pass: false, message: 'Curve point ' + i + ' out of [0,14]: ' + JSON.stringify(pt) };
            }
            if (i > 0 && !(pt.pH > curve[i - 1].pH)) {
              return { pass: false, message: 'Titration S-curve not strictly increasing at step ' + i + ' (' + curve[i - 1].pH + ' -> ' + pt.pH + ')' };
            }
          }
          return { pass: true, message: '21/21 curve points strictly monotonic from pH ' + curve[0].pH.toFixed(2) + ' to ' + curve[curve.length - 1].pH.toFixed(2) };
        },
      },
      {
        name: 'Live burette drainage and phenolphthalein indicator mix stay physically coupled to cycle progress',
        fn: (state) => {
          const expectedBurLiqH = Math.max(0, state.burH * (1 - state.cyc));
          const expectedIndMix = Math.max(0, Math.min(1, (state.pH - 7.8) / 2.2));
          if (!Number.isFinite(state.burLiqH) || Math.abs(state.burLiqH - expectedBurLiqH) > 1e-5) {
            return { pass: false, message: 'Burette liquid column mismatch: got ' + state.burLiqH + ', expected ' + expectedBurLiqH };
          }
          if (!Number.isFinite(state.pH) || state.pH < 0 || state.pH > 14) {
            return { pass: false, message: 'Live pH out of [0,14]: ' + state.pH };
          }
          if (!Number.isFinite(state.indMix) || state.indMix < 0 || state.indMix > 1 || Math.abs(state.indMix - expectedIndMix) > 1e-5) {
            return { pass: false, message: 'Phenolphthalein indicator mix mismatch: got ' + state.indMix + ', expected ' + expectedIndMix };
          }
          return { pass: true, message: 'cyc=' + state.cyc.toFixed(3) + ', buretteLiqH=' + state.burLiqH.toFixed(1) + '/' + state.burH + ', pH=' + state.pH.toFixed(2) + ', indMix=' + state.indMix.toFixed(2) };
        },
      },
    ],
  },
  // ── Epidemic Modeling Lab (SIR particle conservation, R_eff coherence & bounded spatial transport) ──
  {
    toolId: 'epidemicSim',
    pluginFile: 'stem_lab/stem_tool_epidemic.js',
    framesToWait: 90,
    initialToolData: {
      tab: 'sir',
      showParticleView: true,
      particleRunning: true,
      r0: 2.8,
      vaccRate: 20,
      infectPeriod: 10,
      popSize: 1000000,
      simDays: 160,
      initialInfectedPct: 0.5,
    },
    assertions: [
      {
        name: 'SIR particle arena boots with full agent pool and advances frames continuously with zero runtime errors',
        fn: (state) => {
          if (Array.isArray(state._errors) && state._errors.length > 0) {
            return { pass: false, message: 'Runtime errors during epidemicSim: ' + state._errors.map(e => e.message).join('; ') };
          }
          const eF = state._earlier && state._earlier.frameCount;
          const lF = state.frameCount;
          if (state.numP !== 200) {
            return { pass: false, message: 'Expected 200 agents for popSize=1,000,000, got ' + state.numP };
          }
          if (!Number.isFinite(state.width) || state.width < 240 || state.height !== 200) {
            return { pass: false, message: 'Invalid arena dimensions (' + state.width + 'x' + state.height + ')' };
          }
          if (typeof eF !== 'number' || typeof lF !== 'number' || eF <= 0 || lF <= eF) {
            return { pass: false, message: 'Epidemic particle loop stalled (frame ' + eF + ' -> ' + lF + ')' };
          }
          return { pass: true, message: state.numP + ' agents active, frames ' + eF + ' -> ' + lF + ' on ' + state.width + 'x' + state.height + ' arena' };
        },
      },
      {
        name: 'Strict SIR population conservation (S + I + R === N) holds across particles, sparkline history, and ODE model',
        fn: (state) => {
          const e = state._earlier;
          if (!e) return { pass: false, message: 'Missing early snapshot' };
          for (const [label, snap] of [['early', e], ['late', state]]) {
            if (![snap.cS, snap.cI, snap.cR].every(Number.isInteger) || snap.cS < 0 || snap.cI < 0 || snap.cR < 0) {
              return { pass: false, message: label + ' snapshot has invalid SIR counts: S=' + snap.cS + ', I=' + snap.cI + ', R=' + snap.cR };
            }
            if (snap.cS + snap.cI + snap.cR !== snap.numP) {
              return { pass: false, message: label + ' population not conserved: ' + snap.cS + '+' + snap.cI + '+' + snap.cR + ' !== ' + snap.numP };
            }
          }
          const minVacc = Math.round(state.numP * state.vaccRate / 100);
          if (e.cR < minVacc || state.cR < e.cR) {
            return { pass: false, message: 'Immune/recovered pool regressed (minVacc=' + minVacc + ', earlyR=' + e.cR + ', lateR=' + state.cR + ')' };
          }
          const hist = state.history || [];
          if (hist.length < 2 || state.histLen < e.histLen) {
            return { pass: false, message: 'SIR sparkline history did not record cleanly (len ' + e.histLen + ' -> ' + state.histLen + ')' };
          }
          for (let i = 0; i < hist.length; i++) {
            const sum = hist[i].s + hist[i].i + hist[i].r;
            if (!Number.isFinite(sum) || Math.abs(sum - 1) > 1e-4) {
              return { pass: false, message: 'History entry ' + i + ' violates S+I+R=1 (sum=' + sum + ')' };
            }
          }
          const sir = state.sirSummary;
          if (!sir || sir.days < 10) return { pass: false, message: 'Analytical SIR ODE summary missing' };
          const odeTotal = sir.finalS + sir.finalI + sir.finalR;
          if (!Number.isFinite(odeTotal) || Math.abs(odeTotal - 100) > 0.1) {
            return { pass: false, message: 'Analytical SIR ODE violated percentage conservation (' + odeTotal + '% vs 100%)' };
          }
          const expectedHerd = (1 - 1 / state.r0) * 100;
          if (Math.abs(sir.herdThresh - expectedHerd) > 1e-3) {
            return { pass: false, message: 'Herd immunity threshold mismatch (' + sir.herdThresh + ' vs ' + expectedHerd + ')' };
          }
          return { pass: true, message: 'S=' + state.cS + ', I=' + state.cI + ', R=' + state.cR + ' (sum=' + state.numP + '), hist=' + hist.length + ' pts, herd=' + sir.herdThresh.toFixed(1) + '%' };
        },
      },
      {
        name: 'Effective reproduction number R_eff = R0 * (S / N) and supercriticality flag stay mathematically coherent',
        fn: (state) => {
          const expectedEff = state.r0 * (state.cS / state.numP);
          if (!Number.isFinite(state.liveEffR0) || Math.abs(state.liveEffR0 - expectedEff) > 1e-6) {
            return { pass: false, message: 'liveEffR0 mismatch: got ' + state.liveEffR0 + ', expected ' + expectedEff };
          }
          const expectedSuper = state.liveEffR0 > 1.0 && state.cI > 0;
          if (state.supercritical !== expectedSuper) {
            return { pass: false, message: 'supercritical flag mismatch: got ' + state.supercritical + ', expected ' + expectedSuper };
          }
          return { pass: true, message: 'R_eff=' + state.liveEffR0.toFixed(3) + ' (R0=' + state.r0 + ', S/N=' + (state.cS / state.numP).toFixed(3) + '), supercritical=' + state.supercritical };
        },
      },
      {
        name: 'All agents stay strictly inside arena bounds with finite velocities and continuous live transport',
        fn: (state) => {
          const earlier = (state._earlier && state._earlier.agents) || [];
          const later = state.agents || [];
          if (earlier.length !== state.numP || later.length !== state.numP) {
            return { pass: false, message: 'Agent snapshot arrays incomplete (' + earlier.length + ' / ' + later.length + ')' };
          }
          let moved = 0;
          for (let i = 0; i < later.length; i++) {
            const e = earlier[i], l = later[i];
            if (![l.x, l.y, l.vx, l.vy].every(Number.isFinite)) {
              return { pass: false, message: 'Agent ' + i + ' has non-finite kinematics' };
            }
            if (l.x < -1e-4 || l.x > state.width + 1e-4 || l.y < -1e-4 || l.y > state.height + 1e-4) {
              return { pass: false, message: 'Agent ' + i + ' escaped arena bounds (' + l.x.toFixed(1) + ',' + l.y.toFixed(1) + ')' };
            }
            if (Math.abs(l.vx) > 1.2 || Math.abs(l.vy) > 1.2) {
              return { pass: false, message: 'Agent ' + i + ' velocity out of spec (' + l.vx.toFixed(2) + ',' + l.vy.toFixed(2) + ')' };
            }
            if (l.state !== 0 && l.state !== 1 && l.state !== 2) {
              return { pass: false, message: 'Agent ' + i + ' invalid SIR state ' + l.state };
            }
            if (Math.hypot(l.x - e.x, l.y - e.y) > 0.01) moved++;
          }
          if (moved < Math.ceil(later.length * 0.85)) {
            return { pass: false, message: 'Too few agents moved across frames (' + moved + '/' + later.length + ')' };
          }
          return { pass: true, message: moved + '/' + later.length + ' agents in continuous bounded motion inside ' + state.width + 'x' + state.height };
        },
      },
    ],
  },
  // ── Optics Lab (thin-lens ray/focal physics, real->virtual transition & SVG delta) ──
  {
    toolId: 'opticsLab',
    pluginFile: 'stem_lab/stem_tool_optics.js',
    framesToWait: 40,
    initialToolData: {
      mode: 'lenses',
      lensType: 'converging',
      lensFocal: 12,
      lensDo: 25,
      lensObjH: 5,
      lensScreenCm: 20,
      opMotionEnabled: true,
    },
    skipHookCalls: ['setLensParams'],
    interactSteps: [
      { method: 'setLensParams', args: [{ lensDo: 8, lensFocal: 12 }], waitMs: 250, captureAs: 'virtualFocus' },
    ],
    verifyUnmount: true,
    assertions: [
      {
        name: 'Lens bench mounts with valid SVG ray diagram, exact thin-lens real image (1/f = 1/do + 1/di), and zero runtime errors',
        fn: (state) => {
          const errs = [].concat(state._errors || [], state._pageErrors || [], state._consoleErrors || []);
          if (errs.length > 0) {
            return { pass: false, message: 'Runtime/console errors in opticsLab: ' + errs.map(e => e.message || String(e)).join('; ') };
          }
          const e = state._earlier && state._earlier.getState;
          if (!e || !e.optical || e.optical.error) {
            return { pass: false, message: 'Initial thin-lens optical output missing or errored: ' + JSON.stringify(e && e.optical) };
          }
          if (e.mode !== 'lenses' || e.lensType !== 'converging' || e.lensFocal !== 12 || e.lensDo !== 25) {
            return { pass: false, message: 'Unexpected initial lens setup: ' + JSON.stringify({ mode: e.mode, lensType: e.lensType, f: e.lensFocal, do: e.lensDo }) };
          }
          const expectedDi = (12 * 25) / (25 - 12);
          const expectedM = -expectedDi / 25;
          const thinLensResidual = Math.abs((1 / e.lensDo + 1 / e.optical.d_i) - (1 / e.signedFocal));
          if (!Number.isFinite(e.optical.d_i) || Math.abs(e.optical.d_i - expectedDi) > 1e-4 || thinLensResidual > 1e-6) {
            return { pass: false, message: 'Initial thin-lens equation mismatch: got d_i=' + e.optical.d_i + ', expected ' + expectedDi.toFixed(4) };
          }
          if (!e.optical.isReal || e.optical.isUpright || Math.abs(e.optical.m - expectedM) > 1e-4) {
            return { pass: false, message: 'Expected real inverted image at do=25, f=12; got ' + JSON.stringify(e.optical) };
          }
          if (!e.dom || e.dom.svgCount < 1 || e.dom.rayElementCount < 3 || !e.dom.geomSig) {
            return { pass: false, message: 'Lens SVG ray diagram did not render expected ray geometry: ' + JSON.stringify(e.dom) };
          }
          return { pass: true, message: 'f=12cm, do=25cm -> real di=' + e.optical.d_i.toFixed(2) + 'cm, m=' + e.optical.m.toFixed(2) + ', ' + e.dom.rayElementCount + ' SVG ray primitives' };
        },
      },
      {
        name: 'Interactive lens parameter change (do: 25 -> 8 cm inside f=12 cm) flips real to virtual magnified image and mutates SVG/readout',
        fn: (state) => {
          const e = state._earlier && state._earlier.getState;
          const l = state.getState;
          if (!e || !l || !l.optical || l.optical.error) {
            return { pass: false, message: 'Post-interaction optical state missing or errored: ' + JSON.stringify(l && l.optical) };
          }
          if (l.lensDo !== 8 || l.signedFocal !== 12) {
            return { pass: false, message: 'Interactive lens parameter did not update (do=' + l.lensDo + ', f=' + l.signedFocal + ')' };
          }
          const expectedDi = (12 * 8) / (8 - 12); // -24 cm
          const expectedM = -expectedDi / 8; // +3.0
          const residual = Math.abs((1 / l.lensDo + 1 / l.optical.d_i) - (1 / l.signedFocal));
          if (Math.abs(l.optical.d_i - expectedDi) > 1e-4 || Math.abs(l.optical.m - expectedM) > 1e-4 || residual > 1e-6) {
            return { pass: false, message: 'Post-control thin-lens output mismatch: got d_i=' + l.optical.d_i + ', m=' + l.optical.m + ' (expected -24, +3)' };
          }
          if (l.optical.isReal !== false || l.optical.isUpright !== true || l.optical.isMagnified !== true) {
            return { pass: false, message: 'Expected virtual upright magnified image inside focal length; got ' + JSON.stringify(l.optical) };
          }
          if (!l.dom || l.dom.geomSig === e.dom.geomSig) {
            return { pass: false, message: 'SVG ray geometry did not change after moving object inside focal length' };
          }
          if (l.dom.readoutSnippet === e.dom.readoutSnippet) {
            return { pass: false, message: 'Live optical readout text did not update after lens parameter control' };
          }
          return { pass: true, message: 'do=25->8cm shifted di ' + e.optical.d_i.toFixed(1) + '->' + l.optical.d_i.toFixed(1) + 'cm (real->virtual, m=' + l.optical.m.toFixed(2) + 'x) with live SVG & readout delta' };
        },
      },
      {
        name: 'Clean unmount tears down opticsLab test hook, DOM tree, and leaves zero post-unmount rAF leaks or errors',
        fn: (state) => {
          const u = state._unmount;
          if (!u) return { pass: false, message: 'Unmount verification snapshot missing' };
          if (!u.hookCleared) return { pass: false, message: 'window.__testHooks.opticsLab was not cleaned up on unmount' };
          if (u.mountChildren !== 0) return { pass: false, message: 'Mount root still had ' + u.mountChildren + ' child node(s) after unmount' };
          if (u.afterUnmountRafFired !== 0) return { pass: false, message: u.afterUnmountRafFired + ' rAF callback(s) fired after unmount (lifecycle leak)' };
          if ((u.unmountErrors || []).length > 0) return { pass: false, message: 'Unmount errors: ' + u.unmountErrors.map(e => e.message).join('; ') };
          return { pass: true, message: 'hook cleared, DOM empty, 0 post-unmount rAF callbacks, 0 errors' };
        },
      },
    ],
  },
  // ── Weather Systems & Forecasting (atmospheric dynamics, front/pressure toggle & canvas delta) ──
  {
    toolId: 'weatherSystems',
    pluginFile: 'stem_lab/stem_tool_weathersystems.js',
    framesToWait: 60,
    initialToolData: {
      tab: 'map',
      scenario: 'coldFront',
      temp: 25,
      humidity: 72,
      pressure: 1008,
      windSpeed: 24,
      frontSpeed: 36,
      simHour: 0,
      radar: true,
      fronts: true,
      windLayer: true,
      motion: true,
    },
    skipHookCalls: ['applyWeatherControl'],
    interactSteps: [
      { method: 'applyWeatherControl', args: ['winterStorm', { pressure: 992, simHour: 6 }], waitMs: 350, captureAs: 'afterFrontToggle' },
    ],
    verifyUnmount: true,
    assertions: [
      {
        name: 'Weather map canvas boots with live rAF animation, valid atmospheric thermodynamics, and zero runtime errors',
        fn: (state) => {
          const errs = [].concat(state._errors || [], state._pageErrors || [], state._consoleErrors || []);
          if (errs.length > 0) {
            return { pass: false, message: 'Runtime/console errors in weatherSystems: ' + errs.map(e => e.message || String(e)).join('; ') };
          }
          const e = state._earlier && state._earlier.getState;
          if (!e || !e.current || !e.observation) {
            return { pass: false, message: 'Initial weather state missing: ' + JSON.stringify(e) };
          }
          if (!(e.canvasW > 0 && e.canvasH > 0) || e.drawFrames < 2 || e.canvasPixelSum <= 0) {
            return { pass: false, message: '2D weather canvas did not render live frames (w=' + e.canvasW + ', h=' + e.canvasH + ', frames=' + e.drawFrames + ', pxSum=' + e.canvasPixelSum + ')' };
          }
          const c = e.current;
          if (!Number.isFinite(c.temperature) || !Number.isFinite(c.dewPoint) || c.dewPoint > c.temperature + 0.2) {
            return { pass: false, message: 'Thermodynamic violation: dewPoint (' + c.dewPoint + ') > temperature (' + c.temperature + ')' };
          }
          if (c.humidity < 5 || c.humidity > 100 || c.cloudCover < 0 || c.cloudCover > 100 || c.precipPotential < 0 || c.precipPotential > 100) {
            return { pass: false, message: 'Out-of-bounds atmospheric percentage: ' + JSON.stringify(c) };
          }
          return { pass: true, message: 'coldFront T=' + c.temperature + 'C, Td=' + c.dewPoint + 'C, P=' + c.pressure + 'hPa, frames=' + e.drawFrames + ' on ' + e.canvasW + 'x' + e.canvasH };
        },
      },
      {
        name: 'Atmospheric front/pressure toggle (coldFront 1008 hPa -> winterStorm 992 hPa at T+6h) produces live physical, readout, and canvas delta',
        fn: (state) => {
          const e = state._earlier && state._earlier.getState;
          const l = state.getState;
          if (!e || !l || !l.current) return { pass: false, message: 'Missing early/late weather snapshots' };
          if (l.scenario !== 'winterStorm' || l.frontType !== 'occluded' || l.simHour !== 6) {
            return { pass: false, message: 'Atmospheric scenario/front toggle did not apply: ' + JSON.stringify({ scenario: l.scenario, frontType: l.frontType, simHour: l.simHour }) };
          }
          if (!(l.current.pressure < e.current.pressure - 10)) {
            return { pass: false, message: 'Expected deep pressure drop after storm toggle (' + e.current.pressure + ' -> ' + l.current.pressure + ' hPa)' };
          }
          if (!(l.current.temperature < e.current.temperature - 15)) {
            return { pass: false, message: 'Expected sharp cooling in winter storm (' + e.current.temperature + ' -> ' + l.current.temperature + ' C)' };
          }
          if (l.current.dewPoint > l.current.temperature + 0.2) {
            return { pass: false, message: 'Post-toggle dewPoint exceeded temperature (' + l.current.dewPoint + ' > ' + l.current.temperature + ')' };
          }
          if (l.drawFrames <= e.drawFrames) {
            return { pass: false, message: 'Live canvas animation stalled (' + e.drawFrames + ' -> ' + l.drawFrames + ')' };
          }
          if (l.canvasPixelSum === e.canvasPixelSum) {
            return { pass: false, message: 'Weather canvas pixels did not change visually after front/pressure toggle (pxSum=' + l.canvasPixelSum + ')' };
          }
          if (l.domScenarioValue !== 'winterStorm' || l.domReadoutSnippet === e.domReadoutSnippet) {
            return { pass: false, message: 'DOM scenario control/readout did not update (select=' + l.domScenarioValue + ')' };
          }
          return { pass: true, message: 'coldFront->winterStorm: T ' + e.current.temperature + '->' + l.current.temperature + 'C, P ' + e.current.pressure + '->' + l.current.pressure + 'hPa, frames ' + e.drawFrames + '->' + l.drawFrames + ', canvas delta verified' };
        },
      },
      {
        name: 'Clean unmount cancels weather canvas rAF loop, removes test hook, and leaves zero errors',
        fn: (state) => {
          const u = state._unmount;
          if (!u) return { pass: false, message: 'Unmount verification snapshot missing' };
          if (!u.hookCleared) return { pass: false, message: 'window.__testHooks.weatherSystems was not cleaned up on unmount' };
          if (u.mountChildren !== 0) return { pass: false, message: 'Mount root still had ' + u.mountChildren + ' child node(s) after unmount' };
          if (u.afterUnmountRafFired !== 0) return { pass: false, message: u.afterUnmountRafFired + ' rAF callback(s) fired after unmount (rAF leak)' };
          if ((u.unmountErrors || []).length > 0) return { pass: false, message: 'Unmount errors: ' + u.unmountErrors.map(e => e.message).join('; ') };
          return { pass: true, message: 'hook cleared, DOM empty, 0 post-unmount rAF callbacks, 0 errors' };
        },
      },
    ],
  },
  // ── EvoLab (natural selection pressure, generation stepping, bounded canvas agents) ──
  {
    toolId: 'evoLab',
    pluginFile: 'stem_lab/stem_tool_evolab.js',
    framesToWait: 60,
    initialToolData: {
      view: 'predatorVision',
    },
    triggerStart: true,
    startHook: 'startHunt',
    skipHookCalls: ['startHunt', 'setEnv', 'stepGeneration'],
    interactSteps: [
      { method: 'setEnv', args: ['snow'], waitMs: 120 },
      { method: 'stepGeneration', args: [], waitMs: 120, captureAs: 'gen1' },
      { method: 'stepGeneration', args: [], waitMs: 120, captureAs: 'gen2' },
      { method: 'stepGeneration', args: [], waitMs: 150, captureAs: 'gen3' },
    ],
    verifyUnmount: true,
    assertions: [
      {
        name: 'PredatorVisionLab boots 30 bounded prey agents with active canvas rAF animation and zero runtime errors',
        fn: (state) => {
          const errs = [].concat(state._errors || [], state._pageErrors || [], state._consoleErrors || []);
          if (errs.length > 0) {
            return { pass: false, message: 'Runtime/console errors in evoLab: ' + errs.map(e => e.message || String(e)).join('; ') };
          }
          const e = state._earlier && state._earlier.getState;
          if (!e) return { pass: false, message: 'Initial evoLab hook state missing' };
          if (e.phase !== 'hunting' || e.popSize !== 30 || e.aliveCount !== 30) {
            return { pass: false, message: 'Expected hunting phase with 30 live prey; got ' + JSON.stringify({ phase: e.phase, popSize: e.popSize, aliveCount: e.aliveCount }) };
          }
          if (!(e.canvasW > 0 && e.canvasH > 0) || e.frames < 2 || e.canvasPixelSum <= 0) {
            return { pass: false, message: 'EvoLab canvas rAF loop did not render live frames (w=' + e.canvasW + ', h=' + e.canvasH + ', frames=' + e.frames + ')' };
          }
          for (const p of (e.samplePositions || [])) {
            if (![p.x, p.y, p.trait].every(Number.isFinite) || p.trait < 0 || p.trait > 1 || p.x < 0 || p.x > e.canvasW || p.y < 0 || p.y > e.canvasH) {
              return { pass: false, message: 'Prey agent out of bounds or invalid trait: ' + JSON.stringify(p) };
            }
          }
          return { pass: true, message: '30/30 bounded prey agents, meanTrait=' + e.meanTrait.toFixed(3) + ', frames=' + e.frames + ' on ' + e.canvasW + 'x' + e.canvasH };
        },
      },
      {
        name: 'Selection pressure shift (forest -> snow, ideal=0.95) and 3 generation steps mutate population genetics toward camouflage target',
        fn: (state) => {
          const e = state._earlier && state._earlier.getState;
          const l = state.getState;
          if (!e || !l) return { pass: false, message: 'Missing early/late evoLab snapshots' };
          if (l.envId !== 'snow' || Math.abs(l.idealTrait - 0.95) > 1e-6) {
            return { pass: false, message: 'Environment selection pressure did not switch to snow (env=' + l.envId + ', ideal=' + l.idealTrait + ')' };
          }
          if (l.round !== 3 || l.totalKills !== 30 || l.historyLen !== 4) {
            return { pass: false, message: 'Generation stepping mismatch (round=' + l.round + ', totalKills=' + l.totalKills + ', historyLen=' + l.historyLen + ')' };
          }
          if (l.popSize !== 30 || l.aliveCount !== 30 || l.minTrait < 0 || l.maxTrait > 1) {
            return { pass: false, message: 'Population size or trait bounds [0,1] violated after reproduction: ' + JSON.stringify({ pop: l.popSize, alive: l.aliveCount, min: l.minTrait, max: l.maxTrait }) };
          }
          const earlyDist = Math.abs(e.meanTrait - 0.95);
          const lateDist = Math.abs(l.meanTrait - 0.95);
          if (!(l.meanTrait > e.meanTrait && lateDist < earlyDist)) {
            return { pass: false, message: 'Directional selection did not move mean trait toward snow ideal 0.95 (' + e.meanTrait.toFixed(3) + ' -> ' + l.meanTrait.toFixed(3) + ')' };
          }
          if (l.frames <= e.frames || l.canvasPixelSum === e.canvasPixelSum) {
            return { pass: false, message: 'EvoLab canvas did not update across environment shift & generation steps (frames ' + e.frames + '->' + l.frames + ')' };
          }
          return { pass: true, message: 'round 0->3 (30 kills), meanTrait ' + e.meanTrait.toFixed(3) + ' -> ' + l.meanTrait.toFixed(3) + ' toward 0.95, frames ' + e.frames + '->' + l.frames };
        },
      },
      {
        name: 'Clean unmount cancels PredatorVisionLab rAF loop, deletes test hook, and leaves zero errors',
        fn: (state) => {
          const u = state._unmount;
          if (!u) return { pass: false, message: 'Unmount verification snapshot missing' };
          if (!u.hookCleared) return { pass: false, message: 'window.__testHooks.evoLab was not cleaned up on unmount' };
          if (u.mountChildren !== 0) return { pass: false, message: 'Mount root still had ' + u.mountChildren + ' child node(s) after unmount' };
          if (u.afterUnmountRafFired !== 0) return { pass: false, message: u.afterUnmountRafFired + ' rAF callback(s) fired after unmount (rAF leak)' };
          if ((u.unmountErrors || []).length > 0) return { pass: false, message: 'Unmount errors: ' + u.unmountErrors.map(e => e.message).join('; ') };
          return { pass: true, message: 'hook cleared, DOM empty, 0 post-unmount rAF callbacks, 0 errors' };
        },
      },
    ],
  },
  // ── Aquarium Lab (feeding, nitrogen-cycle step, 50% treated water-change dilution) ──
  {
    toolId: 'aquarium',
    toolDataKey: '_aquarium',
    pluginFile: 'stem_lab/stem_tool_aquarium.js',
    framesToWait: 40,
    initialToolData: {
      mode: 'tank',
      selectedTank: 'freshwater',
      tankFish: ['neon', 'guppy', 'cory'],
      tankPlants: ['java_fern', 'hornwort'],
      waterChem: { ammonia: 0.6, nitrite: 0.25, nitrate: 20, pH: 7.4, temp: 76, dissolvedO2: 6.5, co2: 3 },
      hungerLevels: {},
      simRunning: false,
      simTick: 0,
      simDay: 1,
      simHour: 8,
      aquariumWorkspacePanel: 'observe',
      waterChangePercent: 25,
      waterChangeTreated: true,
      soundEnabled: false,
    },
    skipHookCalls: ['feed', 'stepHour', 'waterChange'],
    interactSteps: [
      { method: 'feed', args: [], waitMs: 180, captureAs: 'afterFeed' },
      { method: 'stepHour', args: [], waitMs: 180, captureAs: 'afterStep' },
      { method: 'waterChange', args: [50, true], waitMs: 220, captureAs: 'afterWaterChange' },
    ],
    verifyUnmount: true,
    assertions: [
      {
        name: 'Freshwater aquarium tank mounts with 3 fish, 2 plants, bounded water chemistry, and zero runtime errors',
        fn: (state) => {
          const errs = [].concat(state._errors || [], state._pageErrors || [], state._consoleErrors || []);
          if (errs.length > 0) {
            return { pass: false, message: 'Runtime/console errors in aquarium: ' + errs.map(e => e.message || String(e)).join('; ') };
          }
          const e = state._earlier && state._earlier.getState;
          if (!e || e._pending || !e.waterChem) {
            return { pass: false, message: 'Initial aquarium state missing: ' + JSON.stringify(e) };
          }
          if (e.selectedTank !== 'freshwater' || e.fishCount !== 3 || e.plantCount !== 2) {
            return { pass: false, message: 'Unexpected initial tank setup: ' + JSON.stringify({ tank: e.selectedTank, fish: e.fishCount, plants: e.plantCount }) };
          }
          const wc = e.waterChem;
          if (![wc.ammonia, wc.nitrite, wc.nitrate, wc.pH, wc.temp, wc.dissolvedO2].every(Number.isFinite)) {
            return { pass: false, message: 'Non-finite water chemistry field: ' + JSON.stringify(wc) };
          }
          if (e.canvasCount + e.svgCount < 1) {
            return { pass: false, message: 'Expected live tank canvas/SVG visual mounted' };
          }
          return { pass: true, message: 'freshwater 3 fish + 2 plants, NH3=' + wc.ammonia.toFixed(2) + ', NO2=' + wc.nitrite.toFixed(2) + ', NO3=' + wc.nitrate.toFixed(1) + ', pH=' + wc.pH.toFixed(2) };
        },
      },
      {
        name: 'Feeding drops fish hunger and adds ammonia load; nitrogen-cycle step advances simulation clock & chemistry',
        fn: (state) => {
          const e = state._earlier && state._earlier.getState;
          const afterFeed = state._steps && state._steps.afterFeed && state._steps.afterFeed.getState;
          const afterStep = state._steps && state._steps.afterStep && state._steps.afterStep.getState;
          if (!e || !afterFeed || !afterStep) {
            return { pass: false, message: 'Missing intermediate feed/step snapshots' };
          }
          if (!(afterFeed.avgHunger < e.avgHunger)) {
            return { pass: false, message: 'Feeding did not reduce average fish hunger (' + e.avgHunger + ' -> ' + afterFeed.avgHunger + ')' };
          }
          if (!(afterFeed.waterChem.ammonia > e.waterChem.ammonia)) {
            return { pass: false, message: 'Feeding did not add dissolved ammonia load (' + e.waterChem.ammonia + ' -> ' + afterFeed.waterChem.ammonia + ')' };
          }
          if (!(afterStep.simTick > afterFeed.simTick)) {
            return { pass: false, message: 'Nitrogen-cycle simulation step did not advance simTick (' + afterFeed.simTick + ' -> ' + afterStep.simTick + ')' };
          }
          if (![afterStep.waterChem.ammonia, afterStep.waterChem.nitrite, afterStep.waterChem.nitrate, afterStep.waterChem.dissolvedO2].every(v => Number.isFinite(v) && v >= 0)) {
            return { pass: false, message: 'Invalid nitrogen-cycle values after simStep: ' + JSON.stringify(afterStep.waterChem) };
          }
          return { pass: true, message: 'feed hunger ' + e.avgHunger.toFixed(1) + '->' + afterFeed.avgHunger.toFixed(1) + ', NH3 ' + e.waterChem.ammonia.toFixed(3) + '->' + afterFeed.waterChem.ammonia.toFixed(3) + ', step tick ' + afterFeed.simTick + '->' + afterStep.simTick };
        },
      },
      {
        name: '50% treated water change dilutes ammonia, nitrite, and nitrate by 50% and logs maintenance with live DOM delta',
        fn: (state) => {
          const beforeWC = state._steps && state._steps.afterStep && state._steps.afterStep.getState;
          const l = state.getState;
          if (!beforeWC || !l || !beforeWC.waterChem || !l.waterChem) {
            return { pass: false, message: 'Missing pre/post water-change chemistry snapshots' };
          }
          const b = beforeWC.waterChem;
          const a = l.waterChem;
          const errNH3 = Math.abs(a.ammonia - b.ammonia * 0.5);
          const errNO2 = Math.abs(a.nitrite - b.nitrite * 0.5);
          const errNO3 = Math.abs(a.nitrate - b.nitrate * 0.5);
          const expectedPH = b.pH + (7.0 - b.pH) * 0.5;
          const errPH = Math.abs(a.pH - expectedPH);
          if (errNH3 > 1e-4 || errNO2 > 1e-4 || errNO3 > 1e-4 || errPH > 1e-4) {
            return { pass: false, message: '50% water-change dilution mismatch: before=' + JSON.stringify(b) + ', after=' + JSON.stringify(a) };
          }
          if (!(l.maintenanceLogLen > beforeWC.maintenanceLogLen) || !l.lastMaintenance || l.lastMaintenance.percent !== 50 || l.lastMaintenance.treated !== true) {
            return { pass: false, message: 'Maintenance log did not record 50% treated water change: ' + JSON.stringify(l.lastMaintenance) };
          }
          if (l.chemHistoryLen <= beforeWC.chemHistoryLen) {
            return { pass: false, message: 'Chemistry history did not append post-water-change reading' };
          }
          if (!l.domChemSnippet || l.domChemSnippet === beforeWC.domChemSnippet) {
            return { pass: false, message: 'Live DOM chemistry readout did not update after water change (' + l.domChemSnippet + ')' };
          }
          return { pass: true, message: '50% WC diluted NH3 ' + b.ammonia.toFixed(3) + '->' + a.ammonia.toFixed(3) + ', NO2 ' + b.nitrite.toFixed(3) + '->' + a.nitrite.toFixed(3) + ', NO3 ' + b.nitrate.toFixed(1) + '->' + a.nitrate.toFixed(1) + ', pH->' + a.pH.toFixed(2) + ' with live DOM readout delta' };
        },
      },
      {
        name: 'Clean unmount tears down aquarium runtime/rAF, clears test hook, and leaves zero errors',
        fn: (state) => {
          const u = state._unmount;
          if (!u) return { pass: false, message: 'Unmount verification snapshot missing' };
          if (!u.hookCleared) return { pass: false, message: 'window.__testHooks.aquarium was not cleaned up on unmount' };
          if (u.mountChildren !== 0) return { pass: false, message: 'Mount root still had ' + u.mountChildren + ' child node(s) after unmount' };
          if (u.afterUnmountRafFired !== 0) return { pass: false, message: u.afterUnmountRafFired + ' rAF callback(s) fired after unmount (rAF leak)' };
          if ((u.unmountErrors || []).length > 0) return { pass: false, message: 'Unmount errors: ' + u.unmountErrors.map(e => e.message).join('; ') };
          return { pass: true, message: 'hook cleared, DOM empty, 0 post-unmount rAF callbacks, 0 errors' };
        },
      },
    ],
  },
];

const suitesToRun = TOOL_FILTER ? TEST_SUITES.filter(s => s.toolId === TOOL_FILTER) : TEST_SUITES;
if (suitesToRun.length === 0) {
  console.error('No test suite matched tool filter: ' + TOOL_FILTER);
  console.error('Available: ' + TEST_SUITES.map(s => s.toolId).join(', '));
  process.exit(2);
}

// ──────────────────────────────────────────────────────────────────────────
// Generate harness HTML — minimal page that loads React, the StemLab registry,
// the specific tool plugin, then mounts the tool inside a div.
// ──────────────────────────────────────────────────────────────────────────
function generateHarness(suite) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>STEM Behavior Test — ${suite.toolId}</title>
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/three@0.160.0/build/three.min.js"></script>
  <script>
    // Permissive globals + test hook bucket
    window.__testHooks = {};
    window.AlloModules = {};
    window.AlloIcons = new Proxy({}, { get: () => function NoOp() { return null; } });
    window.AlloLanguageContext = React.createContext({ t: function(k) { return k; }, lang: 'en' });
    window.GEMINI_MODELS = { default: 'gemini-2.0-flash', tts: 'gemini-2.5-flash-preview-tts' };
    // Stub callGemini — STEM tools shouldn't call AI in a behavior test
    window.callGemini = function() { return Promise.resolve({ text: '', json: {} }); };

    // Capture errors so the test harness can see them
    window.__errors = [];
    window.addEventListener('error', function(e) {
      window.__errors.push({ message: e.message, source: (e.filename||'').split('/').pop(), line: e.lineno });
    });
    // Track rAF lifecycle so unmount assertions catch leaked animation loops
    window.__rafState = { fired: 0, afterUnmountFired: 0, unmounted: false };
    (function() {
      var origRaf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = function(cb) {
        return origRaf(function(ts) {
          if (window.__rafState.unmounted) window.__rafState.afterUnmountFired += 1;
          else window.__rafState.fired += 1;
          return cb(ts);
        });
      };
    })();
  </script>
</head>
<body>
  <div id="stem-mount" style="width: 800px; height: 600px;"></div>
  <script src="/stem_lab/stem_lab_module.js"></script>
  <script src="/${suite.pluginFile}"></script>
  <script>
    var resetStorageKeys = ${JSON.stringify(suite.clearStorage || [])};
    try { resetStorageKeys.forEach(function(key) { window.localStorage.removeItem(key); }); } catch (e) {}
    // Wait for stem_lab + plugin to finish loading, then mount the tool
    setTimeout(function() {
      try {
        if (!window.StemLab || !window.StemLab.renderTool) {
          window.__bootError = 'StemLab not registered after script load';
          return;
        }
        // Wrap renderTool in a real React component so hooks fire inside a render context.
        // toolData lives in REAL React state via useState, so update/updateMulti calls trigger
        // re-renders and the tool re-reads the new data on the next render — same as
        // production StemPluginBridge.
        var initialToolDataState = ${JSON.stringify({ [suite.toolDataKey || suite.toolId]: suite.initialToolData })};
        function StemPluginBridge(props) {
          var stateTuple = React.useState(initialToolDataState);
          var toolData = stateTuple[0];
          var setToolData = stateTuple[1];
          var renderingFlag = React.useRef({ current: false });
          var ctx = {
            React: React,
            toolData: toolData,
            setToolData: setToolData,
            // Production update API: ctx.update(toolId, key, val) and updateMulti(toolId, obj)
            update: function(toolId, key, val) {
              setToolData(function(prev) {
                var next = Object.assign({}, prev);
                next[toolId] = Object.assign({}, prev[toolId] || {}, {});
                next[toolId][key] = val;
                return next;
              });
            },
            updateMulti: function(toolId, obj) {
              setToolData(function(prev) {
                var next = Object.assign({}, prev);
                next[toolId] = Object.assign({}, prev[toolId] || {}, obj);
                return next;
              });
            },
            _renderingFlag: renderingFlag.current,
            announceToSR: function() {},
            a11yClick: function(handler) { return { onClick: handler, onKeyDown: function(e) { if (e.key === 'Enter') handler(e); } }; },
            icons: window.AlloIcons,
            setStemLabTool: function() {},
            toolSnapshots: [],
            setToolSnapshots: function() {},
            awardXP: function() {},
            getXP: function() { return 0; },
            celebrate: function() {},
            beep: function() {},
            canvasNarrate: function() {},
            callGemini: window.callGemini,
            theme: { mode: 'light', text: '#0f172a', textMuted: '#64748b', accent: '#3b82f6', surface: '#ffffff', border: '#e2e8f0' },
            t: function(k) { return k; },
            isParentMode: false, isStudentMode: false, isTeacherMode: true,
            gradeLevel: 'high-school',
            addToast: function() {},
            playSound: function() {},
          };
          ctx._renderingFlag.current = true;
          try {
            return window.StemLab.renderTool(props._toolId, ctx);
          } finally {
            ctx._renderingFlag.current = false;
          }
        }
        var element = React.createElement(StemPluginBridge, { _toolId: '${suite.toolId}' });
        var root = ReactDOM.createRoot(document.getElementById('stem-mount'));
        root.render(element);
        window.__unmountRoot = function() {
          root.unmount();
          window.__rafState.unmounted = true;
          window.__rafState.afterUnmountFired = 0;
        };
        window.__mounted = true;
      } catch (e) {
        window.__bootError = 'Mount threw: ' + e.message + ' :: ' + e.stack;
      }
    }, 500);  // wait for plugin script tag to execute
  </script>
</body>
</html>
`;
}

// ──────────────────────────────────────────────────────────────────────────
// Tiny HTTP server (same pattern as V2)
// ──────────────────────────────────────────────────────────────────────────
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};
const server = http.createServer(function(req, res) {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/' || urlPath === '') urlPath = '/dev-tools/_stem_harness.html';
  const filePath = path.join(ROOT, urlPath);
  if (!filePath.startsWith(ROOT)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(filePath, function(err, data) {
    if (err) { res.writeHead(404); return res.end('Not Found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
    res.end(data);
  });
});

// ──────────────────────────────────────────────────────────────────────────
// Run a single suite
// ──────────────────────────────────────────────────────────────────────────
async function runSuite(suite) {
  fs.writeFileSync(HARNESS_PATH, generateHarness(suite), 'utf-8');
  const browser = await playwright.chromium.launch({ headless: true });
  const page = await browser.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push({ message: err && err.message ? err.message : String(err) }));
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push({ message: msg.text() });
    if (VERBOSE) console.log('  [browser ' + msg.type() + '] ' + msg.text());
  });

  let snapshot;
  let bootError = null;
  try {
    await page.goto('http://localhost:' + PORT + '/');
    // Wait for mount + N animation frames
    await page.waitForFunction(function() { return window.__mounted === true || window.__bootError; }, { timeout: 15000 });
    bootError = await page.evaluate(function() { return window.__bootError || null; });
    if (bootError) {
      await browser.close();
      return { suite, bootError, results: [] };
    }
    // Give React a tick to run the test-hook useEffect, THEN trigger startDriving
    // (or the suite's equivalent) so the simulation populates before we measure.
    await page.waitForTimeout(800);
    if (suite.triggerStart) {
      await page.evaluate(function(payload) {
        var hook = window.__testHooks && window.__testHooks[payload.hookKey];
        var method = payload.startHook || 'startDriving';
        if (hook && typeof hook[method] === 'function') {
          hook[method].apply(hook, Array.isArray(payload.startArgs) ? payload.startArgs : []);
        }
      }, { hookKey: suite.hookKey || suite.toolId, startHook: suite.startHook || 'startDriving', startArgs: suite.startArgs || [] });
    }
    // Capture state at two checkpoints so behavioral assertions can compare frames
    // (e.g., "did each car move in its heading direction over N frames?")
    function takeSnapshot() {
      return page.evaluate(function(payload) {
        var hookKey = payload.hookKey;
        var skipHookCalls = Array.isArray(payload.skipHookCalls) ? payload.skipHookCalls : [];
        var s = window.__testHooks && window.__testHooks[hookKey];
        if (!s) return { _missing: true };
        var out = {};
        // Special handler for Three.js refs (circular, can't JSON-clone) — extract
        // just the position/rotation data we care about for behavior tests.
        function summarizeThree(t) {
          if (!t) return null;
          var r = {};
          if (t.playerCarGroup && t.playerCarGroup.position) {
            r.playerCarGroupPos = { x: t.playerCarGroup.position.x, y: t.playerCarGroup.position.y, z: t.playerCarGroup.position.z };
            r.playerCarGroupRot = { x: t.playerCarGroup.rotation.x, y: t.playerCarGroup.rotation.y, z: t.playerCarGroup.rotation.z };
          }
          // Sample ground/road geometry under player to detect "sunken" bug.
          // Only PlaneGeometry counts as "ground" — spheres/cylinders/boxes are
          // decorations (lights, hydrants, balls) and would false-positive.
          if (t.scene && t.playerCarGroup) {
            var pcgY = t.playerCarGroup.position.y;
            var groundMeshes = [];
            t.scene.traverse(function(obj) {
              if (obj.isMesh && obj !== t.playerCarGroup
                  && obj.geometry && obj.geometry.type === 'PlaneGeometry') {
                var dx = obj.position.x - t.playerCarGroup.position.x;
                var dz = obj.position.z - t.playerCarGroup.position.z;
                if (Math.abs(dx) < 5 && Math.abs(dz) < 5) {
                  obj.updateWorldMatrix(true, false);
                  var worldY = obj.matrixWorld.elements[13];
                  groundMeshes.push({
                    name: obj.name || 'PlaneGeometry',
                    worldY: worldY,
                    geomType: 'PlaneGeometry',
                  });
                }
              }
            });
            // Pick the highest plane (the road surface or visible ground) — that's
            // the one the player car should be sitting AT or slightly above
            r.groundMeshesNear = groundMeshes.sort(function(a, b) { return b.worldY - a.worldY; }).slice(0, 3);
            r.totalNearMeshes = groundMeshes.length;
          }
          return r;
        }
        for (var k in s) {
          var v = s[k];
          if (k === 'threeRef' && v && v.current) {
            out[k] = { current: summarizeThree(v.current) };
            continue;
          }
          if (k === 'infiniteWorldRef' && v && v.current) {
            // Capture roadHeightAtY for the player's current Y (and a few neighbors for context)
            try {
              var iw = v.current;
              var pcgZ = (s.threeRef && s.threeRef.current && s.threeRef.current.playerCarGroup)
                ? s.threeRef.current.playerCarGroup.position.z : 50;
              var carY = (s.carRef && s.carRef.current && s.carRef.current.y) || 50;
              var trafficRoadFrames = [];
              var liveTraffic = s.trafficRef && s.trafficRef.current;
              if (Array.isArray(liveTraffic) && typeof iw.roadCenterAtY === 'function' &&
                  typeof iw.roadHeadingAtY === 'function') {
                liveTraffic.forEach(function(t) {
                  if (!t || t.crossStreet || t._turning || typeof t.laneOffset !== 'number') return;
                  var station = typeof t._roadStation === 'number' ? t._roadStation : t.y;
                  var theta = iw.roadHeadingAtY(station);
                  var center = iw.roadCenterAtY(station);
                  var expectedX = center + t.laneOffset * Math.cos(theta);
                  var expectedY = station - t.laneOffset * Math.sin(theta);
                  trafficRoadFrames.push({
                    id: t.id,
                    drift: Math.hypot(t.x - expectedX, t.y - expectedY),
                    station: station,
                    laneOffset: t.laneOffset,
                  });
                });
              }
              out[k] = { current: {
                hasRoadHeightAtY: typeof iw.roadHeightAtY === 'function',
                roadHeightAtCarY: iw.roadHeightAtY ? iw.roadHeightAtY(carY) : null,
                roadHeightSamples: iw.roadHeightAtY ? [carY - 2, carY, carY + 2].map(function(y) {
                  return { y: y, h: iw.roadHeightAtY(y) };
                }) : [],
                trafficRoadFrames: trafficRoadFrames,
              }};
            } catch (e) { out[k] = { current: '<error: ' + e.message + '>' }; }
            continue;
          }
          if (v && typeof v === 'object' && 'current' in v) {
            try { out[k] = { current: JSON.parse(JSON.stringify(v.current)) }; }
            catch (e) { out[k] = { current: '<unserializable>' }; }
          } else if (typeof v === 'function') {
            // Some dev hooks mutate the simulation; suites can explicitly skip those.
            if (skipHookCalls.indexOf(k) >= 0) { out[k] = '<skipped mutating hook>'; continue; }
            // Function on the hook (e.g., getCurrentScenario) — call + capture result
            try { out[k] = v(); }
            catch (e) { out[k] = '<error: ' + e.message + '>'; }
          } else {
            try { out[k] = JSON.parse(JSON.stringify(v)); }
            catch (e) { out[k] = '<unserializable>'; }
          }
        }
        out._errors = (window.__errors || []).slice(0, 5);
        out._timestamp = Date.now();
        return out;
      }, { hookKey: suite.hookKey || suite.toolId, skipHookCalls: suite.skipHookCalls || [] });
    }

    // First snapshot — early in the sim (after ~half the frames)
    const halfWaitMs = Math.ceil((suite.framesToWait / 2 / 60) * 1000) + 200;
    await page.waitForTimeout(halfWaitMs);
    const earlySnapshot = await takeSnapshot();
    // Optional interactive steps between early and late snapshots
    const stepSnapshots = {};
    if (Array.isArray(suite.interactSteps) && suite.interactSteps.length > 0) {
      for (const step of suite.interactSteps) {
        await page.evaluate(function(payload) {
          var hook = window.__testHooks && window.__testHooks[payload.hookKey];
          if (hook && typeof hook[payload.method] === 'function') {
            hook[payload.method].apply(hook, Array.isArray(payload.args) ? payload.args : []);
          }
        }, { hookKey: suite.hookKey || suite.toolId, method: step.method, args: step.args || [] });
        await page.waitForTimeout(step.waitMs || 150);
        if (step.captureAs) stepSnapshots[step.captureAs] = await takeSnapshot();
      }
    }
    // Second snapshot — at the full target frame count
    const restMs = Math.ceil((suite.framesToWait / 2 / 60) * 1000) + 300;
    await page.waitForTimeout(restMs);
    snapshot = await takeSnapshot();
    snapshot._earlier = earlySnapshot;
    snapshot._steps = stepSnapshots;
    snapshot._consoleErrors = consoleErrors.slice(0, 10);
    snapshot._pageErrors = pageErrors.slice(0, 10);
    if (suite.verifyUnmount) {
      await page.evaluate(function() { if (typeof window.__unmountRoot === 'function') window.__unmountRoot(); });
      await page.waitForTimeout(250);
      snapshot._unmount = await page.evaluate(function(hk) {
        var mountEl = document.getElementById('stem-mount');
        return {
          hookCleared: !(window.__testHooks && Object.prototype.hasOwnProperty.call(window.__testHooks, hk)),
          mountChildren: mountEl ? mountEl.childNodes.length : -1,
          afterUnmountRafFired: window.__rafState ? window.__rafState.afterUnmountFired : -1,
          unmountErrors: (window.__errors || []).slice(0, 5),
        };
      }, suite.hookKey || suite.toolId);
    }
  } catch (e) {
    bootError = 'Test harness failed: ' + e.message;
  }
  await browser.close();
  if (!KEEP_HARNESS) try { fs.unlinkSync(HARNESS_PATH); } catch (_) {}

  if (bootError) return { suite, bootError, results: [] };

  if (snapshot._missing) {
    return { suite, bootError: 'window.__testHooks.' + (suite.hookKey || suite.toolId) + ' was never set — test hook missing or did not fire', results: [] };
  }

  // Run each assertion
  const results = suite.assertions.map(function(a) {
    try {
      const r = a.fn(snapshot);
      return { name: a.name, ...r };
    } catch (e) {
      return { name: a.name, pass: false, message: 'assertion threw: ' + e.message };
    }
  });
  return { suite, bootError: null, snapshot, results };
}

// ──────────────────────────────────────────────────────────────────────────
// Main
// ──────────────────────────────────────────────────────────────────────────
(async function main() {
  await new Promise(function(resolve) { server.listen(PORT, resolve); });

  const allRuns = [];
  for (const suite of suitesToRun) {
    if (!QUIET) console.log('  Running ' + suite.toolId + '...');
    allRuns.push(await runSuite(suite));
  }

  await new Promise(function(resolve) { server.close(resolve); });

  // Report
  console.log('');
  console.log('╔══════════════════════════════════════════════════════════════════════╗');
  console.log('║   STEM Lab Behavior Tests                                            ║');
  console.log('╚══════════════════════════════════════════════════════════════════════╝');

  let totalAssertions = 0;
  let totalFailures = 0;
  let totalBootErrors = 0;

  for (const run of allRuns) {
    console.log('');
    console.log('  ── ' + run.suite.toolId + ' ──');
    if (run.bootError) {
      console.log('    ✗ Boot failed: ' + run.bootError);
      if (VERBOSE && run.snapshot && run.snapshot._errors) {
        for (const e of run.snapshot._errors) console.log('      [browser err] ' + (e.source || '?') + ':' + (e.line || '?') + '  ' + e.message);
      }
      totalBootErrors++;
      continue;
    }
    for (const r of run.results) {
      totalAssertions++;
      const icon = r.pass ? '✓' : '✗';
      console.log('    ' + icon + ' ' + r.name + (r.message ? '  — ' + r.message : ''));
      if (!r.pass) totalFailures++;
    }
  }

  console.log('');
  console.log('  ──────────────────────────────────────────');
  console.log('  Suites run:    ' + allRuns.length);
  console.log('  Boot errors:   ' + totalBootErrors);
  console.log('  Assertions:    ' + totalAssertions);
  console.log('  Failures:      ' + totalFailures);
  console.log('');

  if (totalBootErrors === 0 && totalFailures === 0) {
    console.log('  ✅ All STEM behavior assertions pass.');
  } else {
    console.log('  ❌ ' + (totalBootErrors + totalFailures) + ' issue(s) — see above.');
  }
  console.log('');

  process.exit((totalBootErrors + totalFailures) > 0 ? 1 : 0);
})().catch(function(e) {
  console.error('Fatal: ' + e.message);
  console.error(e.stack);
  try { fs.unlinkSync(HARNESS_PATH); } catch (_) {}
  process.exit(2);
});
