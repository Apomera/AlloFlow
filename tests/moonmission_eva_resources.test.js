import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// This helper lives inside the EVA closure. Run the production function without
// building a WebGL scene so different refresh rates use deterministic clocks.
const source = readFileSync('stem_lab/stem_tool_moonmission.js', 'utf8');
const start = source.indexOf('function mmAdvanceEvaResources(');
const end = source.indexOf('\n                    }', start);
if (start < 0 || end < 0) throw new Error('EVA resource clock is missing');
const advance = new Function('return (' + source.slice(start, end + 22) + ');')();
const fresh = () => ({ oxygen: 100, cooldown: 0, elapsed: 0, lastTime: null });
const lagStart = source.indexOf('function mmEvaLandingLag(');
const lagEnd = source.indexOf('\n                    }', lagStart);
if (lagStart < 0 || lagEnd < 0) throw new Error('EVA landing time calculation is missing');
const landingLag = new Function('EVA_G', 'return (' + source.slice(lagStart, lagEnd + 22) + ');')(1.62);
const hopExpression = source.match(/var hopSecs = ([^;]+);/)[1];
const measuredHop = new Function('evaHopElapsed', 'landingLag', 'return ' + hopExpression);
const hopStart = source.indexOf('function mmEvaHopStep(');
const hopEnd = source.indexOf('\n                    }', hopStart);
if (hopStart < 0 || hopEnd < 0) throw new Error('EVA flight interval calculation is missing');
const hopStep = new Function('return (' + source.slice(hopStart, hopEnd + 22) + ');')();

describe('EVA consumables use active elapsed time', () => {
  it.each([12, 30, 60, 144])('gives the same 90-second oxygen budget at %i fps', (fps) => {
    const state = fresh();
    advance(state, 0, false, 0.3);
    for (let frame = 1; frame <= fps * 90; frame++) advance(state, frame * 1000 / fps, false, 0.3);
    expect(state.oxygen).toBeCloseTo(73, 8);
    expect(state.elapsed).toBeCloseTo(90, 8);
  });

  it.each([12, 60, 144])('allows the next sample after one second at %i fps', (fps) => {
    const state = fresh();
    state.cooldown = 1;
    advance(state, 0, false, 0.3);
    for (let frame = 1; frame < fps; frame++) advance(state, frame * 1000 / fps, false, 0.3);
    expect(state.cooldown).toBeGreaterThan(0);
    advance(state, 1000, false, 0.3);
    expect(state.cooldown).toBe(0);
  });

  it('pauses reserve and interaction timers while hidden and resumes without a catch-up charge', () => {
    const state = fresh();
    state.cooldown = 1;
    advance(state, 0, false, 0.6);
    advance(state, 500, false, 0.6);
    advance(state, 1000, true, 0.6);
    advance(state, 120000, true, 0.6);
    advance(state, 121000, false, 0.6);
    expect(state.oxygen).toBeCloseTo(99.7, 8);
    expect(state.cooldown).toBeCloseTo(0.5, 8);
    expect(state.elapsed).toBe(0.5);
    advance(state, 121500, false, 0.6);
    expect(state.oxygen).toBeCloseTo(99.4, 8);
    expect(state.cooldown).toBe(0);
  });

  it('keeps a suspended browser from charging an entire absence when visibility events are missed', () => {
    const state = fresh();
    advance(state, 0, false, 0.3);
    advance(state, 600000, false, 0.3);
    expect(state.oxygen).toBeCloseTo(99.7, 8);
    expect(state.elapsed).toBe(1);
  });

  it('records hop airtime from the same active clock, including a takeoff at time zero', () => {
    const state = fresh();
    let elapsed = 0;
    for (const now of [0, 1000, 2000, 600000, 601000, 601100]) {
      const previous = state.lastTime;
      const active = advance(state, now, now === 2000, 0.3);
      elapsed += hopStep(now, previous, active, null);
    }
    expect(state.elapsed).toBeCloseTo(2.1, 10);
    expect(measuredHop(elapsed, 0)).toBe(2.1);
    expect(source).toContain('evaWasAirborne && evaHopElapsed !== null');
    expect(source).toContain('var evaHopDt = evaResourceDt');
  });

  it('counts only the time after a press, even if rendering trails the input', () => {
    const input = source.slice(source.indexOf('if (evaHopElapsed !== null)'), source.indexOf('var evaWasAirborne = isJumping;'));
    const first = new Function('evaNow', 'previousEvaTime', 'evaResourceDt', 'evaHopKeyTime', 'mmEvaHopStep',
      'let evaHopDt = evaResourceDt, evaHopElapsed = 0;' +
      input + 'return [evaHopDt, evaHopElapsed, evaHopKeyTime];');
    // The browser delivers an older frame after the keydown. The next one
    // spans the press, so only the final 100 ms belong to the hop.
    expect(first(1100, 500, 0.6, 1600, hopStep)).toEqual([0, 0, 1600]);
    expect(first(1700, 1100, 0.6, 1600, hopStep)).toEqual([0.1, 0.1, null]);
    expect(first(2200, 1950, 0.25, 1600, hopStep)).toEqual([0.25, 0.25, null]);
    expect(first(1500, null, 0, 1600, hopStep)).toEqual([0, 0, null]);
  });

  it('shows touchdown on the first repaint after a 2.5 second stall without charging extra oxygen', () => {
    const state = fresh();
    advance(state, 0, false, 0.3);
    const dt = hopStep(2500, state.lastTime, advance(state, 2500, false, 0.3), 10);
    expect(dt).toBeCloseTo(2.49, 10);
    expect(state.oxygen).toBeCloseTo(99.7, 8);
    const lag = landingLag(dt, 1.7 - 1.62 * dt, 0.81 * dt * dt - 1.7 * dt);
    expect(measuredHop(dt, lag)).toBe(2.1);
    expect(hopStep(2500, null, 0, 10)).toBe(0);
    expect(hopStep(2500, 0, 0, null)).toBe(0);
    expect(hopStep(600000, 0, 1, null)).toBe(3);
  });

  it('reduces extra height filtering once, after sustained slow rendering', () => {
    const code = source.slice(source.indexOf('var evaSlowFrames ='), source.indexOf('var evaResizePending ='));
    let uploads = 0;
    const height = { anisotropy: 4, set needsUpdate(value) { if (value) uploads++; } };
    const tune = new Function('lunarMicroTex', code + 'return tuneSurfaceDetail;')(height);
    [1, 0.2, 1 / 30, 0.2, 0.2, 0, 0.2, 0.2].forEach(tune);
    expect(height.anisotropy).toBe(4);
    expect(uploads).toBe(0);
    tune(0.2);
    expect(height.anisotropy).toBe(1);
    [0.2, 0.2, 0.2, 1 / 30].forEach(tune);
    expect(uploads).toBe(1);
    expect(source).toContain('tuneSurfaceDetail(evaResourceDt);');
  });

  it.each([1 / 144, 1 / 60, 1 / 13, 0.525, 0.65, 1])('measures contact between frames at %s seconds per frame', dt => {
    const g = 1.62, v0 = 1.7, contact = 2 * v0 / g;
    const elapsed = Math.ceil(contact / dt) * dt;
    const velocity = v0 - g * elapsed;
    const depth = 0.5 * g * elapsed * elapsed - v0 * elapsed;
    const lag = landingLag(dt, velocity, depth);
    expect(elapsed - lag).toBeCloseTo(contact, 10);
    expect(velocity + g * lag).toBeCloseTo(-v0, 10);
    expect(measuredHop(elapsed, lag)).toBe(2.1);
  });

  it('never puts contact before the last frame or outside a reachable descending arc', () => {
    expect(landingLag(0.1, -1.8, 0.42)).toBe(0.1);
    expect(landingLag(0.1, 0.2, 0.01)).toBe(0);
    expect(landingLag(0.1, -1, 1)).toBe(0);
    expect(landingLag(0.1, -1, 0)).toBe(0);
  });

  it('stops exactly at an empty reserve and never produces a negative cooldown', () => {
    const state = fresh();
    state.oxygen = 0.1;
    state.cooldown = 0.1;
    advance(state, 0, false, 0.6);
    advance(state, 1000, false, 0.6);
    expect(state.oxygen).toBe(0);
    expect(state.cooldown).toBe(0);
  });

  it('uses the clock in the live loop for oxygen and both sample and instrument interactions', () => {
    expect(source).toContain('mmAdvanceEvaResources(evaResources, evaNow, document.hidden, diffSettings.o2Rate)');
    expect(source).toContain('evaO2 = evaResources.oxygen');
    expect(source).toContain('updateGtMission(evaResourceDt)');
    expect(source).not.toContain('evaSampleCooldown');
    expect(source).not.toContain('if (evaTick % 60 === 0) evaO2');
    expect(source.match(/evaResources\.cooldown = 1;/g)).toHaveLength(2);
    expect(source).toContain('if (evaResources) evaResources.lastTime = null;');
  });
});
