// Round 4b (2026-11-29): Water Worlds shows the valley first. Order in the world column:
// picture, field question + prediction, storm run bar, section jumps, goals. Nothing runs before
// Start storm, so the prediction still comes before any result.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils'));
let container, root;

function load(path) { new Function('window', readFileSync(path, 'utf8'))(window); }
function mount(saved) {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(React.createElement(window.WaterWorldsView, { React, saved, onSave: () => {} })));
}
const follows = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  load('stem_lab/water_worlds_kernel.js');
  load('stem_lab/water_worlds_view.js');
});
afterEach(() => {
  if (root) act(() => root.unmount());
  container?.remove();
  document.getElementById('water-worlds-style')?.remove();
  vi.restoreAllMocks();
});

describe('Water Worlds: picture first', () => {
  it('orders picture, question and prediction, storm bar, jumps, then goals', () => {
    mount(null);
    const world = container.querySelector('.ww-world');
    const scene = world.querySelector('.ww-scene');
    const inquiry = world.querySelector('.ww-inquiry');
    const runbar = world.querySelector('.ww-runbar');
    const jumps = world.querySelector('.ww-jumps');
    const goals = world.querySelector('.ww-goals');
    for (const el of [scene, inquiry, runbar, jumps, goals]) expect(el).not.toBeNull();
    expect(follows(scene, inquiry)).toBe(true);
    expect(follows(inquiry, runbar)).toBe(true);
    expect(follows(runbar, jumps)).toBe(true);
    expect(follows(jumps, goals)).toBe(true);
    // The prediction box sits right under the picture, before the Start storm button.
    const prediction = inquiry.querySelector('textarea[aria-label="My prediction"]');
    const start = [...runbar.querySelectorAll('button')].find((b) => /^Start /.test(b.textContent));
    expect(prediction).not.toBeNull();
    expect(follows(prediction, start)).toBe(true);
  });
  it('reveals no storm result before a storm runs', () => {
    mount(null);
    expect(container.querySelector('.ww-time').textContent).toBe('Ready for the first storm');
    expect(container.querySelector('.ww-timeline')).toBeNull();
  });
});
