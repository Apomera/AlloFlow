// Geometry World: leaving the tool in the middle of a guided lesson, and coming back.
//
// The 3D world ends when the tool closes. It used to start again as Volume Explorer, under the name and the goals
// of the lesson the student had been in, and without the student's blocks.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const SOURCE = readFileSync('stem_lab/stem_tool_geometryworld.js', 'utf8');
const { keep, back } = new Function(SOURCE.slice(SOURCE.indexOf('  function geometryKeepVisit('), SOURCE.indexOf('  // Brings what just happened into view on a short card')) + 'return { keep: geometryKeepVisit, back: geometryReturnToVisit };')();

const vector = (start) => { let v = start.slice(); return { toArray: () => v.slice(), fromArray(a) { v = a.slice(); return this; } }; };
// A world that keeps the loader's two rules: the first block in a square stays, and none goes where the student stands.
function world(lesson, at = [0, 2, 0]) {
  const engine = { _currentLesson: lesson, blocks: {}, blocksPlaced: 0, _undoStack: [], _redoStack: [], _blockMilestones: {}, sessionStart: 5, sessionLog: [{ type: 'lesson_load' }], logEvent(type, data) { this.sessionLog.push({ type, data }); }, turned: 0,
    camera: { position: vector(at), quaternion: vector([0, 0, 0, 1]), updateMatrixWorld() {} }, velocity: { set(...v) { this.v = v; } }, _entryAnim: null };
  engine.euler = { setFromQuaternion: () => { engine.turned++; } };
  engine.placeBlock = (x, y, z, type, shape, rotation) => {
    const p = engine.camera.position.toArray().map(Math.floor), key = [x, y, z].join();
    if (engine.blocks[key] || (p[0] === x && p[2] === z && (p[1] === y || p[1] - 1 === y))) return null;
    engine.blocks[key] = { userData: { gridPos: { x, y, z }, blockType: type, shape, rotation, _lessonBlock: !!engine.building } };
    if (!engine.building && !engine._batchSuppressEvents) engine.logEvent('block_place', { x, y, z, type }); engine._undoStack.push('made by placing');
    return engine.blocks[key];
  };
  engine.building = true; engine.placeBlock(3, 1, 3, 'stone', 'cube', 0); engine.building = false; engine._undoStack = [];
  return engine;
}
const LESSON = { title: 'Kite Hill' };
function visited(lesson = LESSON) {
  const engine = world(lesson, [8.5, 2.6, 9.5]);
  engine.placeBlock(5, 1, 5, 'gold', 'cube', 0); engine.placeBlock(5, 2, 5, 'wood', 'halfB', 3); engine.placeBlock(0, 1, 0, 'brick', 'cube', 0);
  engine.blocksPlaced = 4; engine._sessionXP = 15; engine._blockMilestones = { 10: true }; engine._undoStack = [{ action: 'place', x: 5, y: 1, z: 5 }]; engine._redoStack = [{ action: 'place', x: 9, y: 1, z: 9 }];
  engine.logEvent('ruler_measure', { spot: 'rope' }); engine._retrievalMeasurementProgress = { completeCount: 2 };
  return engine;
}

describe('coming back to a guided lesson', () => {
  it('keeps the blocks of the student, and none of the lesson', () => {
    const visit = keep(visited(), 'ana');
    expect(visit.blocks).toEqual([{ x: 5, y: 1, z: 5, type: 'gold', shape: 'cube', rotation: 0 }, { x: 5, y: 2, z: 5, type: 'wood', shape: 'halfB', rotation: 3 }, { x: 0, y: 1, z: 0, type: 'brick', shape: 'cube', rotation: 0 }]);
    expect(visit.place).toEqual({ at: [8.5, 2.6, 9.5], look: [0, 0, 0, 1] });
  });
  it('puts the student and every block back, without counting the blocks as new work', () => {
    const visit = keep(visited(), 'ana'), next = world(LESSON);
    expect(back(next, visit, 'ana', false)).toBe(true);
    // The new world starts at 0, 0: the brick there only fits because the student is moved first.
    expect(Object.keys(next.blocks).sort()).toEqual(['0,1,0', '3,1,3', '5,1,5', '5,2,5']); expect(next.blocks['5,2,5'].userData).toMatchObject({ shape: 'halfB', rotation: 3, blockType: 'wood', _lessonBlock: false });
    expect(next.camera.position.toArray()).toEqual([8.5, 2.6, 9.5]); expect(next.turned).toBe(1); expect(next._batchSuppressEvents).toBeFalsy();
    expect([next.blocksPlaced, next._sessionXP, next._blockMilestones]).toEqual([4, 15, { 10: true }]);
    expect(next._undoStack).toEqual([{ action: 'place', x: 5, y: 1, z: 5 }]); expect(next._redoStack).toHaveLength(1);
    expect(next.sessionLog.map((e) => e.type)).toEqual(['lesson_load', 'block_place', 'block_place', 'block_place', 'ruler_measure', 'lesson_resume']); expect(next.sessionStart).toBe(5); expect(next._retrievalMeasurementProgress.completeCount).toBe(2);
  });
  it('starts the questions of a finished lesson again, and still keeps the build', () => {
    const next = world(LESSON); expect(back(next, keep(visited(), 'ana'), 'ana', true)).toBe(true);
    expect(Object.keys(next.blocks)).toHaveLength(4); expect(next.sessionLog.map((e) => e.type)).toEqual(['lesson_load']); expect(next._retrievalMeasurementProgress).toBeUndefined();
  });
  it('never gives the work to another student or another lesson', () => {
    const visit = keep(visited(), 'ana'), untouched = (lesson, who) => { const next = world(lesson); expect(back(next, visit, who, false)).toBe(false); expect(Object.keys(next.blocks)).toEqual(['3,1,3']); expect(next.sessionLog).toHaveLength(1); };
    untouched(LESSON, 'ben'); untouched({ title: 'Kite Hill' }, 'ana'); expect(back(world(LESSON), null, 'ana', false)).toBe(false);
  });
  it('knows a practice round and a saved lesson again, which are made anew each time', () => {
    const round = (key) => ({ title: 'Practice', practice: { key } }), own = (_id) => ({ title: 'Mine', _id });
    expect(back(world(round('p7')), keep(visited(round('p7')), 'ana'), 'ana', false)).toBe(true); expect(back(world(round('p8')), keep(visited(round('p7')), 'ana'), 'ana', false)).toBe(false);
    expect(back(world(own('ai_1')), keep(visited(own('ai_1')), 'ana'), 'ana', false)).toBe(true); expect(back(world(own('ai_2')), keep(visited(own('ai_1')), 'ana'), 'ana', false)).toBe(false);
  });
  it('arrives again when the student left during the flight in, and leaves free builds to their drafts', () => {
    const engine = visited(); engine._entryAnim = { t: 0 }; const visit = keep(engine, 'ana'), next = world(LESSON), flight = next._entryAnim = { t: 0 };
    expect(visit.place).toBeNull(); expect(back(next, visit, 'ana', false)).toBe(true); expect(next._entryAnim).toBe(flight); expect(next.camera.position.toArray()).toEqual([0, 2, 0]);
    expect(keep(visited({ title: 'Free Build', sandbox: true }), 'ana')).toBeNull(); expect(keep(null, 'ana')).toBeNull(); expect(keep({}, 'ana')).toBeNull();
  });
  it('opens the lesson of the saved session, and keeps the world before it is cleared', () => {
    const start = SOURCE.slice(SOURCE.indexOf('      function initEngine('), SOURCE.indexOf('      function destroyEngine()')), end = SOURCE.slice(SOURCE.indexOf('      function destroyEngine()'));
    expect(start).toContain('engine.loadLesson(entryLesson);'); expect(start).not.toMatch(/engine\.loadLesson\(SAMPLE_LESSONS/);
    expect(end.indexOf('geometryKeepVisit(')).toBeGreaterThan(0); expect(end.indexOf('geometryKeepVisit(')).toBeLessThan(end.indexOf('engine.clearWorld()'));
  });
});
