import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// Opening an SEL tool only bumps the usage counter. That used to raise the
// "Unsaved changes" badge before the learner had done anything.
const src = readFileSync('sel_hub/sel_hub_module.js', 'utf8');
const start = src.indexOf('      // Mark dirty when the learner\'s work changes');
const end = src.indexOf('      // Mirror state changes to the window slot', start);
const mirrorEnd = src.indexOf('      // Persist tool snapshots locally', end);

// Minimal effect runner: an effect runs on the first render and whenever a dependency changes identity.
function makeHub() {
  const store = [];
  let cursor = 0;
  const React = {
    useEffect(fn, deps) {
      const prev = store[cursor];
      const changed = !prev || deps.length !== prev.length || deps.some((d, i) => !Object.is(d, prev[i]));
      store[cursor] = deps;
      cursor += 1;
      if (changed) fn();
    },
  };
  const firstRenderRef = { current: true };
  const dirtyCalls = [];
  const win = {};
  const run = new Function(
    'React', '_firstRenderRef', 'setIsDirty', 'window',
    'selToolData', 'selSnapshots', 'studentArtifacts', 'selXp', 'selToolUsage', 'selStreak',
    src.slice(start, mirrorEnd)
  );
  return {
    dirtyCalls,
    win,
    render(state) {
      cursor = 0;
      run(React, firstRenderRef, (v) => dirtyCalls.push(v), win,
        state.selToolData, state.selSnapshots, state.studentArtifacts, state.selXp, state.selToolUsage, state.selStreak);
    },
  };
}

function baseState() {
  return { selToolData: {}, selSnapshots: [], studentArtifacts: [], selXp: 0, selToolUsage: {}, selStreak: { count: 1 } };
}

describe('SEL hub unsaved badge', () => {
  it('finds both effects in the source', () => {
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    expect(mirrorEnd).toBeGreaterThan(end);
  });

  it('stays clean on first render', () => {
    const hub = makeHub();
    hub.render(baseState());
    expect(hub.dirtyCalls).toEqual([]);
  });

  it('stays clean when a tool is opened (usage counter changes)', () => {
    const hub = makeHub();
    const state = baseState();
    hub.render(state);
    hub.render({ ...state, selToolUsage: { zones: { count: 1, lastUsed: 1 } } });
    expect(hub.dirtyCalls).toEqual([]);
  });

  it('still passes the new usage to the host save slot', () => {
    const hub = makeHub();
    const state = baseState();
    hub.render(state);
    const usage = { zones: { count: 1, lastUsed: 1 } };
    hub.render({ ...state, selToolUsage: usage });
    expect(hub.win.__alloflowSelEngagement.toolUsage).toBe(usage);
  });

  it.each([
    ['tool data', { selToolData: { zones: { checkIn: 'calm' } } }],
    ['a snapshot', { selSnapshots: [{ id: 's1' }] }],
    ['a saved artifact', { studentArtifacts: [{ id: 'a1' }] }],
    ['XP', { selXp: 5 }],
  ])('turns dirty when the learner changes %s', (_label, change) => {
    const hub = makeHub();
    const state = baseState();
    hub.render(state);
    hub.render({ ...state, ...change });
    expect(hub.dirtyCalls).toEqual([true]);
  });

  it('turns dirty for work done after a tool was opened', () => {
    const hub = makeHub();
    const state = baseState();
    hub.render(state);
    const opened = { ...state, selToolUsage: { zones: { count: 1, lastUsed: 1 } } };
    hub.render(opened);
    hub.render({ ...opened, selToolData: { zones: { checkIn: 'calm' } } });
    expect(hub.dirtyCalls).toEqual([true]);
  });
});
