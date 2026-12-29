// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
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
if (!MODULES_DIR) throw new Error('wave21_stem_sheets_b_core: no vendored React found');

const React = require(path.resolve(MODULES_DIR, 'react'));
const { createRoot } = require(path.resolve(MODULES_DIR, 'react-dom/client'));
const { renderToStaticMarkup } = require(path.resolve(MODULES_DIR, 'react-dom/server'));
const testUtils = require(path.resolve(MODULES_DIR, 'react-dom/test-utils'));
const act = typeof React.act === 'function' ? React.act : testUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const EXPECTED_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'";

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

const WAVE21_B_ALL_16 = [
  'stem_lab/stem_tool_multtable.js',
  'stem_lab/stem_tool_particlelab3d.js',
  'stem_lab/stem_tool_printlab.js',
  'stem_lab/stem_tool_simshelf.js',
  'stem_lab/stem_tool_spacecolony.js',
  'stem_lab/stem_tool_spaceexplorer.js',
  'stem_lab/stem_tool_timeline.js',
  'stem_lab/stem_tool_timeschedule.js',
  'stem_lab/stem_tool_unitconvert.js',
  'stem_lab/stem_tool_zoomgallery.js',
  'stem_lab/stem_tool_firstresponse.js',
  'stem_lab/stem_tool_schoolbehaviortoolkit.js',
  'stem_lab/stem_tool_wheelandfire.js',
  'allo_mascots_module.js',
  'onboarding_helpers_module.js',
  'own_sources_module.js',
  'survey_item_schema_module.js',
  'lesson_file_envelope_module.js',
  'brand_profile_module.js'
];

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
    labToolData: {},
    setToolData: vi.fn(),
    setLabToolData: vi.fn(),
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
  URL.createObjectURL = vi.fn((b) => { capturedBlob = b; return 'blob:wave21'; });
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

function assertStrictCspZeroPiiSheet(html, expectedTitleFragment) {
  expect(html).toContain('<!doctype html>');
  expect(html).toContain('<html lang="en">');
  expect(html).toContain('http-equiv="Content-Security-Policy"');
  expect(html).toContain(EXPECTED_CSP);
  expect(html).toContain("default-src 'none'");
  expect(html).toContain("script-src 'none'");
  expect(html).toContain('name="referrer" content="no-referrer"');
  expect(html).not.toMatch(/<script\b/i);
  expect(html).not.toMatch(/https?:\/\//i);
  expect(html).toMatch(/Zero-PII/i);
  expect(html).toContain('Student:');
  expect(html).toContain('Name:');
  expect(html).toContain('Date:');
  expect(html).toContain('Class:');
  expect(html).not.toContain('PRIVATE_STUDENT_PII_DO_NOT_LEAK');
  expect(html).not.toContain('<img src=x onerror=alert(1)>');
  if (expectedTitleFragment) {
    expect(html).toContain(expectedTitleFragment);
  }
}

describe('Wave 21 Track B: Final 10 STEM Lab Printable Sheets & 6 Core UI Modules WCAG 2.2 AA', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(WAVE21_B_ALL_16)('P1. %s parses cleanly and byte-matches desktop/web-app/public mirror', (relPath) => {
    const rootBuf = fs.readFileSync(path.join(ROOT, relPath));
    const pubBuf = fs.readFileSync(path.join(PUBLIC_ROOT, relPath));
    expect(Buffer.compare(rootBuf, pubBuf), `Mirror drift on ${relPath}`).toBe(0);
    expect(() => new vm.Script(rootBuf.toString('utf8'), { filename: relPath })).not.toThrow();
  });

  // ── GROUP A: Final 10 STEM Lab Strict-CSP Zero-PII Printable Lab Sheets ──
  const STEM_CASES = [
    {
      name: 'A1. multtable',
      file: 'stem_lab/stem_tool_multtable.js',
      toolId: 'multtable',
      title: 'Multiplication Table \u2014 Printable Lab Sheet',
      expectedContent: '7 \u00D7 8 = 56',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        labToolData: { _multExt: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', visualA: 7, visualB: 8, totalCorrect: 12, band: '<img src=x onerror=alert(1)>' } },
        toolData: { _multExt: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', visualA: 7, visualB: 8, totalCorrect: 12, band: '<img src=x onerror=alert(1)>' } }
      }
    },
    {
      name: 'A2. particleLab3d',
      file: 'stem_lab/stem_tool_particlelab3d.js',
      toolId: 'particleLab3d',
      title: 'Particle Lab 3D \u2014 Printable Lab Sheet',
      expectedContent: '450 K',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { particleLab3d: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', preset: 'gas', temperature: 450, count: 80, boxSize: 12 } }
      }
    },
    {
      name: 'A3. printLab',
      file: 'stem_lab/stem_tool_printlab.js',
      toolId: 'printLab',
      title: 'Print Lab \u2014 Printable Lab Sheet',
      expectedContent: '25 mm per unit',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { printLab: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', unitMm: 25, printStage: 'Preflight' } }
      }
    },
    {
      name: 'A4. simShelf',
      file: 'stem_lab/stem_tool_simshelf.js',
      toolId: 'simShelf',
      title: 'Sim Shelf \u2014 Printable Lab Sheet',
      expectedContent: 'Opened: 3',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { _simShelf: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', openedCount: 3, predictedCount: 2, debriefCount: 1 } }
      }
    },
    {
      name: 'A5. spaceColony',
      file: 'stem_lab/stem_tool_spacecolony.js',
      toolId: 'spaceColony',
      title: 'Kepler Colony \u2014 Printable Lab Sheet',
      expectedContent: 'Turn 6',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', colonyTurn: 6, colonyTerraform: 32, colonyBuildings: ['solar', 'hydroponics'], colony: { planet: '<img src=x onerror=alert(1)>' } }
      }
    },
    {
      name: 'A6. spaceExplorer',
      file: 'stem_lab/stem_tool_spaceexplorer.js',
      toolId: 'spaceExplorer',
      title: 'Space Explorer \u2014 Printable Lab Sheet',
      expectedContent: '320 science points',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { spaceExplorer: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', completedMissions: 2, totalScience: 320, missionPhase: 'select' } }
      }
    },
    {
      name: 'A7. timelineStudio',
      file: 'stem_lab/stem_tool_timeline.js',
      toolId: 'timelineStudio',
      title: 'Timeline Studio \u2014 Printable Lab Sheet',
      expectedContent: 'Reading Level Target',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { _timeline: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', generated: 2 } }
      }
    },
    {
      name: 'A8. timeSchedule',
      file: 'stem_lab/stem_tool_timeschedule.js',
      toolId: 'timeSchedule',
      title: 'Time &amp; Schedule Lab \u2014 Printable Lab Sheet',
      expectedContent: '14:30 (24-hour)',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { _timeSchedule: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', clockMinutes: 870, use24: true, bestStreak: 4 } }
      }
    },
    {
      name: 'A9. unitConvert',
      file: 'stem_lab/stem_tool_unitconvert.js',
      toolId: 'unitConvert',
      title: 'Unit Converter \u2014 Printable Lab Sheet',
      expectedContent: '250 cm \u2192 m',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { unitConvert: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', category: 'length', fromUnit: 'cm', toUnit: 'm', value: 250 } }
      }
    },
    {
      name: 'A10. zoomGallery',
      file: 'stem_lab/stem_tool_zoomgallery.js',
      toolId: 'zoomGallery',
      title: 'Zoom Gallery \u2014 Printable Lab Sheet',
      expectedContent: 'Deep-Zoom Observatory Snapshot',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { _zoomGallery: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK' } }
      }
    },
    {
      name: 'A11. firstResponse',
      file: 'stem_lab/stem_tool_firstresponse.js',
      toolId: 'firstResponse',
      title: 'First Response Lab \u2014 Printable Lab Sheet',
      expectedContent: 'G68',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        gradeBand: 'g68',
        toolData: { firstResponse: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', view: 'menu', modulesVisited: { cpr: true, aed: true }, quizState: { score: 4 } } }
      }
    },
    {
      name: 'A12. schoolBehaviorToolkit',
      file: 'stem_lab/stem_tool_schoolbehaviortoolkit.js',
      toolId: 'schoolBehaviorToolkit',
      title: 'School Behavior Toolkit \u2014 Printable Lab Sheet',
      expectedContent: 'Applied Behavior Practice Snapshot',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { schoolBehaviorToolkit: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', activeSection: 'pbis', cycleCompleted: true } }
      }
    },
    {
      name: 'A13. wheelAndFire',
      file: 'stem_lab/stem_tool_wheelandfire.js',
      toolId: 'wheelAndFire',
      title: 'Wheel &amp; Fire: Pottery Lab \u2014 Printable Lab Sheet',
      expectedContent: 'Ceramic Forming &amp; Kiln Telemetry',
      ctxOverrides: {
        activeProfileId: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK',
        toolData: { wheelAndFire: { studentName: 'PRIVATE_STUDENT_PII_DO_NOT_LEAK', clayBody: 'stoneware', method: 'wheel', rpm: 72 } }
      }
    }
  ];

  it.each(STEM_CASES)('$name is SSR-safe (0 bytes in renderToStaticMarkup) and exports strict-CSP zero-PII Lab Sheet with announceToSR', async ({ file, toolId, title, expectedContent, ctxOverrides }) => {
    const lab = loadStemTool(file);
    const announceToSR = vi.fn();
    const ctx = baseCtx({ ...ctxOverrides, announceToSR });

    if (toolId === 'spaceColony') {
      const fcStyle = document.getElementById('allo-spacecolony-forced-colors-css');
      expect(fcStyle, 'spaceColony should inject live-DOM forced-colors CSS').toBeTruthy();
      expect(fcStyle.textContent).toContain('@media (forced-colors: active)');
      expect(fcStyle.textContent).toContain(':focus-visible');
    }

    // SSR Golden Safety: client-mounted export button must emit 0 bytes during SSR
    const ssrHtml = renderToStaticMarkup(React.createElement(() => lab.renderTool(toolId, ctx)));
    expect(ssrHtml).not.toContain('data-print-sheet="1"');

    // Client mount: button renders, downloads strict-CSP zero-PII HTML, announces politely
    const { container, unmount } = mountNode(React.createElement(() => lab.renderTool(toolId, ctx)));
    try {
      const btn = container.querySelector('[data-print-sheet="1"]');
      expect(btn, `${toolId} should render [data-print-sheet="1"] on client mount`).toBeTruthy();
      expect(btn.getAttribute('type')).toBe('button');
      expect(btn.getAttribute('aria-label')).toBeTruthy();

      const { blob, download } = captureHtmlExport(() => { act(() => { btn.click(); }); });
      expect(blob).toBeTruthy();
      expect(download).toMatch(/^alloflow-[a-z0-9-]+-lab-sheet\.html$/);
      const html = await readBlobText(blob);
      assertStrictCspZeroPiiSheet(html, title);
      expect(html).toContain(expectedContent);
      expect(announceToSR).toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  // ── GROUP B: 6 Styled Core Interactive UI Modules WCAG 2.2 AA Polish ──
  describe('Group B: 6 Core Interactive UI Modules WCAG 2.2 AA (Reduced-Motion, Forced-Colors, Focus-Visible & aria-live)', () => {
    it('B1. allo_mascots_module.js injects prefers-reduced-motion, forced-colors: active, and :focus-visible CSS', () => {
      delete window.AlloModules;
      delete window.AlloMascots;
      document.getElementById('allo-mascot-styles')?.remove();
      document.getElementById('tp-focus-styles')?.remove();
      window.React = React;
      const src = fs.readFileSync(path.join(ROOT, 'allo_mascots_module.js'), 'utf8');
      // eslint-disable-next-line no-new-func
      new Function(src)();
      const st = document.getElementById('allo-mascot-styles');
      expect(st).toBeTruthy();
      expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(st.textContent).toContain('@media (forced-colors: active)');
      expect(st.textContent).toContain(':focus-visible');
      expect(st.textContent).toContain('Highlight');
    });

    it('B2. onboarding_helpers_module.js injects prefers-reduced-motion, forced-colors: active, and :focus-visible CSS', () => {
      delete window.AlloOnboarding;
      delete window.AlloModules;
      document.getElementById('allo-onboarding-helpers-a11y-css')?.remove();
      const src = fs.readFileSync(path.join(ROOT, 'onboarding_helpers_module.js'), 'utf8');
      // eslint-disable-next-line no-new-func
      new Function(src)();
      const st = document.getElementById('allo-onboarding-helpers-a11y-css');
      expect(st).toBeTruthy();
      expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(st.textContent).toContain('@media (forced-colors: active)');
      expect(st.textContent).toContain(':focus-visible');
      expect(st.textContent).toContain('Highlight');
    });

    it('B3. own_sources_module.js injects WCAG CSS and updates polite aria-live status on source actions and citation dialog', async () => {
      delete window.AlloOwnSources;
      delete window.AlloResearchEvidence;
      delete window.AlloModules;
      document.getElementById('allo-own-sources-a11y-css')?.remove();
      document.getElementById('allo-ev-a11y-style')?.remove();
      document.getElementById('allo-own-sources-status')?.remove();
      const srSpy = vi.fn();
      window.announceToSR = srSpy;
      const src = fs.readFileSync(path.join(ROOT, 'own_sources_module.js'), 'utf8');
      // eslint-disable-next-line no-new-func
      new Function(src)();

      const st = document.getElementById('allo-own-sources-a11y-css');
      expect(st).toBeTruthy();
      expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(st.textContent).toContain('@media (forced-colors: active)');
      expect(st.textContent).toContain(':focus-visible');

      // Exercise citation dialog CSS + polite aria-live feedback
      const snap = window.AlloResearchEvidence.snapshot([{ sourceId: 's1', evidenceId: 'e1', title: 'Lab Reading', locatorLabel: 'p. 2', snippet: 'Photosynthesis converts light into chemical energy.' }]);
      window.AlloResearchEvidence.remember(snap);
      window.AlloResearchEvidence.show(snap[0].id);
      const evStyle = document.getElementById('allo-ev-a11y-style');
      expect(evStyle).toBeTruthy();
      expect(evStyle.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(evStyle.textContent).toContain('@media (forced-colors: active)');
      expect(evStyle.textContent).toContain(':focus-visible');
      const dialogLive = document.querySelector('[data-allo-research-evidence-live="1"]');
      expect(dialogLive).toBeTruthy();
      expect(dialogLive.getAttribute('aria-live')).toBe('polite');
      expect(dialogLive.getAttribute('role')).toBe('status');

      // Exercise source mutation polite status live region
      window.LumenEvidence = {
        readingScope: () => 'scope:test',
        createProjectStore: () => ({
          loadState: async () => ({ ok: true, project: { sources: [{ id: 's1', title: 'Doc 1', active: true, allowAI: true, content: 'abc' }] } }),
          save: async () => ({ ok: true })
        }),
        setSourceActive: (proj, sid, active) => ({
          ...proj,
          sources: proj.sources.map((s) => (s.id === sid ? { ...s, active } : s))
        }),
        removeSource: (proj, sid) => ({
          ...proj,
          sources: proj.sources.filter((s) => s.id !== sid)
        })
      };
      const toggleRes = await window.AlloOwnSources.setSourceActive('s1', false, {});
      expect(toggleRes.ok).toBe(true);
      const liveRegion = document.getElementById('allo-own-sources-status');
      expect(liveRegion).toBeTruthy();
      expect(liveRegion.getAttribute('aria-live')).toBe('polite');
      expect(liveRegion.textContent).toContain('excluded');
      expect(srSpy).toHaveBeenCalled();

      delete window.LumenEvidence;
      delete window.announceToSR;
    });

    it('B4. survey_item_schema_module.js injects WCAG CSS and emits reduced-motion + forced-colors + focus-visible in HTML outputs', () => {
      delete window.AlloModules;
      document.getElementById('allo-survey-schema-a11y-css')?.remove();
      const src = fs.readFileSync(path.join(ROOT, 'survey_item_schema_module.js'), 'utf8');
      // eslint-disable-next-line no-new-func
      new Function(src)();
      const st = document.getElementById('allo-survey-schema-a11y-css');
      expect(st).toBeTruthy();
      expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(st.textContent).toContain('@media (forced-colors: active)');
      expect(st.textContent).toContain(':focus-visible');

      const S = window.AlloModules.SurveyItemSchema;
      const tpl = S.fromDistrictSurveyTemplate('family_belonging', { districtName: 'Test USD' });
      const surveyHtml = S.buildDistrictSurveyHtml(tpl);
      expect(surveyHtml).toContain('@media (prefers-reduced-motion: reduce)');
      expect(surveyHtml).toContain('@media (forced-colors: active)');
      expect(surveyHtml).toContain(':focus-visible');

      const cohort = S.generateSamplePpsCohort(tpl, 12);
      const agg = S.aggregateDistrictSurveyResponses(tpl, cohort);
      const boardHtml = S.buildDistrictBoardSummaryHtml(agg, { districtName: 'Test USD' });
      expect(boardHtml).toContain('@media (prefers-reduced-motion: reduce)');
      expect(boardHtml).toContain('@media (forced-colors: active)');
      expect(boardHtml).toContain(':focus-visible');
    });

    it('B5. lesson_file_envelope_module.js injects WCAG CSS and emits reduced-motion + forced-colors + focus-visible in HTML envelope', () => {
      delete window.AlloModules;
      document.getElementById('allo-lesson-envelope-a11y-css')?.remove();
      const src = fs.readFileSync(path.join(ROOT, 'lesson_file_envelope_module.js'), 'utf8');
      // eslint-disable-next-line no-new-func
      new Function(src)();
      const st = document.getElementById('allo-lesson-envelope-a11y-css');
      expect(st).toBeTruthy();
      expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(st.textContent).toContain('@media (forced-colors: active)');
      expect(st.textContent).toContain(':focus-visible');

      const Env = window.AlloModules.LessonFileEnvelope;
      const built = Env.build({ lessonJsonText: JSON.stringify({ title: 'Test Lesson', history: [] }), title: 'Test Lesson' });
      expect(built).toContain('@media (prefers-reduced-motion: reduce)');
      expect(built).toContain('@media (forced-colors: active)');
      expect(built).toContain(':focus-visible');
    });

    it('B6. brand_profile_module.js injects WCAG CSS and emits reduced-motion + forced-colors + focus-visible in brandProfileToCSS', () => {
      delete window.AlloModules;
      document.getElementById('allo-brand-profile-a11y-css')?.remove();
      const src = fs.readFileSync(path.join(ROOT, 'brand_profile_module.js'), 'utf8');
      // eslint-disable-next-line no-new-func
      new Function(src)();
      const st = document.getElementById('allo-brand-profile-a11y-css');
      expect(st).toBeTruthy();
      expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(st.textContent).toContain('@media (forced-colors: active)');
      expect(st.textContent).toContain(':focus-visible');

      const BP = window.AlloModules.BrandProfile;
      const css = BP.brandProfileToCSS({ name: 'Test School', colors: BP.DEFAULT_COLORS });
      expect(css).toContain('@media (prefers-reduced-motion: reduce)');
      expect(css).toContain('@media (forced-colors: active)');
      expect(css).toContain(':focus-visible');
    });
  });
});
