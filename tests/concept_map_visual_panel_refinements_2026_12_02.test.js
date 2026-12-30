// Wave 6 regression tests (2026-12-02):
// Covers Key Concept Map, Concept Map Handlers + host stubs, and Visual Panel & Label Challenge
// P0/P1 reliability fixes, security hardening, pedagogy/UDL upgrades, and WCAG 2.2 AA compliance.

import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { presentCopies } from './helpers/build_mirrors.js';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require2(resolve(MODULES_DIR, 'react-dom/client'));
const { act } = require2(resolve(MODULES_DIR, 'react-dom/test-utils'));
const axe = require2(require2.resolve('axe-core', { paths: [process.cwd(), MODULES_DIR] }));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');
const roots = [];

class FakeResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function mountComp(Component, props) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  roots.push({ root, host });
  act(() => {
    root.render(React.createElement(Component, props));
  });
  return {
    host,
    rerender(nextProps) {
      act(() => {
        root.render(React.createElement(Component, nextProps));
      });
    },
  };
}

function setInputValue(input, value) {
  const proto = input.tagName === 'TEXTAREA'
    ? window.HTMLTextAreaElement.prototype
    : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  setter.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

function setSelectValue(select, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
  setter.call(select, value);
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

beforeAll(() => {
  globalThis.ResizeObserver = FakeResizeObserver;
  window.ResizeObserver = FakeResizeObserver;
  window.React = React;
  globalThis.React = React;
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
  window.AlloModules = window.AlloModules || {};
  delete window.AlloModules.KeyConceptMapModule;
  delete window.AlloModules.KeyConceptMapView;
  delete window.AlloModules.CmapHandlersModule;
  delete window.AlloModules.CmapHandlers;
  delete window.__visualPanelModuleLoaded;
  delete window.AlloModules.VisualPanelModule;
  delete window.AlloModules.VisualPanelGrid;
  // eslint-disable-next-line no-new-func
  new Function(read('key_concept_map_module.js'))();
  // eslint-disable-next-line no-new-func
  new Function(read('concept_map_handlers_module.js'))();
  // eslint-disable-next-line no-new-func
  new Function(read('visual_panel_module.js'))();
});

afterEach(() => {
  while (roots.length) {
    const { root, host } = roots.pop();
    act(() => root.unmount());
    host.remove();
  }
  delete window.__alloQrStudentMode;
  delete window.__alloAiSecretsLocked;
  delete window.__alloStudentAiDisabled;
});

describe('Wave 6 — 4-way mirror parity & scoped a11y CSS', () => {
  const MIRRORS = presentCopies([
    'desktop/web-app/public',
    'desktop/web-app/build',
    'desktop/app-build',
  ]);

  it.each(['key_concept_map_module.js', 'concept_map_handlers_module.js', 'visual_panel_module.js'])(
    'keeps %s byte-identical across all 4 locations',
    (mod) => {
      const rootSrc = read(mod);
      for (const dir of MIRRORS) {
        expect(read(`${dir}/${mod}`)).toBe(rootSrc);
      }
    }
  );

  it('scopes Key Concept Map reduced-motion CSS strictly to [data-key-concept-map="true"]', () => {
    const styleEl = document.getElementById('key-concept-map-module-a11y');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('[data-key-concept-map="true"]');
    expect(styleEl.textContent).not.toMatch(/\{\s*\*\s*,/);
  });

  it('wires KeyConceptMapView and CmapHandlers on-demand loading in all 3 hosts', () => {
    for (const hostFile of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const src = read(hostFile);
      expect(src).toContain("_alloUseOnDemandModule('KeyConceptMapView', 'KeyConceptMapModule', true)");
      expect(src).toContain("await _alloAwaitModules([['CmapHandlersModule', 'CmapHandlers']], 'this tool')");
    }
  });
});

describe('Wave 6 — Key Concept Map reliability, pedagogy & WCAG 2.2 AA', () => {
  const BranchItem = ({ branch }) => React.createElement(
    'div',
    { className: 'rounded-xl bg-white p-3' },
    React.createElement('p', { className: 'font-bold' }, typeof branch.title === 'string' ? branch.title : ''),
    React.createElement('ul', null, (branch.items || []).map((it, idx) => React.createElement('li', { key: idx }, typeof it === 'string' ? it : (it && it.text) || ''))),
  );

  const sampleData = {
    main: 'Water Cycle',
    branches: [
      { title: 'Evaporation', items: ['Sun heats surface water', 'Liquid turns to vapor'], connectsTo: [{ target: 1, label: 'feeds' }] },
      { title: 'Condensation', items: ['Vapor cools high in the sky'], connectsTo: [2] },
      { title: 'Precipitation', items: ['Droplets fall as rain or snow'] },
    ],
  };

  it('preserves studyMode, focusedBranch, and revealed state when parent re-renders with fresh equivalent branch arrays', () => {
    const KeyConceptMapView = window.AlloModules.KeyConceptMapView;
    const { host, rerender } = mountComp(KeyConceptMapView, {
      ...sampleData,
      BranchItem,
      t: () => undefined,
    });

    act(() => { host.querySelector('[data-kcm-focus-branch="1"]').click(); });
    act(() => { host.querySelector('[data-kcm-study-toggle]').click(); });
    act(() => { host.querySelector('[data-kcm-reveal-branch="0"]').click(); });

    expect(host.querySelector('[data-kcm-focus-branch="1"]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-kcm-study-toggle]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-kcm-masked-branch="0"]')).toBeNull();
    expect(host.querySelector('[data-kcm-masked-branch="1"]')).toBeTruthy();

    // Parent re-renders with a brand-new cloned array reference of identical content
    rerender({
      main: 'Water Cycle',
      branches: JSON.parse(JSON.stringify(sampleData.branches)),
      BranchItem,
      t: () => undefined,
    });
    expect(host.querySelector('[data-kcm-focus-branch="1"]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-kcm-study-toggle]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-kcm-masked-branch="0"]')).toBeNull();

    // Changing actual map content resets state cleanly
    rerender({
      main: 'Rock Cycle',
      branches: [{ title: 'Igneous', items: ['Cooled magma'] }, { title: 'Sedimentary', items: ['Pressed layers'] }],
      BranchItem,
      t: () => undefined,
    });
    expect(host.querySelector('[data-kcm-study-toggle]').getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('[data-kcm-focus-all]').getAttribute('aria-pressed')).toBe('true');
  });

  it('survives null and object-shaped branches without throwing React #31 or dangling colons', () => {
    const KeyConceptMapView = window.AlloModules.KeyConceptMapView;
    const { host } = mountComp(KeyConceptMapView, {
      main: { text: 'Ecosystems' },
      branches: [null, { title: { text: 'Producers' }, items: [{ text: 'Plants make food' }] }],
      BranchItem,
      t: () => undefined,
    });
    const spine = host.querySelector('.sr-only');
    expect(spine.textContent).toContain('Ecosystems');
    expect(spine.textContent).toContain('Producers');
    expect(spine.textContent).not.toContain('Branch 1: Branch 1');
    const card0 = host.querySelectorAll('[role="group"]')[2]; // after outer group & focus toolbar group
    expect(card0.getAttribute('aria-label')).toBe('Branch 1');
  });

  it('supports reverse-cue title recall, self-check mastery, cross-branch badges, linear outline drawer, keyboard stepping & 0 axe violations', async () => {
    const KeyConceptMapView = window.AlloModules.KeyConceptMapView;
    const { host } = mountComp(KeyConceptMapView, {
      ...sampleData,
      BranchItem,
      t: () => undefined,
    });

    // Cross-branch badges & accessible outline drawer present in default view
    expect(host.querySelector('[data-kcm-connections="0"]').textContent).toContain('feeds: Condensation');
    const outline = host.querySelector('[data-kcm-outline-drawer]');
    expect(outline).toBeTruthy();
    expect(outline.textContent).toContain('Cross-branch connections');

    // Keyboard stepping moves focus from branch 1 -> branch 2
    const branchCards = Array.from(host.querySelectorAll('[role="group"][tabindex="0"]'));
    expect(branchCards.length).toBe(3);
    act(() => { branchCards[0].focus(); });
    act(() => { branchCards[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(branchCards[1]);

    // Enable Self-Test and switch to Reverse-Cue ("titles") mode
    act(() => { host.querySelector('[data-kcm-study-toggle]').click(); });
    const recallSelect = host.querySelector('[data-kcm-recall-mode]');
    expect(recallSelect).toBeTruthy();
    act(() => { setSelectValue(recallSelect, 'titles'); });

    // In reverse-cue mode, masked branch shows clues and hides its title even from focus button aria-label
    expect(host.querySelector('[data-kcm-masked-branch="0"]').textContent).toContain('Sun heats surface water');
    expect(host.querySelector('[data-kcm-masked-branch="0"]').textContent).not.toContain('Evaporation');
    expect(host.querySelector('[data-kcm-focus-branch="0"]').getAttribute('aria-label')).toBe('Branch 1');

    // Reveal all and check all 3 "Got it" self-checks
    act(() => { host.querySelector('[data-kcm-reveal-all]').click(); });
    const checkboxes = Array.from(host.querySelectorAll('[data-kcm-confidence-toggle] input[type="checkbox"]'));
    expect(checkboxes.length).toBe(3);
    checkboxes.forEach((cb) => act(() => { cb.click(); }));
    expect(host.querySelector('[data-kcm-confidence-count]').textContent).toContain('All branches recalled!');

    // Live region exists after spine and carries announcement
    const liveStatus = host.querySelector('[role="status"][aria-live="polite"]');
    expect(liveStatus).toBeTruthy();
    expect(liveStatus.textContent).toContain('3/3');

    // 0 axe violations in active study mode
    const res = await axe.run(host);
    expect(res.violations).toEqual([]);
  });
});

describe('Wave 6 — Concept Map Handlers hardening & local fallback layout', () => {
  it('blocks QR AI when aiDisabled or aiPolicy === "off" and applies deterministic local layout on manual offline auto-layout', async () => {
    const H = window.AlloModules.CmapHandlers;
    window.__alloQrStudentMode = { active: true, aiPolicy: 'off' };
    const callGemini = vi.fn();
    let nodes = [
      { id: 'root', text: 'Cells', type: 'main', x: 10, y: 10 },
      { id: 'b-0', text: 'Nucleus', type: 'branch', x: 10, y: 10 },
      { id: 'i-0-0', text: 'Stores DNA', type: 'item', x: 10, y: 10 },
      { id: 'b-1', text: 'Mitochondria', type: 'branch', x: 10, y: 10 },
    ];
    const edges = [
      { id: 'e1', fromId: 'root', toId: 'b-0' },
      { id: 'e2', fromId: 'b-0', toId: 'i-0-0' },
      { id: 'e3', fromId: 'root', toId: 'b-1' },
    ];
    const addToast = vi.fn();
    const ok = await H.handleAutoLayout(undefined, undefined, {
      generatedContent: { id: 'm1', data: { structureType: 'Key Concept Map' } },
      conceptMapNodes: nodes,
      conceptMapEdges: edges,
      mapContainerRef: { current: { offsetWidth: 900, offsetHeight: 700 } },
      setConceptMapNodes: (next) => { nodes = typeof next === 'function' ? next(nodes) : next; },
      setIsProcessing: vi.fn(),
      setGenerationStep: vi.fn(),
      callGemini,
      safeJsonParse: JSON.parse,
      t: () => '',
      addToast,
      playSound: vi.fn(),
      warnLog: vi.fn(),
    });
    expect(ok).toBe(true);
    expect(callGemini).not.toHaveBeenCalled();
    expect(nodes.every((n) => n.x >= 50 && n.x <= 850 && n.y >= 50 && n.y <= 650)).toBe(true);
    // Branches should be horizontally separated rather than stacked at x=10
    expect(nodes.find((n) => n.id === 'b-0').x).not.toBe(nodes.find((n) => n.id === 'b-1').x);
  });

  it('initializes Key Concept Map with non-overlapping rows, preserves connectsTo dashed edges, handles null/object items & sets hasAutoLayoutRunRef', async () => {
    const H = window.AlloModules.CmapHandlers;
    let nodes = [];
    let edges = [];
    const hasAutoLayoutRunRef = { current: false };
    await H.handleInitializeMap({
      generatedContent: {
        data: {
          structureType: 'Key Concept Map',
          main: { text: 'Energy' },
          branches: [
            { title: 'Kinetic', items: [{ text: 'Motion' }, 'Speed', 'Mass'], connectsTo: [{ target: 1, label: 'converts to' }] },
            { title: 'Potential', items: ['Height', 'Gravity'] },
            null,
            { title: 'Thermal', items: ['Heat'] },
            { title: 'Chemical', items: ['Bonds'] },
          ],
        },
      },
      mapContainerRef: { current: { offsetWidth: 800, offsetHeight: 600 } },
      hasAutoLayoutRunRef,
      setConceptMapNodes: (v) => { nodes = v; },
      setConceptMapEdges: (v) => { edges = v; },
      setIsConceptMapReady: vi.fn(),
      parseFlowChartData: () => ({ nodes: [], edges: [] }),
      handleAutoLayout: vi.fn().mockResolvedValue(false),
      warnLog: vi.fn(),
      t: (k) => k,
    });
    expect(hasAutoLayoutRunRef.current).toBe(true);
    expect(nodes.find((n) => n.id === 'root').text).toBe('Energy');
    expect(nodes.find((n) => n.id === 'i-0-0').text).toBe('Motion');
    // Row 2 branch (b-4) must sit below the deepest item of Row 1 (i-0-2)
    const deepestRow1 = nodes.find((n) => n.id === 'i-0-2').y;
    const row2Branch = nodes.find((n) => n.id === 'b-4').y;
    expect(row2Branch).toBeGreaterThan(deepestRow1);
    // Cross-branch connectsTo edge preserved
    const crossEdge = edges.find((e) => e.fromId === 'b-0' && e.toId === 'b-1' && e.style === 'dashed');
    expect(crossEdge).toBeTruthy();
    expect(crossEdge.label).toBe('converts to');
  });

  it('blocks obfuscated HTML-entity and raw HTML javascript: links in factual correction', async () => {
    const H = window.AlloModules.CmapHandlers;
    const res1 = await H.prepareFactualCorrection({
      sourceText: 'The earth orbits the sun.',
      notes: ['Fix fact'],
      callGemini: async () => 'The Earth orbits the sun [cite](&#x6a;avascript:alert(1)).',
    });
    expect(res1).toEqual({ ok: false, reason: 'citations' });

    const res2 = await H.prepareFactualCorrection({
      sourceText: 'The earth orbits the sun.',
      notes: ['Fix fact'],
      callGemini: async () => 'The Earth <a href="javascript:alert(1)">orbits</a> the sun.',
    });
    expect(res2).toEqual({ ok: false, reason: 'citations' });
  });

  it('rejects invalid panelIdx or blank editInstruction in handleRefinePanel and warns when batch roster generates 0 items', async () => {
    const H = window.AlloModules.CmapHandlers;
    const callGeminiImageEdit = vi.fn();
    await H.handleRefinePanel(1.5, 'brighten', {
      generatedContent: { id: 'v1', data: { visualPlan: { panels: [{ imageUrl: 'data:image/png;base64,AAAA' }] } } },
      callGeminiImageEdit,
      setIsProcessing: vi.fn(),
      setGenerationStep: vi.fn(),
      setGeneratedContent: vi.fn(),
      setHistory: vi.fn(),
      addToast: vi.fn(),
      t: () => '',
      warnLog: vi.fn(),
    });
    await H.handleRefinePanel(0, '   ', {
      generatedContent: { id: 'v1', data: { visualPlan: { panels: [{ imageUrl: 'data:image/png;base64,AAAA' }] } } },
      callGeminiImageEdit,
      setIsProcessing: vi.fn(),
      setGenerationStep: vi.fn(),
      setGeneratedContent: vi.fn(),
      setHistory: vi.fn(),
      addToast: vi.fn(),
      t: () => '',
      warnLog: vi.fn(),
    });
    expect(callGeminiImageEdit).not.toHaveBeenCalled();

    const addToast = vi.fn();
    await H.handleBatchGenerateForRoster(['simplified'], {
      rosterKey: { groups: { g1: { name: 'Group 1', profile: {} } } },
      history: [],
      inputText: 'Photosynthesis converts light into energy.',
      gradeLevel: '5th',
      leveledTextLanguage: 'English',
      studentInterests: [],
      dokLevel: 'DOK 2',
      leveledTextCustomInstructions: '',
      selectedLanguages: ['English'],
      targetStandards: [],
      useEmojis: false,
      textFormat: 'paragraph',
      setGradeLevel: vi.fn(),
      setLeveledTextLanguage: vi.fn(),
      setStudentInterests: vi.fn(),
      setDokLevel: vi.fn(),
      setLeveledTextCustomInstructions: vi.fn(),
      setSelectedLanguages: vi.fn(),
      setTargetStandards: vi.fn(),
      setStandardInputValue: vi.fn(),
      setUseEmojis: vi.fn(),
      setTextFormat: vi.fn(),
      setIsProcessing: vi.fn(),
      setGenerationStep: vi.fn(),
      addToast,
      t: () => '',
      warnLog: vi.fn(),
      handleGenerate: vi.fn().mockResolvedValue(false),
    });
    expect(addToast).toHaveBeenCalledWith('No resources could be generated for the selected groups.', 'warning');
  });
});

describe('Wave 6 — Visual Panel & Label Challenge fixes, pedagogy & WCAG 2.2 AA', () => {
  const SAMPLE_PLAN = {
    layout: 'labeled-diagram',
    title: 'Plant Cell',
    panels: [
      {
        id: 'p1',
        role: '',
        imageUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        caption: 'Key parts of a **plant cell**.',
        alt: 'Cross-section diagram of a green plant cell showing organelles.',
        labels: [
          { text: 'Chloroplast', position: 'top-left', anchorX: 30, anchorY: 40 },
          { text: 'Nucleus', position: 'bottom-right', anchorX: 65, anchorY: 60 },
        ],
      },
    ],
  };

  it('prevents P0 Answer Key bypass when AI grading errors, and provides Word Bank + 3-tier hints + Compare Key + Retry Missed Only', async () => {
    const VisualPanelGrid = window.AlloModules.VisualPanelGrid;
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      // 1) Error case: AI throws -> Results modal opens with error, Show Answer Key MUST NOT be shown
      const failingGemini = vi.fn().mockRejectedValue(new Error('network down'));
      const { host: errHost } = mountComp(VisualPanelGrid, {
        visualPlan: SAMPLE_PLAN,
        isTeacherMode: false,
        initialAnnotations: { challengeActive: true, challengeType: 'fill-blank' },
        callGemini: failingGemini,
        t: (k) => k,
      });

      // UDL Word Bank & Hints selector rendered in Fill-in-Blank challenge
      expect(errHost.querySelector('[data-vp-word-bank]')).toBeTruthy();
      expect(errHost.querySelector('datalist')).toBeTruthy();
      const hintSel = errHost.querySelector('[data-vp-hint-tier]');
      expect(hintSel).toBeTruthy();
      act(() => { setSelectValue(hintSel, '1'); });
      expect(errHost.querySelector('[data-vp-label-hint="0-0"]').textContent).toContain('(11)');
      act(() => { setSelectValue(hintSel, '2'); });
      expect(errHost.querySelector('[data-vp-label-hint="0-0"]').textContent).toContain('Chloro');

      // Accessible summary drawer MUST be hidden during active unsubmitted challenge (no answer leak!)
      expect(errHost.querySelector('[data-vp-accessible-summary]')).toBeNull();

      const inputs = Array.from(errHost.querySelectorAll('.visual-label input'));
      expect(inputs.length).toBe(2);
      act(() => { setInputValue(inputs[0], 'Chloroplast'); });

      const submitBtn = Array.from(errHost.querySelectorAll('button')).find((b) => b.textContent.includes('Submit'));
      await act(async () => { submitBtn.click(); });

      const dialog = errHost.querySelector('[role="dialog"]');
      expect(dialog).toBeTruthy();
      expect(dialog.textContent).not.toContain('Show Answer Key');

      // 2) Offline local grading case with hyphenated userLabel id -> shows inline notes, Compare Key switch, Retry Missed Only
      const { host: okHost } = mountComp(VisualPanelGrid, {
        visualPlan: SAMPLE_PLAN,
        isTeacherMode: false,
        initialAnnotations: {
          challengeActive: true,
          challengeType: 'fill-blank',
          userLabels: { 0: [{ id: 'custom-cell-wall', text: 'Cell Wall', x: 20, y: 80, anchorX: 15, anchorY: 75 }] },
        },
        callGemini: null,
        t: () => '',
      });
      const okInputs = Array.from(okHost.querySelectorAll('.visual-label input'));
      expect(okInputs.length).toBe(3);
      act(() => {
        setInputValue(okInputs[0], 'Chloroplast'); // correct
        setInputValue(okInputs[1], 'Vacuole');     // incorrect
        setInputValue(okInputs[2], 'Cell Wall');   // correct (hyphenated userLabel id)
      });
      const okSubmit = Array.from(okHost.querySelectorAll('button')).find((b) => b.textContent.includes('Submit'));
      await act(async () => { okSubmit.click(); });

      const okDialog = okHost.querySelector('[role="dialog"]');
      expect(okDialog).toBeTruthy();
      expect(okDialog.textContent).toContain('Show Answer Key');

      // Close modal, verify inline notes & Compare Key switch
      const closeBtn = Array.from(okDialog.querySelectorAll('button')).find((b) => b.textContent.includes('✕'));
      act(() => { closeBtn.click(); });
      expect(okHost.querySelector('[data-vp-inline-note="0-0"]')).toBeTruthy();
      expect(okHost.querySelector('[data-vp-inline-note="user-0-custom-cell-wall"]')).toBeTruthy();

      const compareToggle = okHost.querySelector('[data-vp-compare-key-toggle]');
      expect(compareToggle).toBeTruthy();
      act(() => { compareToggle.click(); });
      expect(okHost.querySelector('[data-vp-student-compare="0-1"]').textContent).toContain('Vacuole');
      act(() => { compareToggle.click(); });

      // Retry Missed Only keeps correct answers ('Chloroplast', 'Cell Wall') and clears missed ('Vacuole')
      const tryAgainBtn = Array.from(okHost.querySelectorAll('button')).find((b) => b.textContent.includes('Try Again'));
      act(() => { tryAgainBtn.click(); });
      const retryInputs = Array.from(okHost.querySelectorAll('.visual-label input'));
      expect(retryInputs[0].value).toBe('Chloroplast');
      expect(retryInputs[1].value).toBe('');
      expect(retryInputs[2].value).toBe('Cell Wall');
    } finally {
      errSpy.mockRestore();
    }
  });

  it('enables Undo/Redo on the very first edit, supports Hide-Labels tap-to-peek, Escape caption cancel & accessible summary drawer', () => {
    const VisualPanelGrid = window.AlloModules.VisualPanelGrid;
    const { host } = mountComp(VisualPanelGrid, {
      visualPlan: SAMPLE_PLAN,
      isTeacherMode: true,
      t: (k) => k,
    });

    // Accessible summary drawer visible in study/teacher mode
    const summaryDrawer = host.querySelector('[data-vp-accessible-summary]');
    expect(summaryDrawer).toBeTruthy();
    expect(summaryDrawer.textContent).toContain('Chloroplast');

    // Undo starts disabled; adding 1 user label enables Undo immediately!
    const undoBtn = host.querySelector('button[aria-label="common.undo"]');
    const redoBtn = host.querySelector('button[aria-label="common.redo"]');
    expect(undoBtn.disabled).toBe(true);
    expect(redoBtn.disabled).toBe(true);

    const addBtn = host.querySelector('button[aria-label="common.add_label"]');
    act(() => { addBtn.click(); });
    const targetBtn = host.querySelector('.visual-panel-add-label-target');
    act(() => { targetBtn.click(); });

    expect(host.textContent).toContain('New Label');
    expect(undoBtn.disabled).toBe(false);

    // Undo removes the added label and enables Redo
    act(() => { undoBtn.click(); });
    expect(host.textContent).not.toContain('New Label');
    expect(redoBtn.disabled).toBe(false);

    // Redo restores the added label
    act(() => { redoBtn.click(); });
    expect(host.textContent).toContain('New Label');

    // Hide Labels in study mode turns labels into interactive tap-to-peek <details> pills
    const hideBtn = Array.from(host.querySelectorAll('button')).find((b) => b.textContent.includes('Labels'));
    act(() => { hideBtn.click(); });
    const peekPills = host.querySelectorAll('[data-vp-peek-label]');
    expect(peekPills.length).toBeGreaterThanOrEqual(2);

    // Escape cancels caption editing without saving changes
    const editCapBtn = host.querySelector('[data-visual-caption-edit="0"]');
    act(() => { editCapBtn.click(); });
    const capArea = host.querySelector('textarea');
    expect(capArea).toBeTruthy();
    act(() => {
      setInputValue(capArea, 'Unsaved draft caption');
      capArea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('textarea')).toBeNull();
    expect(host.textContent).not.toContain('Unsaved draft caption');
    expect(host.textContent).toContain('plant cell');
  });

  it('falls back cleanly when generateVisualPlan receives an empty panels array', async () => {
    const { generateVisualPlan } = window.AlloModules.VisualGeneration;
    const plan = await generateVisualPlan('Photosynthesis', '5th', 'English', '', '', null, {
      callGemini: async () => JSON.stringify({ layout: 'sequence', title: 'Photosynthesis', panels: [] }),
      warnLog: () => {},
    });
    expect(plan.layout).toBe('single');
    expect(Array.isArray(plan.panels)).toBe(true);
    expect(plan.panels.length).toBe(1);
  });
});
