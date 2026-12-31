// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');
const MODULES_DIR = ['desktop/web-app/node_modules', 'node_modules']
  .map((p) => path.resolve(ROOT, p))
  .find((p) => fs.existsSync(path.resolve(p, 'react')));
if (!MODULES_DIR) throw new Error('wave21_stem_sheets_a: no vendored React found');

const React = require(path.resolve(MODULES_DIR, 'react'));
const { createRoot } = require(path.resolve(MODULES_DIR, 'react-dom/client'));
const { renderToStaticMarkup } = require(path.resolve(MODULES_DIR, 'react-dom/server'));
const testUtils = require(path.resolve(MODULES_DIR, 'react-dom/test-utils'));
const act = typeof React.act === 'function' ? React.act : testUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const EXPECTED_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'; object-src 'none'";
const XSS_PAYLOAD = '<img src=x onerror=alert(1)>';
const XSS_ESCAPED = '&lt;img src=x onerror=alert(1)&gt;';

const ctxStub = new Proxy({
  createLinearGradient: () => ({ addColorStop() {} }),
  createRadialGradient: () => ({ addColorStop() {} }),
  measureText: () => ({ width: 0 }),
  getImageData: () => ({ data: new Uint8ClampedArray(4) })
}, { get: (target, key) => target[key] || (() => ctxStub) });

if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = function () { return ctxStub; };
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
if (!window.matchMedia) {
  window.matchMedia = () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {}
  });
}

const Icons = new Proxy({}, {
  get: () => () => React.createElement('span', { 'aria-hidden': 'true' })
});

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

function loadStemTool(relPath) {
  const reg = {
    _registry: {},
    _order: [],
    registerTool(id, cfg) { cfg.id = id; this._registry[id] = cfg; this._order.push(id); },
    isRegistered(id) { return !!this._registry[id]; },
    getRegisteredTools() { return this._order.map((id) => this._registry[id]); },
    renderTool(id, ctx) { return this._registry[id].render(ctx); },
    loadScriptResilient() { return new Promise(() => {}); },
    ensureThree() { return new Promise(() => {}); },
    makeBayViewer() {
      return { attach() {}, sync() {}, nudge() {}, zoom() {}, reset() {}, status() { return 'idle'; } };
    },
    makeOrbitViewer() {
      return { attach() {}, push() {}, onStatusChange() {}, dispose() {}, status() { return 'idle'; } };
    },
    screenCrisisText() { return null; }
  };
  window.StemLab = reg;
  globalThis.StemLab = reg;
  window.React = React;
  globalThis.React = React;
  if (relPath.includes('flightsim') && !window.__alloSkySchoolGeo) {
    const geoSrc = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_data_skyschool_geo.js'), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(geoSrc)();
  }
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

async function readBlobText(blob) {
  if (!blob) return '';
  if (typeof blob.text === 'function') return await blob.text();
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsText(blob);
  });
}

function captureHtmlExport(runClick) {
  let capturedBlob = null;
  let capturedDownload = '';
  const origCreate = URL.createObjectURL;
  const origRevoke = URL.revokeObjectURL;
  const origClick = HTMLAnchorElement.prototype.click;
  URL.createObjectURL = vi.fn((b) => { capturedBlob = b; return 'blob:wave21a'; });
  URL.revokeObjectURL = vi.fn();
  HTMLAnchorElement.prototype.click = function () {
    capturedDownload = this.download || '';
  };
  try {
    runClick();
  } finally {
    URL.createObjectURL = origCreate;
    URL.revokeObjectURL = origRevoke;
    HTMLAnchorElement.prototype.click = origClick;
  }
  return { blob: capturedBlob, download: capturedDownload };
}

function assertStrictCspZeroPiiHtml(html, expectedTitleFragment) {
  expect(html).toContain('<!doctype html>');
  expect(html).toContain('<html lang="en">');
  expect(html).toContain(`<meta http-equiv="Content-Security-Policy" content="${EXPECTED_CSP}">`);
  expect(html).toContain("default-src 'none'");
  expect(html).toContain("script-src 'none'");
  expect(html).toContain('name="referrer" content="no-referrer"');
  expect(html).not.toMatch(/<script\b/i);
  expect(html).not.toMatch(/https?:\/\//i);
  expect(html).toMatch(/Zero-PII/i);
  expect(html).toContain('Name:');
  expect(html).toContain('Date:');
  expect(html).toContain('Class:');
  expect(html).not.toContain('PRIVATE_STUDENT_PII_DO_NOT_LEAK');
  expect(html).not.toContain('student@school.example');
  expect(html).not.toContain(XSS_PAYLOAD);
  if (expectedTitleFragment) {
    expect(html).toContain(expectedTitleFragment);
  }
}

const WAVE21_TOOLS = [
  {
    name: '1. alloBotSage',
    file: 'stem_lab/stem_tool_allobotsage.js',
    toolId: 'alloBotSage',
    title: 'AlloBot Sage Lab Sheet',
    expectedDownload: 'alloflow-allobotsage-lab-sheet.html',
    expectedContent: ['4 casts', 'Highest spell LV 3', XSS_ESCAPED],
    ctxOverrides: {
      activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
      toolData: {
        alloBotSage: {
          studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
          email: 'student@school.example',
          phase: 'hub',
          difficulty: 'scholar',
          selectedSector: XSS_PAYLOAD,
          expeditionsCompleted: 2,
          totalCasts: 4,
          essence: 85,
          spellLevels: { photon: 3 },
          sectorsCleared: { s1: true, s2: true },
          bossesDefeated: { b1: true }
        }
      }
    }
  },
  {
    name: '2. arccity',
    file: 'stem_lab/stem_tool_arccity.js',
    toolId: 'arccity',
    title: 'Arc City: Function Graphing Lab Sheet',
    expectedDownload: 'alloflow-arccity-lab-sheet.html',
    expectedContent: ['L3', 'parabola', XSS_ESCAPED],
    ctxOverrides: {
      activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
      toolData: {
        studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        _arccity: {
          schemaVersion: 3,
          levelId: 'L3',
          tier: XSS_PAYLOAD,
          view: 'play',
          byLevel: { L1: { solved: true, independent: true }, L2: { solved: true, independent: false } },
          badges: ['first_arc', 'clean_shot']
        }
      }
    }
  },
  {
    name: '3. archStudio',
    file: 'stem_lab/stem_tool_archstudio.js',
    toolId: 'archStudio',
    title: 'Architecture Studio Lab Sheet',
    expectedDownload: 'alloflow-archstudio-lab-sheet.html',
    expectedContent: ['2 materials', XSS_ESCAPED],
    ctxOverrides: {
      activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
      toolData: {
        archStudio: {
          studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
          projectName: XSS_PAYLOAD,
          activeMaterial: 'brick',
          materialsUsed: { stone: true, brick: true },
          stylesUsed: { modern: true }
        }
      }
    }
  },
  {
    name: '4. behaviorLab',
    file: 'stem_lab/stem_tool_behaviorlab.js',
    toolId: 'behaviorLab',
    title: 'Behavior Lab Sheet',
    expectedDownload: 'alloflow-behaviorlab-lab-sheet.html',
    expectedContent: ['Level 4 of 9', '65', XSS_ESCAPED],
    ctxOverrides: {
      activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
      toolData: {
        studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        blPhase: 'intro',
        blLevel: 4,
        blSchedule: XSS_PAYLOAD,
        blTick: 65,
        blCumRecord: [1, 2, 3, 4]
      }
    }
  },
  {
    name: '5. consciousnessLab',
    file: 'stem_lab/stem_tool_consciousness.js',
    toolId: 'consciousnessLab',
    title: 'Consciousness Theory Lab Sheet',
    expectedDownload: 'alloflow-consciousness-lab-sheet.html',
    expectedContent: ['compare', XSS_ESCAPED],
    ctxOverrides: {
      activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
      toolData: {
        consciousnessLab: {
          studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
          activeView: 'compare',
          focusQuestion: XSS_PAYLOAD,
          quizAnswers: { q1: 0, q2: 1 }
        }
      }
    }
  },
  {
    name: '6. fieldJourneys',
    file: 'stem_lab/stem_tool_fieldjourneys.js',
    toolId: 'fieldJourneys',
    title: 'Field Journeys Lab Sheet',
    expectedDownload: 'alloflow-fieldjourneys-lab-sheet.html',
    expectedContent: ['Watershed', XSS_ESCAPED],
    ctxOverrides: {
      activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
      toolData: {
        fieldJourneys: {
          studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
          campaign: 'Watershed Corridor ' + XSS_PAYLOAD,
          focus: 'Riparian Shade & Cold-Water Trout',
          decisions: [{ id: 'd1' }, { id: 'd2' }]
        }
      }
    }
  },
  {
    name: '7. flightSim',
    file: 'stem_lab/stem_tool_flightsim.js',
    toolId: 'flightSim',
    title: 'SkySchool Flight Simulator Lab Sheet',
    expectedDownload: 'alloflow-flightsim-lab-sheet.html',
    expectedContent: ['cessna172', '3 min 20 s', XSS_ESCAPED],
    ctxOverrides: {
      activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
      toolData: {
        flightSim: {
          studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
          view: 'menu',
          aircraft: 'cessna172',
          airport: XSS_PAYLOAD,
          totalFlightTime: 200,
          visitedAirports: ['KJFK', 'KBOS', 'KPWM']
        }
      }
    }
  },
  {
    name: '8. lawNavigator',
    file: 'stem_lab/stem_tool_lawnavigator.js',
    toolId: 'lawNavigator',
    title: 'Education Law Navigator Lab Sheet',
    expectedDownload: 'alloflow-lawnavigator-lab-sheet.html',
    expectedContent: ['300.320', XSS_ESCAPED],
    ctxOverrides: {
      activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
      toolData: {
        lawNavigator: {
          studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
          view: 'home',
          doc: 'idea-part-b',
          section: '300.320',
          comparedTopic: XSS_PAYLOAD,
          viewed: { '300.320': true, '300.321': true }
        }
      }
    }
  },
  {
    name: '9. machineLab',
    file: 'stem_lab/stem_tool_machinelab.js',
    toolId: 'machineLab',
    title: 'Machine Lab Sheet',
    expectedDownload: 'alloflow-machinelab-lab-sheet.html',
    expectedContent: ['2 / 6 benches', XSS_ESCAPED],
    ctxOverrides: {
      activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
      toolData: {
        machineLab: {
          studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
          view: 'bench',
          machine: XSS_PAYLOAD,
          band: 'explorer',
          provenBenches: { lever: true, pulley: true },
          machinesFired: ['trebuchet'],
          oneChangeStreak: 2
        }
      }
    }
  },
  {
    name: '10. moonMission',
    file: 'stem_lab/stem_tool_moonmission.js',
    toolId: 'moonMission',
    title: 'Apollo Moon Mission Lab Sheet',
    expectedDownload: 'alloflow-moonmission-lab-sheet.html',
    expectedContent: ['Phase 4 of 10', '-6.8', XSS_ESCAPED],
    ctxOverrides: {
      activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
      toolData: {
        moonMission: {
          studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
          missionPhase: 3,
          difficulty: XSS_PAYLOAD,
          entryAngle: -6.8,
          quizCorrect: 5,
          lunarSamples: [{ type: 'basalt' }, { type: 'anorthosite' }]
        }
      }
    }
  }
];

describe('Wave 21 STEM Lab Sheets A: Strict-CSP Zero-PII Printable Lab Sheets (10 Tools)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  it.each(WAVE21_TOOLS)(
    'A. $name parses cleanly, matches desktop/web-app/public mirror, and preserves a11y CSS rules',
    ({ file }) => {
      const rootBuf = fs.readFileSync(path.join(ROOT, file));
      const pubBuf = fs.readFileSync(path.join(PUBLIC_ROOT, file));
      expect(Buffer.compare(rootBuf, pubBuf), `Mirror drift on ${file}`).toBe(0);

      const src = rootBuf.toString('utf8');
      expect(() => new vm.Script(src, { filename: file })).not.toThrow();
      expect(src).toMatch(/prefers-reduced-motion/);
      expect(src).toContain(':focus-visible');
      expect(src).toMatch(/forced-colors:\s*active/);
    }
  );

  it.each(WAVE21_TOOLS)(
    'B. $name client-mounts strict-CSP zero-PII Lab Sheet (.html), escapes HTML, calls announceToSR, and preserves SSR goldens',
    async ({ file, toolId, title, expectedDownload, expectedContent, ctxOverrides }) => {
      const lab = loadStemTool(file);
      const announceToSR = vi.fn();
      const ctx = baseCtx({ ...ctxOverrides, announceToSR });

      // SSR golden safety: 0 bytes emitted for client-mounted export bar during renderToStaticMarkup
      const ssrHtml = renderToStaticMarkup(React.createElement(() => lab.renderTool(toolId, ctx)));
      expect(ssrHtml).not.toContain('data-print-sheet="1"');

      // Client mount: button renders and triggers strict-CSP zero-PII HTML Blob download
      const { container, unmount } = mountNode(
        React.createElement(() => lab.renderTool(toolId, ctx))
      );
      try {
        const btn = container.querySelector('[data-print-sheet="1"]');
        expect(btn, `${toolId} should render client-mounted [data-print-sheet="1"] button`).toBeTruthy();
        expect(btn.getAttribute('type')).toBe('button');
        expect(btn.getAttribute('aria-label')).toBeTruthy();

        const { blob, download } = captureHtmlExport(() => { act(() => { btn.click(); }); });
        expect(blob).toBeTruthy();
        expect(download).toBe(expectedDownload);

        const html = await readBlobText(blob);
        assertStrictCspZeroPiiHtml(html, title);
        for (const fragment of expectedContent) {
          expect(html).toContain(fragment);
        }
        expect(announceToSR).toHaveBeenCalled();
      } finally {
        unmount();
      }
    }
  );
});
