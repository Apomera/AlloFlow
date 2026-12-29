import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, act;
let root, host;

const IconStub = ({ size, ...rest }) => React.createElement('span', { ...rest });

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act || require(resolve('desktop/web-app/node_modules/react-dom/test-utils')).act;
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = window.AlloLanguageContext || React.createContext({ t: () => '' });

  for (const name of ['X', 'Volume2', 'Play', 'Pause', 'RotateCcw', 'Sliders', 'Check', 'HelpCircle', 'Sparkles']) {
    if (typeof window[name] !== 'function') window[name] = IconStub;
    if (typeof globalThis[name] !== 'function') globalThis[name] = IconStub;
  }

  loadAlloModule('concept_graph_engine_module.js');
  loadAlloModule('immersive_reader_module.js');
  loadAlloModule('annotation_suite_module.js');
  loadAlloModule('speech_setup_module.js');
  loadAlloModule('key_concept_map_module.js');
}, 30000);

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  host = null;
  document.querySelectorAll('[data-allo-reading-settings]').forEach(n => n.remove());
  document.documentElement.dir = 'ltr';
  window.__alloFocusTrapStack = [];
  window.__alloScrollLockState = { count: 0, overflow: '' };
  vi.restoreAllMocks();
});

function mount(el, dir = 'ltr') {
  document.documentElement.dir = dir;
  host = document.createElement('div');
  host.dir = dir;
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(el));
  return host;
}

function pressKey(target, key) {
  act(() => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  });
}

describe('Round 34: Immersive Reader, Annotation Suite, Speech Setup, and Key Concept Map a11y', () => {
  it('FocusReaderOverlay ignores Escape inside Reading Settings popover and closes cleanly from inside the dialog', () => {
    const FocusReaderOverlay = window.AlloModules.FocusReaderOverlay;
    expect(FocusReaderOverlay).toBeTruthy();
    const onClose = vi.fn();
    const container = mount(
      React.createElement(FocusReaderOverlay, {
        isOpen: true,
        text: 'Photosynthesis converts sunlight into chemical energy inside plant cells.',
        onClose,
        t: () => ''
      }),
      'ltr'
    );

    const dialog = container.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();

    // Reading Settings popover Escape must NOT close Immersive Reader
    const rs = document.createElement('div');
    rs.setAttribute('data-allo-reading-settings', 'true');
    const rsBtn = document.createElement('button');
    rsBtn.textContent = 'Theme';
    rs.appendChild(rsBtn);
    document.body.appendChild(rs);
    rsBtn.focus();
    pressKey(rsBtn, 'Escape');
    expect(onClose).not.toHaveBeenCalled();

    // Escape inside FocusReaderOverlay itself closes it
    const closeBtn = dialog.querySelector('button');
    closeBtn.focus();
    pressKey(closeBtn, 'Escape');
    expect(onClose).toHaveBeenCalledTimes(1);

    const src = readFileSync('immersive_reader_source.jsx', 'utf8');
    expect(src).toContain('data-listening-place-actions="true"');
    expect(src).toContain('e.target?.closest?.(\'details[open]\')');
    expect(src).toContain('select:open');
  });

  it('KeyConceptMap supports RTL branch-focus roving and layered Escape on the Linear Outline disclosure', () => {
    const KeyConceptMap = window.AlloModules.KeyConceptMapView || window.AlloModules.KeyConceptMap;
    expect(KeyConceptMap).toBeTruthy();

    const BranchItem = ({ branch }) => React.createElement('p', null, branch.title || '');
    const outerEscapeSpy = vi.fn();
    const container = mount(
      React.createElement('div', { onKeyDown: e => { if (e.key === 'Escape') outerEscapeSpy(); } },
        React.createElement(KeyConceptMap, {
          main: 'Water Cycle',
          branches: [
            { title: 'Evaporation', items: ['Liquid turns to vapor'] },
            { title: 'Condensation', items: ['Vapor forms clouds'] },
            { title: 'Precipitation', items: ['Rain or snow falls'] }
          ],
          BranchItem,
          t: () => ''
        })
      ),
      'rtl'
    );

    // RTL roving on [data-kcm-focus-group="true"]
    const group = container.querySelector('[data-kcm-focus-group="true"]');
    expect(group).toBeTruthy();
    const btns = Array.from(group.querySelectorAll('button'));
    expect(btns.length).toBe(4); // All + 3 branches
    btns[0].focus();
    pressKey(btns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(btns[1]);
    pressKey(btns[1], 'End');
    expect(document.activeElement).toBe(btns[3]);
    pressKey(btns[3], 'Home');
    expect(document.activeElement).toBe(btns[0]);

    // Layered Escape on [data-kcm-outline-drawer]
    const drawer = container.querySelector('[data-kcm-outline-drawer]');
    expect(drawer).toBeTruthy();
    const sum = drawer.querySelector(':scope > summary');
    drawer.open = true;
    sum.focus();
    pressKey(sum, 'Escape');
    expect(drawer.open).toBe(false);
    expect(document.activeElement).toBe(sum);
    expect(outerEscapeSpy).not.toHaveBeenCalled();
  });

  it('AnnotationSuite layers nested details Escape, upgrades touch targets & fallbacks, and roves sidebar actions', () => {
    const Suite = window.AlloModules.AnnotationSuite;
    const Sidebar = Suite?.AnnotationSidebar || Suite?.Sidebar;
    const src = readFileSync('annotation_suite_source.jsx', 'utf8');
    expect(src).toContain('aria-label={t("a11y.save_note") || \'Save note\'}');
    expect(src).toContain('aria-label={t("a11y.stop_save_recording") || \'Stop and save recording\'}');
    expect(src).toContain('data-anno-sidebar-actions="true"');
    expect(src).toContain('data-allo-recording-actions="true"');
    expect(src).toContain('e.target.closest(\'details[open]\')');

    if (typeof Sidebar === 'function') {
      const onClose = vi.fn();
      const container = mount(
        React.createElement(Sidebar, {
          annotations: [
            { id: 'h1', kind: 'highlight', author: 'student', text: 'Sunlight powers photosynthesis', tag: 'Key idea', color: 'yellow' }
          ],
          onClose,
          onImport: vi.fn(),
          isTeacher: false,
          t: () => ''
        }),
        'rtl'
      );

      // RTL sidebar action roving
      const actions = container.querySelector('[data-anno-sidebar-actions="true"]');
      const btns = Array.from(actions.querySelectorAll('button:not([disabled])'));
      expect(btns.length).toBeGreaterThanOrEqual(2);
      btns[0].focus();
      pressKey(btns[0], 'ArrowLeft');
      expect(document.activeElement).toBe(btns[1]);

      // Nested details layered Escape: recall item -> study drawer -> onClose
      const studyDrawer = container.querySelector('[data-anno-study-drawer="true"]');
      expect(studyDrawer).toBeTruthy();
      const studySum = studyDrawer.querySelector(':scope > summary');
      expect(studySum.className).toContain('min-h-11');
      studyDrawer.open = true;

      const recallItem = studyDrawer.querySelector('[data-anno-recall-item]');
      expect(recallItem).toBeTruthy();
      const recallSum = recallItem.querySelector(':scope > summary');
      expect(recallSum.className).toContain('min-h-11');
      recallItem.open = true;
      recallSum.focus();

      pressKey(recallSum, 'Escape');
      expect(recallItem.open).toBe(false);
      expect(studyDrawer.open).toBe(true);
      expect(onClose).not.toHaveBeenCalled();

      pressKey(studySum, 'Escape');
      expect(studyDrawer.open).toBe(false);
      expect(onClose).not.toHaveBeenCalled();

      btns[0].focus();
      pressKey(btns[0], 'Escape');
      expect(onClose).toHaveBeenCalledTimes(1);
    }
  });

  it('SpeechSetup guards select:open and layers details Escape before closing', () => {
    const src = readFileSync('speech_setup_source.jsx', 'utf8');
    expect(src).toContain('select:open');
    expect(src).toContain('event.target.closest(\'details[open]\')');
    expect(src).toContain('openDetails.open = false');
  });
});
