// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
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
if (!MODULES_DIR) throw new Error('wave22_stem_packets_css_parity: no vendored React found');

const React = require(path.resolve(MODULES_DIR, 'react'));
const { createRoot } = require(path.resolve(MODULES_DIR, 'react-dom/client'));
const { renderToStaticMarkup } = require(path.resolve(MODULES_DIR, 'react-dom/server'));
const testUtils = require(path.resolve(MODULES_DIR, 'react-dom/test-utils'));
const act = typeof React.act === 'function' ? React.act : testUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const ctxStub = new Proxy(
  {
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    measureText: () => ({ width: 20 }),
    getImageData: () => ({ data: new Uint8ClampedArray(4) })
  },
  { get: (target, key) => target[key] || (() => ctxStub) }
);

if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = function () {
    return ctxStub;
  };
}
if (!global.requestAnimationFrame) global.requestAnimationFrame = () => 0;
if (!global.cancelAnimationFrame) global.cancelAnimationFrame = () => {};
if (!global.ResizeObserver) {
  global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.ResizeObserver = global.ResizeObserver;
}
if (!global.IntersectionObserver) {
  global.IntersectionObserver = class IntersectionObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.IntersectionObserver = global.IntersectionObserver;
}
if (!window.matchMedia) {
  window.matchMedia = () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {}
  });
}

const Icons = new Proxy(
  {},
  { get: () => () => React.createElement('span', { 'aria-hidden': 'true' }) }
);

const STEM_FORCED_COLORS_4 = [
  { file: 'stem_lab/stem_tool_fisherlab.js', toolId: 'fisherLab', styleId: 'allo-fisherlab-w22-a11y-css' },
  { file: 'stem_lab/stem_tool_renewables.js', toolId: 'renewablesLab', styleId: 'allo-renewables-w22-a11y-css' },
  { file: 'stem_lab/stem_tool_roadready.js', toolId: 'roadReady', styleId: 'allo-roadready-w22-a11y-css' },
  { file: 'stem_lab/stem_tool_singing.js', toolId: 'singing', styleId: 'allo-singing-w22-a11y-css' }
];

const STEM_REDUCED_MOTION_4 = [
  { file: 'stem_lab/stem_tool_bridgelab.js', toolId: 'bridgeLab', styleId: 'allo-bridgelab-w22-a11y-css' },
  { file: 'stem_lab/stem_tool_citylab.js', toolId: 'cityLab', styleId: 'allo-citylab-w22-a11y-css' },
  { file: 'stem_lab/stem_tool_geologyexplorer.js', toolId: 'geologyExplorer', styleId: 'allo-geologyexplorer-w22-a11y-css' },
  { file: 'stem_lab/stem_tool_heatlab.js', toolId: 'heatLab', styleId: 'allo-heatlab-w22-a11y-css' }
];

const STEM_ALL_8 = [
  ...STEM_FORCED_COLORS_4.map((x) => ({ ...x, kind: 'forced-colors' })),
  ...STEM_REDUCED_MOTION_4.map((x) => ({ ...x, kind: 'reduced-motion' }))
];

const PACKETS_CSS_24 = [
  'packets-advisory.css',
  'packets-area-model-teach.css',
  'packets-balance-teach.css',
  'packets-chain-teach.css',
  'packets-class.css',
  'packets-district-console.css',
  'packets-district-setup.css',
  'packets-evidence.css',
  'packets-fluency-teach.css',
  'packets-fraction-teach.css',
  'packets-lesson-block.css',
  'packets-math-teach.css',
  'packets-morphology-teach.css',
  'packets-morphology.css',
  'packets-number-line-teach.css',
  'packets-place-value-teach.css',
  'packets-quiz-bank.css',
  'packets-rti.css',
  'packets-sentence-teach.css',
  'packets-spelling-teach.css',
  'packets-time-teach.css',
  'packets-vocab-teach.css',
  'packets-week-planner.css',
  'packets-word-problem-teach.css'
];

const LAUNCH_PROMO_CSS_4 = [
  { file: 'pps-launch.css', requireFC: true, requireRM: true },
  { file: 'promo-discover.css', requireFC: true, requireRM: false },
  { file: 'promo-explore.css', requireFC: true, requireRM: false },
  { file: 'promo-guides.css', requireFC: true, requireRM: true }
];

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

function checkBalancedCssBraces(src) {
  let depth = 0;
  let inStr = null;
  let inComment = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    const n = src[i + 1];
    if (inComment) {
      if (c === '*' && n === '/') {
        inComment = false;
        i++;
      }
      continue;
    }
    if (inStr) {
      if (c === '\\') {
        i++;
        continue;
      }
      if (c === inStr) inStr = null;
      continue;
    }
    if (c === '/' && n === '*') {
      inComment = true;
      i++;
      continue;
    }
    if (c === '"' || c === "'") {
      inStr = c;
      continue;
    }
    if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth < 0) return false;
    }
  }
  return depth === 0 && !inStr && !inComment;
}

function loadStemTool(relPath) {
  const reg = {
    _registry: {},
    _order: [],
    registerTool(id, cfg) {
      cfg.id = id;
      this._registry[id] = cfg;
      this._order.push(id);
    },
    isRegistered(id) {
      return !!this._registry[id];
    },
    getRegisteredTools() {
      return this._order.map((id) => this._registry[id]);
    },
    renderTool(id, ctx) {
      return this._registry[id].render(ctx);
    },
    loadScriptResilient() {
      return new Promise(() => {});
    },
    ensureThree() {
      return new Promise(() => {});
    },
    makeBayViewer() {
      return { attach() {}, sync() {}, nudge() {}, zoom() {}, reset() {}, status() { return 'idle'; } };
    },
    makeOrbitViewer() {
      return { attach() {}, push() {}, onStatusChange() {}, dispose() {}, status() { return 'idle'; } };
    },
    studyLights() {},
    screenCrisisText() {
      return null;
    }
  };
  window.StemLab = reg;
  globalThis.StemLab = reg;
  window.React = React;
  globalThis.React = React;
  const src = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  // eslint-disable-next-line no-new-func
  new Function(src)();
  return reg;
}

function baseCtx(overrides = {}) {
  const noop = () => {};
  return {
    React,
    t: (_k, fb) => (fb != null ? fb : _k),
    theme: 'light',
    isDark: false,
    isContrast: false,
    toolData: {},
    setToolData: vi.fn(),
    update: vi.fn(),
    updateMulti: vi.fn(),
    setStemLabTool: noop,
    setStemLabTab: noop,
    setToolSnapshots: vi.fn(),
    toolSnapshots: [],
    addToast: vi.fn(),
    announceToSR: vi.fn(),
    awardXP: noop,
    getXP: () => 0,
    beep: noop,
    celebrate: noop,
    canvasNarrate: noop,
    canvasA11yDesc: noop,
    a11yClick: (fn) => ({ onClick: fn, role: 'button', tabIndex: 0 }),
    icons: Icons,
    gradeLevel: '8th Grade',
    props: {},
    srOnly: {},
    ...overrides
  };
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
    }
  };
}

describe('Wave 22: 152/152 STEM Labs & 60/60 Packets + Launch/Promo CSS Parity', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  it('A1. Global 152/152 STEM Labs contain literal @media forced-colors, @media prefers-reduced-motion, and :focus-visible', () => {
    const stemFiles = fs
      .readdirSync(path.join(ROOT, 'stem_lab'))
      .filter((f) => /^stem_tool_.*\.js$/.test(f))
      .sort();
    expect(stemFiles.length).toBe(152);

    const missingFC = [];
    const missingRM = [];
    const missingFV = [];
    for (const f of stemFiles) {
      const src = fs.readFileSync(path.join(ROOT, 'stem_lab', f), 'utf8');
      if (!/@media\s*\(\s*forced-colors\s*:\s*active\s*\)/i.test(src)) missingFC.push(f);
      if (!/@media\s*\(\s*prefers-reduced-motion\s*:\s*(?:reduce|no-preference)\s*\)/i.test(src)) missingRM.push(f);
      if (!src.includes(':focus-visible')) missingFV.push(f);
    }
    expect(missingFC).toEqual([]);
    expect(missingRM).toEqual([]);
    expect(missingFV).toEqual([]);
  });

  it.each(STEM_ALL_8)(
    'A2. $file parses cleanly, keeps 3-copy mirror parity, adds 0 SSR bytes, and idempotently injects #$styleId on load/mount',
    ({ file, toolId, styleId, kind }) => {
      assertThreeCopyParity(file);
      const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
      expect(() => new vm.Script(src, { filename: file })).not.toThrow();

      const reg = loadStemTool(file);
      expect(reg.isRegistered(toolId)).toBe(true);

      const injectedOnLoad = document.getElementById(styleId);
      expect(injectedOnLoad, `expected #${styleId} in document.head after loading ${file}`).toBeTruthy();

      const css = injectedOnLoad.textContent || '';
      if (kind === 'forced-colors') {
        expect(css).toContain('@media (forced-colors: active)');
        expect(css).toContain('Canvas');
        expect(css).toContain('CanvasText');
        expect(css).toContain('ButtonText');
        expect(css).toContain('Highlight');
        expect(css).toContain(':focus-visible');
      } else {
        expect(css).toContain('@media (prefers-reduced-motion: reduce)');
        expect(css).toContain('animation-duration: 0.01ms !important;');
        expect(css).toContain('animation-iteration-count: 1 !important;');
        expect(css).toContain('transition-duration: 0.01ms !important;');
        expect(css).toContain('scroll-behavior: auto !important;');
      }

      // Verify 0 SSR bytes: SSR markup never embeds the live-DOM <style> element
      const Host = () => reg.renderTool(toolId, baseCtx());
      const ssrHtml = renderToStaticMarkup(React.createElement(Host));
      expect(ssrHtml.length).toBeGreaterThan(0);
      expect(ssrHtml).not.toContain(styleId);

      // Verify idempotent live-DOM injection on mount even when document.head was cleared
      document.head.innerHTML = '';
      const mounted1 = mountNode(React.createElement(Host));
      const mounted2 = mountNode(React.createElement(Host));
      const matches = document.head.querySelectorAll(`style#${styleId}`);
      expect(matches.length).toBe(1);
      expect(matches[0].textContent).toBe(css);
      mounted1.unmount();
      mounted2.unmount();
    }
  );

  it('B1. Global 60/60 packets*.css files contain both @media prefers-reduced-motion and @media forced-colors', () => {
    const packetCss = fs
      .readdirSync(ROOT)
      .filter((f) => /^packets.*\.css$/.test(f))
      .sort();
    expect(packetCss.length).toBeGreaterThanOrEqual(60);

    const missingRM = [];
    const missingFC = [];
    for (const f of packetCss) {
      const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
      if (!/@media\s*\(\s*prefers-reduced-motion\s*:\s*(?:reduce|no-preference)\s*\)/i.test(src)) missingRM.push(f);
      if (!/@media\s*\(\s*forced-colors\s*:\s*active\s*\)/i.test(src)) missingFC.push(f);
    }
    expect(missingRM).toEqual([]);
    expect(missingFC).toEqual([]);
  });

  it.each(PACKETS_CSS_24)('B2. %s has balanced braces, literal reduced-motion parity, and 3-copy mirror parity', (file) => {
    assertThreeCopyParity(file);
    const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
    expect(checkBalancedCssBraces(src), `unbalanced braces in ${file}`).toBe(true);
    expect(src).toContain('@media (prefers-reduced-motion: reduce)');
    expect(src).toMatch(/@media\s*\(\s*forced-colors\s*:\s*active\s*\)/i);
    if (file === 'packets-district-setup.css') {
      expect(src).toContain(':focus-visible');
    }
  });

  it.each(LAUNCH_PROMO_CSS_4)(
    'C1. $file has balanced braces, required forced-colors / reduced-motion @media rules, and 3-copy mirror parity',
    ({ file, requireFC, requireRM }) => {
      assertThreeCopyParity(file);
      const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
      expect(checkBalancedCssBraces(src), `unbalanced braces in ${file}`).toBe(true);
      if (requireFC) {
        expect(src).toContain('@media (forced-colors: active)');
        expect(src).toContain('CanvasText');
        expect(src).toContain('ButtonText');
        expect(src).toContain('Highlight');
      }
      if (requireRM) {
        expect(src).toContain('@media (prefers-reduced-motion: reduce)');
      }
    }
  );
});
