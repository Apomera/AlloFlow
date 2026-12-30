import { describe, expect, it } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
const source = readFileSync('stem_lab/stem_tool_coasterlab.js', 'utf8');
const block = sliceBetween(source, 'function buildRidgeData(', '/* @clab-ridge-end */');
const buildRidgeData = new Function(block + '; return buildRidgeData;')();
describe('Coaster infield clearance', () => {
  const body = sliceBetween(source, 'function coasterInfield(', '/* @clab-infield-end */');
  const infield = new Function(body + '; return coasterInfield;')();
  const station = { x: -60, z: -27 }, wheel = { x: 60, z: 28 };
  it('uses a smaller circular shore when both park fixtures constrain the long axis', () => {
    const path = [[-98, -30], [90, -30], [96, -4], [60, 30], [-98, 30]].map(([x,z]) => ({ x,z }));
    const a = { x: -20, z: -27 }, b = { x: 45, z: 35 };
    const { x, z, rx, rz } = infield(path, a, b);
    expect(rx).toBe(rz);
    expect(Math.hypot(a.x-x, a.z-z) - rx).toBeGreaterThanOrEqual(25);
    expect(Math.hypot(b.x-x, b.z-z) - rx).toBeGreaterThanOrEqual(15);
  });
  it.each([false, true])('keeps the entire shore clear of long segments and park fixtures, rotated=%j', rotated => {
    const turn = ({ x, z }) => rotated ? { x: -z, z: x } : { x, z };
    const path = [[-98, -30], [90, -30], [96, -4], [60, 30], [-98, 30], [-98, -30]]
      .map(([x, z]) => Object.freeze(turn({ x, z })));
    const pond = infield(Object.freeze(path), turn(station), turn(wheel));
    expect(pond).toEqual(infield(path, turn(station), turn(wheel)));
    expect(pond).not.toBeNull();
    const { x, z, rx, rz } = pond;
    expect(Math.min(rx, rz)).toBeGreaterThanOrEqual(5);
    expect(rotated ? rz : rx).toBeGreaterThan(rotated ? rx : rz);
    // Independent plan-view check around the shoreline, including points between support posts.
    let railGap = Infinity, stationGap = Infinity, wheelGap = Infinity;
    for(let i = 0; i < 360; i++){
      const u = x + rx * Math.cos(i * Math.PI / 180), v = z + rz * Math.sin(i * Math.PI / 180);
      const gap = p => Math.hypot(u - p.x, v - p.z);
      stationGap = Math.min(stationGap, gap(turn(station)));
      wheelGap = Math.min(wheelGap, gap(turn(wheel)));
      for(let j = 1; j < path.length; j++){
        const a = path[j-1], b = path[j], dx = b.x - a.x, dz = b.z - a.z;
        const t = Math.min(1, Math.max(0, ((u-a.x)*dx+(v-a.z)*dz)/(dx*dx+dz*dz)));
        railGap = Math.min(railGap, gap({ x: a.x + dx*t, z: a.z + dz*t }));
      }
    }
    expect(railGap).toBeGreaterThanOrEqual(7 - 1e-6);
    expect(stationGap).toBeGreaterThanOrEqual(25 - 1e-6);
    expect(wheelGap).toBeGreaterThanOrEqual(15 - 1e-6);
  });
  it('omits scenery when no space is available or the draft path is invalid', () => {
    for(const pts of [[], [[0, 0], [80, 0], [80, 20], [0, 20]], [[0, 0], [30, 30], [30, 0], [0, 30]],
      [[0, 0], [100, 0], [100, 100], [NaN, 100]]]){
      expect(infield(pts.map(([x,z]) => ({x,z})), station, wheel)).toBeNull();
    }
  });
});
describe('Coaster panoramic terrain geometry', () => {
  it.each([0, 1, 2])('closes layer %i with finite, valid triangles beyond the editable area', layer => {
    const radius = 460 + layer * 150;
    const height = 88 + layer * 24;
    const data = buildRidgeData(radius, height, layer * 1.7);
    expect(data.positions).toHaveLength(97 * 9);
    expect(data.indices).toHaveLength(96 * 12);
    expect(data.positions.slice(0, 9)).toEqual(data.positions.slice(-9));
    expect(data.positions.every(Number.isFinite)).toBe(true);
    for(let i = 0; i < data.positions.length; i += 3){
      const [x, y, z] = data.positions.slice(i, i + 3);
      expect(Math.hypot(x, z)).toBeGreaterThan(Math.hypot(260, 260));
      expect(y).toBeGreaterThanOrEqual(-3);
      expect(y).toBeLessThanOrEqual(height + 1e-6);
    }
    for(const index of data.indices){
      expect(Number.isInteger(index)).toBe(true);
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(data.positions.length / 3);
    }
    for(let i = 0; i < data.indices.length; i += 3){
      const points = data.indices.slice(i, i + 3).map(index => data.positions.slice(index * 3, index * 3 + 3));
      const u = points[1].map((v, j) => v - points[0][j]), v = points[2].map((n, j) => n - points[0][j]);
      expect(Math.hypot(u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0])).toBeGreaterThan(0);
    }
    expect(buildRidgeData(radius, height, layer * 1.7)).toEqual(data);
  });
  it('ships the same visual implementation in the desktop build', () => {
    expect(readFileSync('desktop/web-app/public/stem_lab/stem_tool_coasterlab.js', 'utf8')).toBe(source);
  });
});
