// brainAtlas — "Cranial nerves and Circle of Willis" layout must not collide.
//
// This view once stacked a heading, a clue banner, a chip row and the anatomy in
// two different coordinate systems, and they slid through each other. It is now
// one picture between two columns of names, so this pins the same invariant for
// that layout: the picture starts below the heading, names stay in their own
// columns, and nothing leaves the canvas.
import fs from 'node:fs';
import { describe, it, expect } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';

const COPIES = ['stem_lab/stem_tool_brainatlas.js', 'desktop/web-app/public/stem_lab/stem_tool_brainatlas.js'];
const src = fs.readFileSync(COPIES[0], 'utf8').replace(/\r\n/g, '\n');
const W = 1040, H = 780;

function headingBottom() {
  const body = sliceBetween(src, 'function brainAtlasDrawCanvasHeading(', '\n            function ');
  const ctx = new Proxy({ measureText: (text) => ({ width: String(text).length * 7 }) }, { get: (target, key) => target[key] || (() => {}), set: () => true });
  const names = ['brainAtlasWrapCanvasLabel', 'brainAtlasEllipsizeCanvasText'];
  return new Function('ctx', 'W', 'H', 'fontScale', ...names, body + ';return brainAtlasDrawCanvasHeading("Title", "Subtitle", { accent: "#dc2626" }).bottom;')(ctx, W, H, 1.3, (text) => [text], (text) => text);
}
function cranialScene() {
  const body = sliceBetween(src, 'function brainAtlasScene() {', '\n          var scene = brainAtlasScene();');
  return new Function('currentView', 't', body + ';return brainAtlasScene();')({ isCranialWillis: true }, (key, fallback) => fallback);
}

describe('brainAtlas — cranial nerves / Circle of Willis layout', () => {
  it('ships the same file to the CDN and the desktop bundle', () => {
    expect(fs.readFileSync(COPIES[0], 'utf8')).toBe(fs.readFileSync(COPIES[1], 'utf8'));
  });

  it('starts the picture below the heading and keeps it on the canvas', () => {
    const [x, y, w, h] = cranialScene().panels[0].box;
    expect(y).toBeGreaterThan(headingBottom());
    expect(x).toBeGreaterThan(0); expect(x + w).toBeLessThan(W); expect(y + h).toBeLessThan(H - 26);
  });

  it('leaves a full column for names on each side of the picture', () => {
    const scene = cranialScene(), [x, , w] = scene.panels[0].box, column = 12 + 20 + (scene.room || 146);
    expect(x).toBeGreaterThanOrEqual(column);
    expect(W - x - w).toBeGreaterThanOrEqual(column);
  });

  it('points every name at a place inside the picture, on the side its name stands', () => {
    const scene = cranialScene(), panel = scene.panels[0], [x, y, w, h] = panel.box;
    expect(scene.marks).toHaveLength(12);
    for (const [id, , px, py, side] of scene.marks) {
      const at = [panel.x + px * panel.s, panel.y + py * panel.s];
      expect(at[0] > x && at[0] < x + w && at[1] > y && at[1] < y + h, id).toBe(true);
      expect(side, id).toBe(at[0] < W / 2 ? 'L' : 'R');
    }
  });
});
