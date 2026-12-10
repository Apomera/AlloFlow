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
    if ((name === 'createElement' || name === 'ce' || name === 'h') && arg0 && arg0.type === 'Literal' && arg0.value === 'button' && n.arguments.length >= 2) {
      reactBtnTotal++;
      const props = n.arguments[1];
      let typeCount = 0;
      if (props && props.type === 'ObjectExpression') {
        for (const p of props.properties) {
          const pk = p.key && (p.key.name || p.key.value);
          if (pk === 'type') typeCount++;
        }
      }
      if (typeCount === 0) reactBtnUntyped++;
      if (typeCount > 1) reactBtnDupType++;
    }
  });

  return { src, reactBtnTotal, reactBtnUntyped, reactBtnDupType };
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

describe('Other Resources Polish — Wave 90 (MemoryAid, NoteTakingTemplates, MiscComponents, AnnotationSuite)', () => {
  let root;
  let mountEl;
  let errorSpy;

  beforeAll(() => {
    React = require(path.resolve(modulesDir, 'react'));
    ReactDOMClient = require(path.resolve(modulesDir, 'react-dom/client'));
    act = React.act || require(path.resolve(modulesDir, 'react-dom/test-utils')).act;
    axe = require(path.resolve(modulesDir, 'axe-core'));
    acorn = require(path.resolve(modulesDir, 'acorn'));
    global.React = window.React = React;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    window.AlloLanguageContext = React.createContext({ t: (k) => k });
  });

  afterEach(async () => {
    if (root) {
      await act(async () => root.unmount());
      root = null;
    }
    if (mountEl) {
      mountEl.remove();
      mountEl = null;
    }
    window.__alloFocusTrapStack = [];
    window.__alloScrollLockState = { count: 0, prev: '', overflow: '' };
    document.body.style.overflow = '';
    if (errorSpy) {
      errorSpy.mockRestore();
      errorSpy = null;
    }
    localStorage.clear();
    sessionStorage.clear();
  });

  it('1. memory_aid_module.js: 4-way mirror, 77/77 typed buttons, scoped WCAG CSS, and 0 axe violations', async () => {
    assertFourWayParity('memory_aid_module.js');
    const audit = auditModuleAst('memory_aid_module.js');
    expect(audit.reactBtnTotal).toBe(77);
    expect(audit.reactBtnUntyped).toBe(0);
    expect(audit.reactBtnDupType).toBe(0);

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    loadAlloModule('image_asset_editor_module.js');
    loadAlloModule('memory_aid_module.js');
    const MemoryAidView = window.AlloModules.MemoryAidView;

    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(React.createElement(MemoryAidView, {
        generatedContent: {
          type: 'memory-aid',
          id: 'w90-memory-aid',
          data: {
            schemaVersion: 2,
            resourceId: 'w90-memory-aid',
            title: 'States of matter',
            instructions: 'Use each cue to recall the core facts.',
            authorshipMode: 'generated',
            reflectionLevel: 'quick',
            cards: [{
              id: 'card-1',
              target: 'Solid shape and volume',
              type: 'keyword-association',
              mode: 'generated',
              essentialFacts: ['Solids keep their shape.', 'Solids have a definite volume.'],
              factLocked: true,
              factVerified: true,
              aiExample: 'Solid statue: same shape, same space.',
              mapping: 'The statue holds its shape and occupies the same space.',
              studentDraft: '',
              visualStatus: 'on-demand',
            }],
          },
        },
        isTeacherMode: false,
        isProcessing: false,
        activeProfileId: 'w90-learner',
        handleNoteUpdate: vi.fn(),
        addToast: vi.fn(),
        callGemini: async () => '{}',
      }));
      await Promise.resolve();
    });

    const mainEl = mountEl.querySelector('main[data-memory-aid-studio="true"]');
    expect(mainEl).not.toBeNull();
    const styleEl = mainEl.querySelector('style');
    expect(styleEl).not.toBeNull();
    expect(styleEl.textContent).toContain('[data-memory-aid-studio="true"]');
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain(':focus-visible');
    expect(styleEl.textContent).toContain('forced-colors: active');
    expect(styleEl.textContent).toContain('prefers-reduced-motion: reduce');

    expect(errorSpy).not.toHaveBeenCalled();
    expect(await runAxe(mainEl)).toEqual([]);
  });

  it('2. note_taking_templates_module.js: 4-way mirror, 35/35 typed buttons, scoped WCAG CSS, IME/modifier Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('note_taking_templates_module.js');
    const audit = auditModuleAst('note_taking_templates_module.js');
    expect(audit.reactBtnTotal).toBe(39); // new typed buttons (bc583d1bb6..c81f628fba)
    expect(audit.reactBtnUntyped).toBe(0);
    expect(audit.reactBtnDupType).toBe(0);

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    document.getElementById('allo-notetaking-a11y-css')?.remove();
    loadAlloModule('note_taking_templates_module.js');
    const NotebookOverlay = window.AlloModules.NotebookOverlay;

    const closeSpy = vi.fn();
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(React.createElement(NotebookOverlay, {
        isOpen: true,
        onClose: closeSpy,
        history: [],
        onOpenEntry: vi.fn(),
        onDeleteEntry: vi.fn(),
        t: () => '',
      }));
      await Promise.resolve();
    });

    const dialog = mountEl.querySelector('[data-note-taking-dialog="true"][role="dialog"]');
    expect(dialog).not.toBeNull();
    const styleEl = document.getElementById('allo-notetaking-a11y-css');
    expect(styleEl).not.toBeNull();
    expect(styleEl.textContent).toContain('[data-note-taking-dialog="true"]');
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain(':focus-visible');
    expect(styleEl.textContent).toContain('forced-colors: active');
    expect(styleEl.textContent).toContain('prefers-reduced-motion: reduce');

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true }));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', altKey: true, bubbles: true }));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229, bubbles: true }));
    });
    expect(closeSpy).not.toHaveBeenCalled();

    expect(errorSpy).not.toHaveBeenCalled();
    expect(await runAxe(dialog)).toEqual([]);

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(closeSpy).toHaveBeenCalledTimes(1);
  });

  it('3. misc_components_module.js: 4-way mirror, 45/45 typed buttons, scoped WCAG CSS, IME/modifier Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('misc_components_module.js');
    const audit = auditModuleAst('misc_components_module.js');
    expect(audit.reactBtnTotal).toBe(46); // +1 typed button (674ad195a5)
    expect(audit.reactBtnUntyped).toBe(0);
    expect(audit.reactBtnDupType).toBe(0);

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    document.getElementById('allo-misc-components-a11y-css')?.remove();
    window.__miscComponentsModuleLoaded = false;
    loadAlloModule('misc_components_module.js');
    const WordSoundsReviewPanel = window.AlloModules.WordSoundsReviewPanel;
    expect(WordSoundsReviewPanel).toBeTruthy();

    const backSpy = vi.fn();
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(React.createElement(WordSoundsReviewPanel, {
        preloadedWords: [{ id: 'w1', word: 'cat', targetWord: 'cat', phonemes: ['k', 'æ', 't'], graphemes: ['c', 'a', 't'] }],
        onBackToSetup: backSpy,
        onStart: vi.fn(),
        onReorderWords: vi.fn(),
        t: () => '',
      }));
      await Promise.resolve();
    });

    const dialog = mountEl.querySelector('[data-ws-review-dialog="true"][role="dialog"]');
    expect(dialog).not.toBeNull();
    const styleEl = document.getElementById('allo-misc-components-a11y-css');
    expect(styleEl).not.toBeNull();
    expect(styleEl.textContent).toContain('[data-ws-review-dialog="true"]');
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain(':focus-visible');
    expect(styleEl.textContent).toContain('forced-colors: active');
    expect(styleEl.textContent).toContain('prefers-reduced-motion: reduce');

    await act(async () => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true }));
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', altKey: true, bubbles: true }));
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229, bubbles: true }));
    });
    expect(backSpy).not.toHaveBeenCalled();

    expect(errorSpy).not.toHaveBeenCalled();
    expect(await runAxe(dialog)).toEqual([]);

    await act(async () => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(backSpy).toHaveBeenCalledTimes(1);
  });

  it('4. annotation_suite_module.js: 4-way mirror, 35/35 typed buttons, scoped WCAG CSS, IME/modifier Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('annotation_suite_module.js');
    const audit = auditModuleAst('annotation_suite_module.js');
    expect(audit.reactBtnTotal).toBe(35);
    expect(audit.reactBtnUntyped).toBe(0);
    expect(audit.reactBtnDupType).toBe(0);

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    document.getElementById('alloflow-anno-suite-styles')?.remove();
    delete window.AlloModules?.AnnotationSuiteModule;
    loadAlloModule('annotation_suite_module.js');
    const Sidebar = window.AlloModules.AnnotationSuite.Sidebar;

    const closeSpy = vi.fn();
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(React.createElement(Sidebar, {
        annotations: [
          { id: 'a1', kind: 'note', text: 'Check main idea', author: 'teacher', color: 'yellow', x: 10, y: 10, createdAt: Date.now() },
        ],
        isTeacher: true,
        onClose: closeSpy,
        onSelect: vi.fn(),
        onDelete: vi.fn(),
        t: (k) => k,
      }));
      await Promise.resolve();
    });

    const region = mountEl.querySelector('[data-annotation-suite="true"][role="region"]');
    expect(region).not.toBeNull();
    const styleEl = document.getElementById('alloflow-anno-suite-styles');
    expect(styleEl).not.toBeNull();
    expect(styleEl.textContent).toContain('[data-annotation-suite]');
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain(':focus-visible');
    expect(styleEl.textContent).toContain('forced-colors: active');
    expect(styleEl.textContent).toContain('prefers-reduced-motion: reduce');

    await act(async () => {
      region.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true }));
      region.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', altKey: true, bubbles: true }));
      region.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229, bubbles: true }));
    });
    expect(closeSpy).not.toHaveBeenCalled();

    expect(errorSpy).not.toHaveBeenCalled();
    expect(await runAxe(region)).toEqual([]);

    await act(async () => {
      region.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(closeSpy).toHaveBeenCalledTimes(1);
  });
});
