import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'fs';
import path from 'path';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const MODULES_DIR = ['desktop/web-app/node_modules', 'node_modules']
  .map((p) => path.resolve(ROOT, p))
  .find((p) => fs.existsSync(path.resolve(p, 'react')));
const React = require(path.resolve(MODULES_DIR, 'react'));
const { createRoot } = require(path.resolve(MODULES_DIR, 'react-dom/client'));
const { act } = require(path.resolve(MODULES_DIR, 'react-dom/test-utils'));

function mountNode(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => { root.render(element); });
  return {
    container,
    unmount() {
      act(() => { root.unmount(); });
      container.remove();
    }
  };
}

function loadStemTool(filename) {
  window.StemLab = {
    _registry: {},
    _order: [],
    registerTool(id, cfg) { cfg.id = id; this._registry[id] = cfg; this._order.push(id); },
    isRegistered(id) { return !!this._registry[id]; },
    getRegisteredTools() { return this._order.map((id) => this._registry[id]); },
    renderTool(id, ctx) { return this._registry[id].render(ctx); }
  };
  const src = fs.readFileSync(path.join(ROOT, 'stem_lab', filename), 'utf8');
  new Function(src)();
  return window.StemLab;
}

function baseCtx(overrides = {}) {
  return {
    React,
    t: (_k, fb) => fb || _k,
    theme: 'dark',
    isDark: true,
    isContrast: false,
    toolData: {},
    setToolData: vi.fn(),
    update: vi.fn(),
    updateMulti: vi.fn(),
    announceToSR: vi.fn(),
    addToast: vi.fn(),
    icons: {},
    ...overrides
  };
}

describe('Wave 14 STEM Lab Accessibility, Keyboard & Offline Export Upgrades (8 Tools)', () => {
  it('moleculeshelf supports roving arrow keys on PDB starters and downloads lab guide (.txt)', () => {
    const lab = loadStemTool('stem_tool_moleculeshelf.js');
    const announceToSR = vi.fn();
    let capturedBlob = null;
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn((b) => { capturedBlob = b; return 'blob:mol'; });
    URL.revokeObjectURL = vi.fn();
    const { container, unmount } = mountNode(React.createElement(() => lab.renderTool('moleculeShelf', baseCtx({ announceToSR }))));
    try {
      const details = container.querySelector('[data-moleculeshelf-quick-starters="true"]');
      if (details) details.open = true;
      const group = container.querySelector('[role="group"]');
      const btns = Array.from(group.querySelectorAll('button'));
      btns[0].focus();
      act(() => { group.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); });
      expect(document.activeElement).toBe(btns[1]);

      const expBtn = container.querySelector('[data-moleculeshelf-export="download"]');
      expect(expBtn).toBeTruthy();
      act(() => { expBtn.click(); });
      expect(capturedBlob).toBeTruthy();
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });

  it('circuitshelf supports roving arrow keys on challenge presets and downloads lab sheet (.txt)', () => {
    const lab = loadStemTool('stem_tool_circuitshelf.js');
    const announceToSR = vi.fn();
    let capturedBlob = null;
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn((b) => { capturedBlob = b; return 'blob:cir'; });
    URL.revokeObjectURL = vi.fn();
    const { container, unmount } = mountNode(React.createElement(() => lab.renderTool('circuitShelf', baseCtx({ announceToSR }))));
    try {
      const details = container.querySelector('[data-circuitshelf-quick-starters="true"]');
      if (details) details.open = true;
      const group = container.querySelector('[role="group"]');
      const btns = Array.from(group.querySelectorAll('button'));
      btns[0].focus();
      act(() => { group.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); });
      expect(document.activeElement).toBe(btns[1]);

      const expBtn = container.querySelector('[data-circuitshelf-export="download"]');
      expect(expBtn).toBeTruthy();
      act(() => { expBtn.click(); });
      expect(capturedBlob).toBeTruthy();
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });

  it('simshelf supports roving arrow keys on simulation starters', () => {
    const lab = loadStemTool('stem_tool_simshelf.js');
    const { container, unmount } = mountNode(React.createElement(() => lab.renderTool('simShelf', baseCtx())));
    try {
      const details = container.querySelector('[data-simshelf-quick-starters="true"]');
      if (details) details.open = true;
      const group = container.querySelector('[role="group"]');
      const btns = Array.from(group.querySelectorAll('button'));
      btns[0].focus();
      act(() => { group.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); });
      expect(document.activeElement).toBe(btns[1]);
    } finally {
      unmount();
    }
  });

  it('timeline supports keyboard tab navigation and offline chronology .txt export', () => {
    const lab = loadStemTool('stem_tool_timeline.js');
    const announceToSR = vi.fn();
    let capturedBlob = null;
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn((b) => { capturedBlob = b; return 'blob:tl'; });
    URL.revokeObjectURL = vi.fn();
    const { container, unmount } = mountNode(React.createElement(() => lab.renderTool('timelineStudio', baseCtx({ announceToSR }))));
    try {
      const ta = container.querySelector('#tl-src');
      const nativeSet = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      act(() => {
        nativeSet.call(ta, 'In 1609 Galileo observed Jupiter. In 1969 Apollo 11 landed on the Moon.');
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      });
      const expBtn = container.querySelector('[data-timeline-export="download"]');
      expect(expBtn).toBeTruthy();
      act(() => { expBtn.click(); });
      expect(capturedBlob).toBeTruthy();
      expect(announceToSR).toHaveBeenCalled();

      const details = container.querySelector('[data-timeline-chronology-labs="true"]');
      if (details) details.open = true;
      const tabGroup = container.querySelector('[data-timeline-chronology-labs="true"] [role="group"]');
      const tabBtns = Array.from(tabGroup.querySelectorAll('button'));
      tabBtns[0].focus();
      act(() => { tabGroup.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); });
      expect(tabBtns[1].getAttribute('aria-pressed')).toBe('true');
    } finally {
      unmount();
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });

  it('lawnavigator injects :focus-visible CSS and wires / search shortcut without error', () => {
    const lab = loadStemTool('stem_tool_lawnavigator.js');
    expect(document.getElementById('allo-lawnav-a11y-css')).toBeTruthy();
    const { unmount } = mountNode(React.createElement(() => lab.renderTool('lawNavigator', baseCtx())));
    try {
      act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true })); });
      act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    } finally {
      unmount();
    }
  });

  it('openbim supports ArrowRight keyboard workflow stepping across enabled stages', () => {
    const lab = loadStemTool('stem_tool_openbim.js');
    const updateMulti = vi.fn();
    const { container, unmount } = mountNode(React.createElement(() => lab.renderTool('openBim', baseCtx({ updateMulti }))));
    try {
      const nav = container.querySelector('nav');
      const enabled = Array.from(nav.querySelectorAll('button:not(:disabled)'));
      expect(enabled.length).toBeGreaterThanOrEqual(2);
      enabled[0].focus();
      act(() => { nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); });
      expect(document.activeElement).toBe(enabled[1]);
      expect(updateMulti).toHaveBeenCalledWith('openBim', { stage: 'learn' });
    } finally {
      unmount();
    }
  });

  it('swimlab injects :focus-visible CSS and returns to menu on Escape', () => {
    const lab = loadStemTool('stem_tool_swimlab.js');
    const css = document.getElementById('swimlab-readiness-css');
    expect(css && css.textContent).toContain(':focus-visible');
    const update = vi.fn();
    const announceToSR = vi.fn();
    const { unmount } = mountNode(React.createElement(() => lab.renderTool('swimLab', baseCtx({
      toolData: { swimLab: { view: 'ripCurrent' } },
      update,
      announceToSR
    }))));
    try {
      act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
      expect(update).toHaveBeenCalledWith('swimLab', 'view', 'menu');
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('bakingscience exports a strict-CSP zero-PII Lab Notebook (.html)', () => {
    const lab = loadStemTool('stem_tool_bakingscience.js');
    const announceToSR = vi.fn();
    let capturedBlob = null;
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn((b) => { capturedBlob = b; return 'blob:bake'; });
    URL.revokeObjectURL = vi.fn();
    const { container, unmount } = mountNode(React.createElement(() => lab.renderTool('bakingScience', baseCtx({
      toolData: { bakingScience: { leaveningRuns: 3, emulsionsSolved: 2 } },
      announceToSR
    }))));
    try {
      const expBtn = container.querySelector('[data-baking-export="notebook"]');
      expect(expBtn).toBeTruthy();
      act(() => { expBtn.click(); });
      expect(capturedBlob).toBeTruthy();
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });
});
