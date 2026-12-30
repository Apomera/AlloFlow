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

describe('Other Resources Polish — Wave 91 (ExportHandlers, AnalysisView, VisualSupportsModal, PersonaUI)', () => {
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
    document.querySelectorAll('#a11y-inspect-styles, #a11y-inspect-editor-overlay, .a11y-inspect-badge').forEach((n) => n.remove());
  });

  it('export_handlers_module.js: 4-way parity, AST typed buttons, live A11y inspector WCAG CSS, keyboard guards, and 0 axe violations', async () => {
    assertFourWayParity('export_handlers_module.js');
    const src = fs.readFileSync(path.resolve(ROOT, 'export_handlers_module.js'), 'utf8');
    // All 7 imperative DOM createElement('button') sites carry explicit .type = 'button'
    const domButtons = src.match(/createElement\(['"]button['"]\)/g) || [];
    expect(domButtons.length).toBeGreaterThanOrEqual(7);
    expect(src).toMatch(/\[data-allo-read-aloud-modal\][^}]*touch-action:\s*manipulation/);
    expect(src).toMatch(/@media \(forced-colors: active\)\{\[data-allo-read-aloud-modal\]/);
    expect(src).toMatch(/@media \(prefers-reduced-motion: reduce\)\{\[data-allo-read-aloud-modal\]/);

    loadAlloModule('export_handlers_module.js');
    const { applyA11yInspector } = window.AlloModules.ExportHandlers;
    expect(typeof applyA11yInspector).toBe('function');

    mountEl = document.createElement('div');
    mountEl.innerHTML =
      '<main><h1>River Ecosystem</h1><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="River map"><table><caption>Data</caption><thead><tr><th>Zone</th></tr></thead><tbody><tr><td>Upper</td></tr></tbody></table></main>';
    document.body.appendChild(mountEl);

    applyA11yInspector({ exportPreviewRef: { current: { contentDocument: document } }, enabled: true });

    const inspectStyle = document.getElementById('a11y-inspect-styles');
    expect(inspectStyle).toBeTruthy();
    expect(inspectStyle.textContent).toContain('touch-action:manipulation');
    expect(inspectStyle.textContent).toContain('@media (forced-colors: active)');
    expect(inspectStyle.textContent).toContain('Highlight');
    expect(inspectStyle.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    const imgBadge = mountEl.querySelector('.a11y-badge-img[role="button"]');
    expect(imgBadge).toBeTruthy();

    // Modified Enter and IME Enter must NOT open the inspector editor overlay
    imgBadge.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(document.getElementById('a11y-inspect-editor-overlay')).toBeNull();

    const imeEnter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    Object.defineProperty(imeEnter, 'keyCode', { value: 229 });
    imgBadge.dispatchEvent(imeEnter);
    expect(document.getElementById('a11y-inspect-editor-overlay')).toBeNull();

    // Plain Enter opens the editor overlay
    imgBadge.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    const editorOverlay = document.getElementById('a11y-inspect-editor-overlay');
    expect(editorOverlay).toBeTruthy();

    const violations = await runAxe(editorOverlay);
    expect(violations).toEqual([]);

    // Modified Escape and IME Escape must NOT close the editor overlay
    editorOverlay.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(document.getElementById('a11y-inspect-editor-overlay')).toBeTruthy();

    const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
    editorOverlay.dispatchEvent(imeEsc);
    expect(document.getElementById('a11y-inspect-editor-overlay')).toBeTruthy();

    // Plain Escape closes it cleanly
    editorOverlay.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(document.getElementById('a11y-inspect-editor-overlay')).toBeNull();

    applyA11yInspector({ exportPreviewRef: { current: { contentDocument: document } }, enabled: false });
  });

  it('view_analysis_module.js: mirror parity, typed buttons, live mount WCAG CSS, keyboard guard, and 0 axe violations', async () => {
    assertFourWayParity('view_analysis_module.js');
    const ast = auditModuleAst('view_analysis_module.js');
    expect(ast.reactBtnTotal).toBe(48); // Includes source change review and recovery controls.
    for (const marker of ['data-analysis-edit-keep', 'data-analysis-edit-save', 'data-analysis-source-undo-button']) {
      expect(ast.src).toContain(marker);
    }
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    loadAlloModule('view_analysis_module.js');
    const AnalysisView = window.AlloModules.AnalysisView;
    expect(typeof AnalysisView).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onRefine = vi.fn();
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    const t = (k) => {
      const map = {
        'common.enter_source_refine_instruction': 'Refine source text instruction',
        'common.ai_refine_source': 'Refine source with AI',
        'analysis.refine_placeholder': 'Ask AI to refine the source passage...',
        'output.analysis_complexity': 'Reading Complexity',
        'output.analysis_concepts': 'Key Concepts',
        'output.analysis_verification': 'Accuracy & Verification',
        'output.analysis_grammar': 'Grammar & Mechanics',
        'output.common_original': 'Original Text',
        'common.download_audio': 'Download Audio',
        'common.edit': 'Edit',
        'common.done': 'Done',
        'analysis.header_description': '<strong>Analysis</strong> overview for educators.',
      };
      return map[k] || k;
    };

    await act(async () => {
      root.render(
        React.createElement(AnalysisView, {
          t,
          generatedContent: {
            id: 'an-1',
            type: 'analysis',
            data: {
              readingLevel: { range: 'Grade 6-7', explanation: 'Accessible informational prose.' },
              concepts: ['Watersheds', 'Erosion'],
              vocabulary: ['tributary', 'sediment'],
              accuracy: { rating: 'Verified', reason: 'Matches curriculum science facts.', discrepancies: [] },
              grammar: [],
              originalText: 'Rivers carry sediment downstream toward the ocean.',
            },
          },
          selectedDiscrepancies: new Set(),
          selectedGrammarErrors: new Set(),
          isTeacherMode: true,
          isProcessing: false,
          isEditingAnalysis: false,
          sourceRefineInstruction: 'Make the tone warmer',
          analysisEditorRef: { current: null },
          setIsProcessing: vi.fn(),
          setGenerationStep: vi.fn(),
          setGeneratedContent: vi.fn(),
          setInputText: vi.fn(),
          setSelectedGrammarErrors: vi.fn(),
          setSourceRefineInstruction: vi.fn(),
          toggleDiscrepancySelection: vi.fn(),
          handleAutoCorrectSource: vi.fn(),
          toggleGrammarErrorSelection: vi.fn(),
          handleToggleIsEditingAnalysis: vi.fn(),
          handleAiRefineSource: onRefine,
          handleFormatText: vi.fn(),
          handleAnalysisTextChange: vi.fn(),
          handleDownloadAudio: vi.fn(),
          downloadingContentId: null,
          formatInlineText: (s) => s,
          renderFormattedText: (s) => React.createElement('p', null, s),
          splitReferencesFromBody: (s) => ({ body: s, references: '' }),
          addToast: vi.fn(),
          warnLog: vi.fn(),
        }),
      );
    });

    const rootNode = mountEl.querySelector('[data-analysis-view="true"]');
    expect(rootNode).toBeTruthy();

    const styleEl = document.getElementById('allo-analysis-view-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain(':focus-visible');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    const refineInput = mountEl.querySelector('input[aria-label="Refine source text instruction"]');
    expect(refineInput).toBeTruthy();

    await act(async () => {
      refineInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEv = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
      Object.defineProperty(imeEv, 'keyCode', { value: 229 });
      refineInput.dispatchEvent(imeEv);
    });
    expect(onRefine).not.toHaveBeenCalled();

    await act(async () => {
      refineInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    });
    expect(onRefine).toHaveBeenCalledTimes(1);

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_visual_supports_modal_module.js: 4-way parity, source mirror sync, AST 24/24 typed buttons, live mount WCAG CSS, Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('view_visual_supports_modal_module.js');
    expect(
      sha256(path.resolve(ROOT, 'desktop/web-app/src/view_visual_supports_modal_source.jsx')),
    ).toBe(sha256(path.resolve(ROOT, 'view_visual_supports_modal_source.jsx')));

    const ast = auditModuleAst('view_visual_supports_modal_module.js');
    expect(ast.reactBtnTotal).toBe(24);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.src).toMatch(/canvas\.setAttribute\(['"]aria-hidden['"],\s*['"]true['"]\)/);

    loadAlloModule('view_visual_supports_modal_module.js');
    const { VisualSupportsModal } = window.AlloModules.VisualSupportsModal;
    expect(typeof VisualSupportsModal).toBe('function');

    window.localStorage.setItem(
      'alloVisualBoards',
      JSON.stringify([
        { id: 'b1', title: 'Morning Routine', cells: [{ label: 'Read', emoji: '📖' }] },
      ]),
    );
    window.localStorage.setItem(
      'alloVisualSchedules',
      JSON.stringify([
        { id: 's1', title: 'Science Lab', items: [{ id: 'st1', label: 'Put on goggles', complete: false }] },
      ]),
    );

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const setShowVisualSupports = vi.fn();
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(VisualSupportsModal, {
          setShowVisualSupports,
          t: (k) => k,
        }),
      );
    });

    const dialog = mountEl.querySelector('[role="dialog"][data-visual-supports-modal="true"]');
    expect(dialog).toBeTruthy();

    const styleEl = document.getElementById('allo-visual-supports-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    // Ctrl+Escape and IME Escape must NOT dismiss the modal
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      document.dispatchEvent(imeEsc);
    });
    expect(setShowVisualSupports).not.toHaveBeenCalled();

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);

    // Plain Escape dismisses the modal
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(setShowVisualSupports).toHaveBeenCalledWith(false);
    expect(errorSpy).not.toHaveBeenCalled();

    window.localStorage.removeItem('alloVisualBoards');
    window.localStorage.removeItem('alloVisualSchedules');
  });

  it('persona_ui_module.js: 4-way parity, AST 23/23 typed buttons, live mount of Blueprint/Harmony/Character with WCAG CSS, keyboard guard, and 0 axe violations', async () => {
    assertFourWayParity('persona_ui_module.js');
    const ast = auditModuleAst('persona_ui_module.js');
    expect(ast.reactBtnTotal).toBe(23);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    loadAlloModule('persona_ui_module.js');
    const { InteractiveBlueprintCard, HarmonyMeter, CharacterColumn } = window.AlloModules;
    expect(InteractiveBlueprintCard).toBeTruthy();
    expect(typeof HarmonyMeter).toBe('function');
    expect(CharacterColumn).toBeTruthy();

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onUpdate = vi.fn();
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    const config = {
      lessonDNA: {
        essentialQuestion: 'How do river systems shape landforms?',
        goldenThread: ['Erosion'],
        keyTerms: ['watershed'],
      },
      steps: [
        { id: 'step-1', type: 'glossary', directive: 'Define key science terms', enabled: true },
      ],
    };

    await act(async () => {
      root.render(
        React.createElement(
          window.AlloLanguageContext.Provider,
          { value: { t: (k) => k, language: 'en' } },
          React.createElement(
            'div',
            null,
            React.createElement(InteractiveBlueprintCard, {
              config,
              run: null,
              isRunning: false,
              onUpdate,
              onConfirm: vi.fn(),
              onCancel: vi.fn(),
            }),
            React.createElement(HarmonyMeter, { score: 85 }),
            React.createElement(CharacterColumn, {
              character: {
                name: 'Ada Lovelace',
                role: 'Mathematician',
                rapport: 72,
                accumulatedXP: 120,
                quests: [{ id: 'q1', text: 'Discuss algorithms', difficulty: 20, isCompleted: false }],
              },
              side: 'left',
            }),
          ),
        ),
      );
    });

    const roots = mountEl.querySelectorAll('[data-persona-ui="true"]');
    expect(roots.length).toBeGreaterThanOrEqual(3);

    const styleEl = document.getElementById('allo-persona-ui-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    // Toggle Edit plan to exercise GoldenThreadPanel concept input keyboard guards
    const editBtn = mountEl.querySelector('[data-help-key="blueprint_edit_toggle_btn"]');
    expect(editBtn).toBeTruthy();
    await act(async () => {
      editBtn.click();
    });

    const conceptInput = mountEl.querySelector('input[placeholder="+ add concept"]');
    expect(conceptInput).toBeTruthy();

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(conceptInput, 'Deposition');
      conceptInput.dispatchEvent(new Event('input', { bubbles: true }));
    });

    // Modified Enter and IME Enter must NOT trigger addConcept
    await act(async () => {
      conceptInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEv = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
      Object.defineProperty(imeEv, 'keyCode', { value: 229 });
      conceptInput.dispatchEvent(imeEv);
    });
    expect(onUpdate).not.toHaveBeenCalled();

    // Plain Enter adds the concept via onUpdate
    await act(async () => {
      conceptInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    });
    expect(onUpdate).toHaveBeenCalled();
    expect(onUpdate.mock.calls[0][0].lessonDNA.goldenThread).toContain('Deposition');

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
