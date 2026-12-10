// A mounted Visual Panel adopts label positions that the Document Builder saved (2026-12-10).
// The panel reads initialAnnotations only at mount, so without this it would keep showing its
// own older positions and write them back over the builder's on its next change.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require2(resolve(MODULES_DIR, 'react-dom/client'));
const { act } = require2(resolve(MODULES_DIR, 'react-dom/test-utils'));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const roots = [];

class FakeResizeObserver { observe() {} unobserve() {} disconnect() {} }

beforeAll(() => {
  globalThis.ResizeObserver = window.ResizeObserver = FakeResizeObserver;
  globalThis.React = window.React = React;
  window.matchMedia = vi.fn().mockImplementation((query) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }));
  window.AlloModules = window.AlloModules || {};
  delete window.__visualPanelModuleLoaded;
  delete window.AlloModules.VisualPanelModule;
  delete window.AlloModules.VisualPanelGrid;
  // eslint-disable-next-line no-new-func
  new Function(readFileSync(resolve(process.cwd(), 'visual_panel_module.js'), 'utf8'))();
});

afterEach(() => {
  while (roots.length) { const { root, host } = roots.pop(); act(() => root.unmount()); host.remove(); }
});

const PLAN = { title: 'Plant cell', panels: [{ imageUrl: PNG, caption: 'Cell', labels: [{ text: 'Nucleus', position: 'top-left', anchorX: 40, anchorY: 45 }] }] };
const SAVED = { userLabels: { 0: [{ id: 1765000000000, text: 'Membrane', x: 70, y: 20, anchorX: 55, anchorY: 50 }] } };

function mount(props) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  roots.push({ root, host });
  const render = (next) => act(() => { root.render(React.createElement(window.AlloModules.VisualPanelGrid, next)); });
  render(props);
  return { host, render };
}

describe('Visual Panel and Document Builder label sync', () => {
  it('adopts positions saved from the builder and keeps them as its own', () => {
    const onAnnotationsChange = vi.fn();
    const base = { visualPlan: PLAN, isTeacherMode: true, t: (k) => k, onAnnotationsChange };
    const { render } = mount({ ...base, initialAnnotations: SAVED });
    expect(onAnnotationsChange).not.toHaveBeenCalled();

    render({ ...base, initialAnnotations: {
      userLabels: { 0: [{ id: 1765000000000, text: 'Membrane', x: 64, y: 30, anchorX: 50, anchorY: 52 }] },
      aiLabelPositions: { '0-0': { left: '30%', top: '12%' } },
      aiLabelAnchors: { '0-0': { x: 62, y: 58 } },
      labelSyncRev: 1765300000000,
    } });

    expect(onAnnotationsChange).toHaveBeenCalledTimes(1);
    const adopted = onAnnotationsChange.mock.calls[0][0];
    expect(adopted.aiLabelPositions).toEqual({ '0-0': { left: '30%', top: '12%' } });
    expect(adopted.aiLabelAnchors['0-0']).toEqual({ x: 62, y: 58 });
    expect(adopted.userLabels[0]).toEqual([{ id: 1765000000000, text: 'Membrane', x: 64, y: 30, anchorX: 50, anchorY: 52 }]);
    expect(adopted.labelSyncRev).toBeUndefined();
  });

  it('ignores its own saved annotations coming back without a builder mark', () => {
    const onAnnotationsChange = vi.fn();
    const base = { visualPlan: PLAN, isTeacherMode: true, t: (k) => k, onAnnotationsChange };
    const { render } = mount({ ...base, initialAnnotations: SAVED });
    render({ ...base, initialAnnotations: { ...SAVED, aiLabelPositions: { '0-0': { left: '30%', top: '12%' } } } });
    expect(onAnnotationsChange).not.toHaveBeenCalled();
  });

  it('adopts a builder save once, not on every later render', () => {
    const onAnnotationsChange = vi.fn();
    const base = { visualPlan: PLAN, isTeacherMode: true, t: (k) => k, onAnnotationsChange };
    const synced = { ...SAVED, aiLabelPositions: { '0-0': { left: '30%', top: '12%' } }, labelSyncRev: 1765300000000 };
    const { render } = mount({ ...base, initialAnnotations: SAVED });
    render({ ...base, initialAnnotations: synced });
    render({ ...base, initialAnnotations: { ...synced } });
    expect(onAnnotationsChange).toHaveBeenCalledTimes(1);
  });
});
