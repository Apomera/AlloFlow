import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadAlloModule } from './setup.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const modulesDir = path.resolve(ROOT, 'desktop/web-app/node_modules');
const MIRRORS = presentCopies(['', 'desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
const { glossaryMediaProps } = require('./helpers/glossary_media_fixture.cjs');

let React;
let ReactDOMClient;
let act;
let axe;
let acorn;

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function assertFourWayParity(relPath) {
  const expected = sha256(path.resolve(ROOT, relPath));
  for (const prefix of MIRRORS) {
    const full = path.resolve(ROOT, prefix, relPath);
    expect(fs.existsSync(full), `missing mirror ${full}`).toBe(true);
    expect(sha256(full), `hash mismatch for ${full}`).toBe(expected);
  }
}

function walkAst(node, fn) {
  if (!node || typeof node !== 'object') return;
  fn(node);
  for (const k of Object.keys(node)) {
    const v = node[k];
    if (Array.isArray(v)) v.forEach((c) => walkAst(c, fn));
    else if (v && typeof v.type === 'string') walkAst(v, fn);
  }
}

function auditModuleAst(relPath) {
  const src = fs.readFileSync(path.resolve(ROOT, relPath), 'utf8');
  const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true });
  let reactBtnTotal = 0;
  let reactBtnUntyped = 0;
  let reactBtnDupType = 0;
  let rangeSliders = 0;
  let slidersWithVt = 0;

  walkAst(ast, (n) => {
    if (n.type !== 'CallExpression') return;
    const callee = n.callee;
    const name =
      callee.type === 'Identifier'
        ? callee.name
        : callee.type === 'MemberExpression' && callee.property && callee.property.name
          ? callee.property.name
          : '';
    const arg0 = n.arguments && n.arguments[0];
    if ((name === 'createElement' || name === 'ce' || name === 'h') && arg0 && arg0.type === 'Literal' && n.arguments.length >= 2) {
      const props = n.arguments[1];
      if (arg0.value === 'button') {
        reactBtnTotal++;
        let typeCount = 0;
        if (props && props.type === 'ObjectExpression') {
          for (const p of props.properties) {
            const pk = p.key && (p.key.name || p.key.value);
            if (pk === 'type') typeCount++;
          }
        }
        if (typeCount === 0) reactBtnUntyped++;
        if (typeCount > 1) reactBtnDupType++;
      } else if (arg0.value === 'input' && props && props.type === 'ObjectExpression') {
        const isRange = props.properties.some(
          (p) => p.type === 'Property' && (p.key.name || p.key.value) === 'type' && p.value && p.value.value === 'range',
        );
        if (isRange) {
          rangeSliders++;
          if (props.properties.some((p) => p.type === 'Property' && (p.key.name || p.key.value) === 'aria-valuetext')) {
            slidersWithVt++;
          }
        }
      }
    }
  });

  return { src, reactBtnTotal, reactBtnUntyped, reactBtnDupType, rangeSliders, slidersWithVt };
}

async function runAxe(container) {
  const res = await axe.run(container, {
    rules: {
      'color-contrast': { enabled: false },
      region: { enabled: false },
    },
  });
  return res.violations;
}

describe('Other Resources Polish — Wave 94 (GlossaryView, MiscPanels, MiscModals, ShareSessionSurfaces)', () => {
  let root;
  let mountEl;
  let errorSpy;

  beforeAll(() => {
    React = require(path.join(modulesDir, 'react'));
    ReactDOMClient = require(path.join(modulesDir, 'react-dom/client'));
    act = React.act;
    axe = require(path.join(modulesDir, 'axe-core'));
    acorn = require('acorn');
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    window.React = React;
    window.AlloIcons = new Proxy({}, {
      get: (_, iconName) => (props) =>
        React.createElement('svg', {
          'aria-hidden': 'true',
          'data-icon': String(iconName),
          width: props?.size || 14,
          height: props?.size || 14,
        }),
    });
    window.AlloLanguageContext = React.createContext({
      t: (key) => key,
      language: 'en',
      currentUiLanguage: 'English',
    });
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root.unmount();
      });
      root = null;
    }
    if (mountEl && mountEl.parentNode) {
      mountEl.parentNode.removeChild(mountEl);
      mountEl = null;
    }
    if (errorSpy) {
      errorSpy.mockRestore();
      errorSpy = null;
    }
    delete window.__alloStudentAiDisabled;
    window.__alloFocusTrapStack = [];
    window.__alloScrollLockState = { count: 0, prev: '' };
  });

  it('view_glossary_module.js: 4-way parity, AST 150/150 typed buttons, 1/1 slider aria-valuetext, 3/3 hidden canvases, live mount WCAG CSS, and 0 axe violations', async () => {
    assertFourWayParity('view_glossary_module.js');
    const ast = auditModuleAst('view_glossary_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(180); // the four vocabulary-type filter buttons became one menu (2026-12-10); // batch-image/flashcard/filter features, all typed (dd19abc8d8..674ad195a5)
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.rangeSliders).toBe(1);
    expect(ast.slidersWithVt).toBe(1);
    expect((ast.src.match(/canvas\.setAttribute\(['"]aria-hidden['"],\s*['"]true['"]\)/g) || []).length).toBe(3);

    document.getElementById('allo-glossary-hover-styles')?.remove();
    delete window.AlloModules?.GlossaryView;
    loadAlloModule('view_glossary_module.js');
    const GlossaryView = window.AlloModules.GlossaryView;
    expect(typeof GlossaryView).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    const props = glossaryMediaProps({
      ErrorBoundary: ({ children }) => React.createElement(React.Fragment, null, children),
      setGlossarySort: vi.fn(),
      glossarySort: 'lesson',
      glossaryImageSize: 128,
      setGlossaryImageSize: vi.fn(),
    });

    await act(async () => {
      root.render(React.createElement(GlossaryView, props));
    });

    const viewRoot = mountEl.querySelector('[data-glossary-view="true"]');
    expect(viewRoot).toBeTruthy();

    const styleEl = document.getElementById('allo-glossary-hover-styles');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    // Open Tools -> Teacher tools to verify the image-size range slider aria-valuetext live
    const toolsBtn = mountEl.querySelector('[data-glossary-tools-toggle]');
    if (toolsBtn) {
      await act(async () => { toolsBtn.click(); });
    }
    const teacherBtn = Array.from(mountEl.querySelectorAll('button')).find(
      (b) => b.getAttribute('aria-controls') === 'glossary-teacher-tools',
    );
    if (teacherBtn) {
      await act(async () => { teacherBtn.click(); });
    }
    // Opening the panels schedules async state updates (the result-count announcement waits 300 ms); let them settle inside act.
    await act(async () => { await new Promise((r) => setTimeout(r, 400)); });
    const slider = mountEl.querySelector('input[type="range"]');
    expect(slider).toBeTruthy();
    expect(slider.getAttribute('aria-valuetext')).toContain('128');

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_misc_panels_module.js: 4-way parity, AST 121/121 typed buttons & 3/3 sliders, live SourceGenPanel WCAG CSS, Enter guard, and 0 axe violations', async () => {
    assertFourWayParity('view_misc_panels_module.js');
    const ast = auditModuleAst('view_misc_panels_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(121);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.rangeSliders).toBe(3);
    expect(ast.slidersWithVt).toBe(3);

    loadAlloModule('view_misc_panels_module.js');
    const { SourceGenPanel } = window.AlloModules;
    expect(typeof SourceGenPanel).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onGenerate = vi.fn();
    const Icon = () => React.createElement('svg', { 'aria-hidden': 'true', width: 14, height: 14 });
    const noop = () => {};
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(SourceGenPanel, {
          showSourceGen: true,
          sourceTopic: 'Water Cycle',
          setSourceTopic: noop,
          sourceLength: 'medium',
          setSourceLength: noop,
          sourceTone: 'informative',
          setSourceTone: noop,
          sourceVocabulary: '',
          setSourceVocabulary: noop,
          sourceGenType: 'article',
          setSourceGenType: noop,
          sourceGradeOverride: '',
          setSourceGradeOverride: noop,
          gradeLevel: 'Grade 5',
          inputText: '',
          setInputText: noop,
          isGeneratingSource: false,
          handleGenerateSource: onGenerate,
          aiStandardQuery: '',
          setAiStandardQuery: noop,
          aiStandardRegion: '',
          setAiStandardRegion: noop,
          standardInputValue: '',
          setStandardInputValue: noop,
          targetStandards: [],
          suggestedStandards: [],
          isFindingStandards: false,
          handleFindStandards: noop,
          handleAddStandard: noop,
          handleRemoveStandard: noop,
          showStandardsInput: false,
          setShowStandardsInput: noop,
          studentInterests: '',
          setStudentInterests: noop,
          addToast: noop,
          t: (k) => ({
            'common.topic_subject_aria': 'Topic or subject',
            'source_gen.generate_btn': 'Generate Source',
          }[k] || k),
          Sparkles: Icon, X: Icon, Plus: Icon, Search: Icon, BookOpen: Icon,
          RefreshCw: Icon, Check: Icon, ChevronDown: Icon, ChevronUp: Icon,
          Globe: Icon, FileText: Icon, Wand2: Icon, ShieldCheck: Icon,
          Target: Icon, Layers: Icon, List: Icon, HelpCircle: Icon,
        }),
      );
    });

    const panel = mountEl.querySelector('[data-source-writer][data-misc-panel="true"]');
    expect(panel).toBeTruthy();

    const styleEl = document.getElementById('allo-misc-panels-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    const topicInput = panel.querySelector('input[aria-label="Topic or subject"]');
    expect(topicInput).toBeTruthy();

    await act(async () => {
      topicInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEv = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
      Object.defineProperty(imeEv, 'keyCode', { value: 229 });
      topicInput.dispatchEvent(imeEv);
    });
    expect(onGenerate).not.toHaveBeenCalled();

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_misc_modals_module.js: 4-way parity, AST 84 React + 2 DOM (86/86) typed buttons, live AIBackendModal WCAG CSS, Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('view_misc_modals_module.js');
    const ast = auditModuleAst('view_misc_modals_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(84);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    const modalsCode = fs.readFileSync(path.join(ROOT, 'view_misc_modals_module.js'), 'utf8');
    const domButtons = modalsCode.match(/document\.createElement\(["']button["']\)/g) || [];
    expect(domButtons.length).toBe(2);
    expect((modalsCode.match(/\.type\s*=\s*["']button["']/g) || []).length).toBeGreaterThanOrEqual(2);

    loadAlloModule('view_misc_modals_module.js');
    const { AIBackendModal } = window.AlloModules;
    expect(typeof AIBackendModal).toBe('function');

    window.__alloStudentAiDisabled = true;
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const setShowAIBackendModal = vi.fn();
    const Icon = () => React.createElement('svg', { 'aria-hidden': 'true', width: 14, height: 14 });
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(AIBackendModal, {
          showAIBackendModal: true,
          setShowAIBackendModal,
          isTeacherMode: false,
          t: (k) => k,
          X: Icon,
          Unplug: Icon,
        }),
      );
      await Promise.resolve();
    });

    const dialog = mountEl.querySelector('[role="dialog"][data-misc-modal="true"]');
    expect(dialog).toBeTruthy();

    const styleEl = document.getElementById('allo-misc-modals-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    await act(async () => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      dialog.dispatchEvent(imeEsc);
    });
    expect(setShowAIBackendModal).not.toHaveBeenCalled();

    const violations = await runAxe(dialog);
    expect(violations).toEqual([]);

    await act(async () => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(setShowAIBackendModal).toHaveBeenCalledWith(false);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_share_session_surfaces_module.js: 4-way parity, AST 46/46 typed buttons, live HomeworkQrDialogView WCAG CSS, Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('view_share_session_surfaces_module.js');
    const ast = auditModuleAst('view_share_session_surfaces_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(46);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    loadAlloModule('view_share_session_surfaces_module.js');
    const { HomeworkQrDialogView } = window.AlloModules;
    expect(typeof HomeworkQrDialogView).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const setQrShareModal = vi.fn();
    const Icon = () => React.createElement('svg', { 'aria-hidden': 'true', width: 14, height: 14 });
    const noop = () => {};
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(HomeworkQrDialogView, {
          BookOpen: Icon, ClipboardList: Icon, Copy: Icon, ExternalLink: Icon,
          Printer: Icon, Share2: Icon, Trash2: Icon, X: Icon,
          SharedAssignmentActivityPanel: () => null,
          addToast: noop,
          copyToClipboard: noop,
          createSelfContainedHomeworkLink: noop,
          homeworkQrDialogRef: React.createRef(),
          hostPackOnMailbox: noop,
          mbBusy: false,
          mbConfig: null,
          printQrSheet: noop,
          qrShareError: false,
          qrShareModal: {
            type: 'assignment',
            title: 'Watershed Homework',
            resourceCount: 1,
            resourceTitles: ['Reading Passage'],
            aiPolicy: 'off',
            url: 'https://example.edu/hw',
            expiresAt: Date.now() + 86400000,
            noQr: false,
          },
          qrShareSvg: '<svg viewBox="0 0 10 10"><rect width="10" height="10"/></svg>',
          revokeHomeworkAssignment: noop,
          setQrShareModal,
          t: () => '',
          testHomeworkAsStudent: noop,
        }),
      );
      await Promise.resolve();
    });

    const surface = mountEl.querySelector('[data-share-session-surface="true"]');
    expect(surface).toBeTruthy();

    const styleEl = document.getElementById('allo-share-session-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      document.dispatchEvent(imeEsc);
    });
    expect(setQrShareModal).not.toHaveBeenCalled();

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(setQrShareModal).toHaveBeenCalledWith(null);
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
