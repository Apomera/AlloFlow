// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(
  path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')),
  '..'
);
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');
const BUILD_ROOT = path.join(ROOT, 'desktop', 'web-app', 'build');
const MODULES_DIR = ['desktop/web-app/node_modules', 'node_modules']
  .map((p) => path.resolve(ROOT, p))
  .find((p) => fs.existsSync(path.resolve(p, 'react')));
if (!MODULES_DIR) throw new Error('wave24_stem_companions_a11y: no vendored React found');

const React = require(path.resolve(MODULES_DIR, 'react'));
const { createRoot } = require(path.resolve(MODULES_DIR, 'react-dom/client'));
const { renderToStaticMarkup } = require(path.resolve(MODULES_DIR, 'react-dom/server'));
const testUtils = require(path.resolve(MODULES_DIR, 'react-dom/test-utils'));
const THREE = require(path.resolve(ROOT, 'vendor/three-r128/three.min.js'));
const act = typeof React.act === 'function' ? React.act : testUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const WAVE24_COMPANIONS = [
  'stem_lab/renewables_tycoon_view.js',
  'stem_lab/perception_gallery.js',
  'stem_lab/reef_3d_engine.js',
  'stem_lab/reef_3d_explore.js',
  'stem_lab/geometry_print_package.js',
  'stem_lab/universe_flight_scene.js',
  'stem_lab/stem_graph_access.js',
];

const STRICT_CSP =
  "default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function assertThreeCopyParity(relPath) {
  const rootPath = path.join(ROOT, relPath);
  const pubPath = path.join(PUBLIC_ROOT, relPath);
  const buildPath = path.join(BUILD_ROOT, relPath);
  expect(fs.existsSync(rootPath), `missing root ${relPath}`).toBe(true);
  expect(fs.existsSync(pubPath), `missing public mirror ${relPath}`).toBe(true);
  const h = sha256(rootPath);
  expect(sha256(pubPath), `public mirror mismatch ${relPath}`).toBe(h);
  if (fs.existsSync(BUILD_ROOT)) {
    expect(fs.existsSync(buildPath), `missing build mirror ${relPath}`).toBe(true);
    expect(sha256(buildPath), `build mirror mismatch ${relPath}`).toBe(h);
  }
}

function runScript(relPath) {
  const src = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  // eslint-disable-next-line no-new-func
  new Function(src)();
  return src;
}

function mountNode(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(element);
  });
  return {
    container,
    unmount() {
      act(() => {
        root.unmount();
      });
      container.remove();
    },
  };
}

function makeStubRendererClass() {
  return class StubWebGLRenderer {
    constructor(params) {
      this.params = params;
      this.shadowMap = {};
      this.info = { render: { calls: 4, triangles: 256 } };
      this.capabilities = { isWebGL2: true };
      this.extensions = { has: () => true };
    }
    setPixelRatio(ratio) {
      this.pixelRatio = ratio;
    }
    setSize(w, h) {
      this.size = [w, h];
    }
    render(scene, camera) {
      this.scene = scene;
      this.camera = camera;
    }
    dispose() {}
    forceContextLoss() {}
  };
}

describe('Wave 24: 7 STEM Companion, View & Engine Modules Accessibility & Strict-CSP Parity', () => {
  const origMatchMedia = window.matchMedia;
  const origResizeObserver = window.ResizeObserver;

  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
    window.React = React;
    globalThis.React = React;
    window.StemLab = {};
    delete window.Reef3D;
    delete window.Reef3DHabitat;
    delete window.Reef3DExplore;
    delete window.Reef3DSpecies;
    delete window.UniverseFlight;
    delete window.announceToSR;
    window.matchMedia = () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    });
    window.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.matchMedia = origMatchMedia;
    window.ResizeObserver = origResizeObserver;
    delete window.announceToSR;
  });

  it.each(WAVE24_COMPANIONS)(
    'P1. %s parses cleanly and maintains exact 3-copy SHA-256 mirror parity',
    (relPath) => {
      assertThreeCopyParity(relPath);
      const src = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
      expect(() => new vm.Script(src, { filename: relPath })).not.toThrow();
    }
  );

  it('C1. stem_lab/renewables_tycoon_view.js injects idempotent @media (forced-colors: active) CSS into document.head with 0 SSR bytes', () => {
    runScript('stem_lab/renewables_tycoon_engine.js');
    runScript('stem_lab/renewables_tycoon_view.js');

    const styleId = 'allo-renewables-tycoon-w24-a11y-css';
    const st1 = document.getElementById(styleId);
    expect(st1).toBeTruthy();
    expect(st1.textContent).toContain('@media (forced-colors: active)');
    expect(st1.textContent).toContain('Canvas');
    expect(st1.textContent).toContain('CanvasText');
    expect(st1.textContent).toContain('ButtonText');
    expect(st1.textContent).toContain('Highlight');
    expect(st1.textContent).toContain(':focus-visible');

    // 0 SSR bytes: SSR markup never embeds the live-DOM forced-colors <style>
    const ctx = {
      React,
      t: (_k, fb) => fb,
      isDark: false,
      isContrast: false,
    };
    const ssrHtml = renderToStaticMarkup(
      React.createElement(window.StemLab.RenewablesTycoon, { ctx, state: null })
    );
    expect(ssrHtml).toContain('rn-tycoon');
    expect(ssrHtml).not.toContain(styleId);
    expect(ssrHtml).not.toContain('@media (forced-colors: active)');

    // Idempotent re-injection after clearing document.head
    document.head.innerHTML = '';
    const m1 = mountNode(React.createElement(window.StemLab.RenewablesTycoon, { ctx, state: null }));
    const m2 = mountNode(React.createElement(window.StemLab.RenewablesTycoon, { ctx, state: null }));
    try {
      expect(document.head.querySelectorAll(`style#${styleId}`).length).toBe(1);
    } finally {
      m1.unmount();
      m2.unmount();
    }
  });

  it('C2. stem_lab/perception_gallery.js injects idempotent @media (prefers-reduced-motion: reduce) CSS into document.head with 0 SSR bytes', () => {
    runScript('stem_lab/perception_gallery.js');

    const styleId = 'allo-perception-gallery-w24-a11y-css';
    const st = document.getElementById(styleId);
    expect(st).toBeTruthy();
    expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
    expect(st.textContent).toContain('animation-duration: 0.01ms !important;');
    expect(st.textContent).toContain('transition-duration: 0.01ms !important;');
    expect(st.textContent).toContain('scroll-behavior: auto !important;');

    const ctx = {
      React,
      t: (_k, fb) => fb,
      theme: 'light',
      isDark: false,
      isContrast: false,
      toolData: {},
      setToolData: vi.fn(),
    };
    const ssrHtml = renderToStaticMarkup(
      React.createElement(window.StemLab.PerceptionGallery.Component, { ctx, onClose: vi.fn() })
    );
    expect(ssrHtml).toContain('data-perception-gallery');
    expect(ssrHtml).not.toContain(styleId);
    expect(ssrHtml).not.toContain('prefers-reduced-motion');

    // Idempotent live-DOM mount after clearing document.head
    document.head.innerHTML = '';
    const m1 = mountNode(React.createElement(window.StemLab.PerceptionGallery.Component, { ctx, onClose: vi.fn() }));
    const m2 = mountNode(React.createElement(window.StemLab.PerceptionGallery.Component, { ctx, onClose: vi.fn() }));
    try {
      expect(document.head.querySelectorAll(`style#${styleId}`).length).toBe(1);
    } finally {
      m1.unmount();
      m2.unmount();
    }
  });

  it('C3. stem_lab/reef_3d_engine.js auto-respects prefers-reduced-motion (including live change events) and injects idempotent focus-visible / reduced-motion CSS', () => {
    let changeHandler = null;
    const removed = vi.fn();
    window.matchMedia = vi.fn((q) => {
      const isReduce = String(q).includes('prefers-reduced-motion');
      return {
        matches: isReduce,
        addEventListener: (_ev, fn) => {
          if (isReduce) changeHandler = fn;
        },
        removeEventListener: (_ev, fn) => {
          if (fn === changeHandler) removed();
        },
      };
    });

    runScript('stem_lab/reef_3d_habitat.js');
    runScript('stem_lab/reef_3d_engine.js');

    const styleId = 'allo-reef3d-engine-w24-a11y-css';
    const st = document.getElementById(styleId);
    expect(st).toBeTruthy();
    expect(st.textContent).toContain(':focus-visible');
    expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
    expect(st.textContent).toContain('@media (forced-colors: active)');

    const canvas = document.createElement('canvas');
    canvas.getBoundingClientRect = () => ({ width: 640, height: 400 });
    document.body.appendChild(canvas);

    document.head.innerHTML = '';
    const controller = window.Reef3D.mount(canvas, {
      quality: 'low',
      seed: 2,
      layout: {
        lengthM: 10,
        beltHalfWidthM: 2,
        depthM: 7,
        points: [
          { distanceM: 0, category: 'sand' },
          { distanceM: 1, category: 'hard_coral', coralForm: 'branching' },
        ],
        fish: [{ id: 'f0', family: 'parrotfish', alongM: 2, offsetM: 0.4, heightM: 0.6 }],
      },
      THREE: { ...THREE, WebGLRenderer: makeStubRendererClass() },
    });
    try {
      expect(document.head.querySelectorAll(`style#${styleId}`).length).toBe(1);
      expect(canvas.getAttribute('data-reef3d-canvas')).toBe('true');
      // Auto-detected prefers-reduced-motion: reduce from matchMedia
      expect(controller.getState().reducedMotion).toBe(true);
      expect(controller.getState().paused).toBe(true);

      // Live change event toggles reducedMotion cleanly
      expect(typeof changeHandler).toBe('function');
      changeHandler({ matches: false });
      expect(controller.getState().reducedMotion).toBe(false);
      changeHandler({ matches: true });
      expect(controller.getState().reducedMotion).toBe(true);
      expect(controller.getState().paused).toBe(true);
    } finally {
      controller.dispose();
      canvas.remove();
    }
    expect(removed).toHaveBeenCalledTimes(1);
  });

  it('C4. stem_lab/reef_3d_explore.js injects idempotent reduced-motion + focus-visible CSS and announces species/zone exploration politely via aria-live="polite"', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('stem_lab/reef_3d_explore.js');

    const styleId = 'allo-reef3d-explore-w24-a11y-css';
    const st = document.getElementById(styleId);
    expect(st).toBeTruthy();
    expect(st.textContent).toContain(':focus-visible');
    expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
    expect(st.textContent).toContain('@media (forced-colors: active)');

    const canvas = document.createElement('canvas');
    canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 640, height: 400 });
    document.body.appendChild(canvas);

    document.head.innerHTML = '';
    const controller = window.Reef3DExplore.mount(canvas, {
      quality: 'low',
      reducedMotion: true,
      site: {
        seed: 5,
        depthM: 9,
        health: { coralCover: 0.65, bleaching: 0.05, algae: 0.1 },
        population: [
          { id: 'clownfish', count: 2 },
          { id: 'brain_coral', count: 3 },
          { id: 'blue_tang', count: 2 },
        ],
      },
      THREE: { ...THREE, WebGLRenderer: makeStubRendererClass() },
    });
    try {
      expect(document.head.querySelectorAll(`style#${styleId}`).length).toBe(1);
      expect(canvas.getAttribute('data-reef3d-explore-canvas')).toBe('true');

      const liveEl = document.getElementById('allo-reef3d-explore-status');
      expect(liveEl).toBeTruthy();
      expect(liveEl.getAttribute('role')).toBe('status');
      expect(liveEl.getAttribute('aria-live')).toBe('polite');
      expect(liveEl.getAttribute('aria-atomic')).toBe('true');
      expect(liveEl.textContent).toContain('zone');

      // Focusing a reef species updates the polite live region
      const uid = controller.focusNext();
      expect(uid).toBeTruthy();
      expect(liveEl.textContent).toMatch(/Focused .+ in the .+ zone/i);
      expect(srSpy).toHaveBeenCalledWith(expect.stringMatching(/Focused .+ in the .+ zone/i));

      // View switch & photo mode announce politely
      controller.setView('first');
      expect(liveEl.textContent).toContain('first-person reef dive view');
      controller.setPhotoMode(true);
      expect(liveEl.textContent).toContain('Reef photo mode enabled');
      controller.clearFocus();
      expect(liveEl.textContent).toContain('Cleared species focus');
    } finally {
      controller.dispose();
      canvas.remove();
    }
  });

  it('C5. stem_lab/geometry_print_package.js generates strict-CSP, zero-script, zero-PII, WCAG-compliant printable geometry HTML sheets while preserving read()', () => {
    runScript('stem_lab/geometry_print_package.js');
    const api = window.StemLab.geometryPrintPackage;
    expect(typeof api.read).toBe('function');
    expect(typeof api.buildPrintSheetHtml).toBe('function');
    expect(typeof api.renderPrintSheetHtml).toBe('function');

    const html = api.buildPrintSheetHtml(
      {
        manifest: {
          schema: 'alloflow-print-package/1',
          title: 'Bridge Truss <img src=x onerror=alert(1)>',
          description: 'Student truss print test',
          material: 'PLA',
          reviewStatus: 'AWAITING_SLICER_AND_STAFF_REVIEW',
          studentName: 'SHOULD_NEVER_APPEAR_PII',
          email: 'student@school.invalid',
          model: {
            file: 'model.stl',
            units: 'mm',
            coordinateSystem: 'z-up',
            sha256: 'a'.repeat(64),
          },
          source: {
            tool: 'geometryWorld',
            millimetersPerBlock: 10,
            printTurnDegrees: 90,
            editableFile: 'editable-world.json',
          },
        },
        dimensions: { width: 80, depth: 20, height: 10 },
        editableWorld: { schema: 'alloflow-geometry-world/2', blocks: [{ x: 0, y: 0, z: 0 }] },
      },
      { previewDataUrl: 'javascript:alert(1)' }
    );

    // Strict CSP & zero inline scripts
    expect(html).toContain(`content="${STRICT_CSP}"`);
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).not.toMatch(/<script\b/i);

    // WCAG CSS rules present
    expect(html).toContain('@media (prefers-reduced-motion: reduce)');
    expect(html).toContain('@media (forced-colors: active)');
    expect(html).toContain(':focus-visible');
    expect(html).toContain('CanvasText');
    expect(html).toContain('Highlight');

    // Zero-PII header & XSS escaping & rejected unsafe preview URL
    expect(html).toContain('Zero-PII Offline Printable Geometry Sheet');
    expect(html).not.toContain('SHOULD_NEVER_APPEAR_PII');
    expect(html).not.toContain('student@school.invalid');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).not.toContain('<img src=x');
    expect(html).not.toContain('javascript:alert(1)');
    expect(html).toContain('80.0 mm × 20.0 mm × 10.0 mm');
    expect(html).toContain('1 block(s)');
  });

  it('C6. stem_lab/universe_flight_scene.js injects idempotent live-DOM @media (forced-colors: active) and :focus-visible HUD/canvas CSS (0 SSR bytes)', () => {
    runScript('stem_lab/universe_flight_scene.js');

    const styleId = 'allo-universe-flight-w24-a11y-css';
    const st = document.getElementById(styleId);
    expect(st).toBeTruthy();
    expect(st.textContent).toContain('@media (forced-colors: active)');
    expect(st.textContent).toContain(':focus-visible');
    expect(st.textContent).toContain('CanvasText');
    expect(st.textContent).toContain('ButtonText');
    expect(st.textContent).toContain('Highlight');
    expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    // Idempotent injection across reloads (no duplicate <style> elements)
    delete window.UniverseFlight;
    runScript('stem_lab/universe_flight_scene.js');
    expect(document.head.querySelectorAll(`style#${styleId}`).length).toBe(1);

    // Re-injects cleanly if document.head is cleared before reload
    document.head.innerHTML = '';
    delete window.UniverseFlight;
    runScript('stem_lab/universe_flight_scene.js');
    expect(document.head.querySelectorAll(`style#${styleId}`).length).toBe(1);
    const canvas = document.createElement('canvas');
    const scene = window.UniverseFlight.create(canvas, {});
    try {
      expect(typeof scene.dispose).toBe('function');
    } finally {
      scene.dispose();
    }
  });

  it('C7. stem_lab/stem_graph_access.js injects idempotent reduced-motion, forced-colors, and focus-visible CSS with 0 SSR bytes and preserves frozen graph APIs', () => {
    runScript('stem_lab/stem_graph_access.js');

    const styleId = 'allo-stem-graph-access-w24-a11y-css';
    const st = document.getElementById(styleId);
    expect(st).toBeTruthy();
    expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
    expect(st.textContent).toContain('@media (forced-colors: active)');
    expect(st.textContent).toContain(':focus-visible');
    expect(st.textContent).toContain('CanvasText');
    expect(st.textContent).toContain('ButtonText');
    expect(st.textContent).toContain('Highlight');

    const GA = window.StemLab._graphAccess;
    expect(GA.version).toBe(2);
    expect(Object.isFrozen(GA)).toBe(true);

    // 0 SSR bytes: panel() does not embed inline <style> in returned React markup
    const samples = GA.sample((x) => x * x - 4, -5, 5, 51);
    const desc = GA.describeGraph(samples, { evaluate: (x) => x * x - 4, ymin: -10, ymax: 10 });
    const points = GA.explorePoints(samples, desc);
    const ssrHtml = renderToStaticMarkup(
      GA.panel(React, { id: 'w24-test', desc, points, index: 0, samples, open: true })
    );
    expect(ssrHtml).toContain('data-graph-access="w24-test"');
    expect(ssrHtml).not.toContain(styleId);
    expect(ssrHtml).not.toContain('@media (forced-colors: active)');

    // Re-running script after clearing head restores style idempotently while keeping same frozen object
    document.head.innerHTML = '';
    runScript('stem_lab/stem_graph_access.js');
    runScript('stem_lab/stem_graph_access.js');
    expect(window.StemLab._graphAccess).toBe(GA);
    expect(document.head.querySelectorAll(`style#${styleId}`).length).toBe(1);

    // printReport output also embeds strict CSP + WCAG CSS
    let printedHtml = '';
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => ({
      document: {
        open() {},
        write(s) {
          printedHtml += s;
        },
        close() {},
      },
      focus() {},
      print() {},
    }));
    expect(GA.printReport('Quadratic Study', [['Zeros', 'x = -2, 2']])).toBe(true);
    expect(openSpy).toHaveBeenCalled();
    expect(printedHtml).toContain('@media (prefers-reduced-motion: reduce)');
    expect(printedHtml).toContain('@media (forced-colors: active)');
    expect(printedHtml).toContain(':focus-visible');
  });
});
