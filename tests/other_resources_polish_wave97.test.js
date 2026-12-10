import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const ReactDOMClient = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;
const acorn = require('acorn');
const axe = require('axe-core');

const ROOT = process.cwd();
const MIRRORS = presentCopies([
  '',
  path.join('desktop', 'web-app', 'public'),
  path.join('desktop', 'web-app', 'build'),
  path.join('desktop', 'app-build'),
]);

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function assertFourWayParity(filename) {
  const hashes = MIRRORS.map((dir) => sha256(path.join(ROOT, dir, filename)));
  expect(new Set(hashes).size).toBe(1);
}

function countTypeProps(arg) {
  if (!arg) return 0;
  if (arg.type === 'ObjectExpression') {
    return arg.properties.filter(
      (p) => p.type === 'Property' && ((p.key.name || p.key.value) === 'type'),
    ).length;
  }
  if (arg.type === 'CallExpression' && arg.callee && arg.callee.name === '_extends') {
    return arg.arguments.reduce((acc, a) => acc + countTypeProps(a), 0);
  }
  return 0;
}

function auditModuleAst(filename) {
  const code = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  const ast = acorn.parse(code, { ecmaVersion: 2022 });
  let reactBtnTotal = 0;
  let reactBtnUntyped = 0;
  let reactBtnDupType = 0;
  let domBtnTotal = 0;
  let rangeSliders = 0;
  let slidersWithVt = 0;
  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (
      node.type === 'CallExpression' &&
      node.callee &&
      node.callee.type === 'MemberExpression' &&
      node.callee.property &&
      node.callee.property.name === 'createElement' &&
      node.arguments[0] &&
      node.arguments[0].type === 'Literal'
    ) {
      const obj = node.callee.object && node.callee.object.name;
      const tag = node.arguments[0].value;
      const props = node.arguments[1];
      if (tag === 'button') {
        if (obj === 'React') {
          reactBtnTotal += 1;
          const tc = countTypeProps(props);
          if (tc === 0) reactBtnUntyped += 1;
          if (tc > 1) reactBtnDupType += 1;
        } else {
          domBtnTotal += 1;
        }
      } else if (tag === 'input' && props && props.type === 'ObjectExpression') {
        const isRange = props.properties.some(
          (p) => p.type === 'Property' && ((p.key.name || p.key.value) === 'type') && p.value && p.value.value === 'range',
        );
        if (isRange) {
          rangeSliders += 1;
          if (props.properties.some((p) => p.type === 'Property' && ((p.key.name || p.key.value) === 'aria-valuetext'))) {
            slidersWithVt += 1;
          }
        }
      }
    }
    for (const key of Object.keys(node)) {
      const val = node[key];
      if (Array.isArray(val)) val.forEach(walk);
      else if (val && typeof val.type === 'string') walk(val);
    }
  }
  walk(ast);
  return { code, reactBtnTotal, reactBtnUntyped, reactBtnDupType, domBtnTotal, rangeSliders, slidersWithVt };
}

function loadAlloModule(filename) {
  global.React = window.React = React;
  window.AlloIcons = window.AlloIcons || {};
  window.AlloModules = window.AlloModules || {};
  const code = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  // eslint-disable-next-line no-new-func
  new Function('window', 'document', 'React', code)(window, document, React);
}

async function runAxe(node) {
  const result = await axe.run(node, {
    iframes: false,
    rules: {
      'color-contrast': { enabled: false },
      region: { enabled: false },
    },
  });
  return result.violations;
}

let mountEl = null;
let root = null;
let errorSpy = null;

afterEach(async () => {
  if (root) {
    await act(async () => {
      root.unmount();
    });
    root = null;
  }
  if (mountEl) {
    mountEl.remove();
    mountEl = null;
  }
  if (errorSpy) {
    errorSpy.mockRestore();
    errorSpy = null;
  }
  for (const id of [
    'allo-quiz-view-a11y-css',
    'allo-chunk-mood-css',
    'allo-live-session-dock-a11y-css',
  ]) {
    document.getElementById(id)?.remove();
  }
});

describe('Other Resources Polish — Wave 97 (QuizView, ExportPreviewView, SimplifiedView, LiveSessionDockView)', { timeout: 60000 }, () => {
  it('view_quiz_module.js: 4-way parity, AST 234/234 typed buttons, live QuizView WCAG CSS, and 0 axe violations', async () => {
    assertFourWayParity('view_quiz_module.js');
    const ast = auditModuleAst('view_quiz_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(234);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    const t = (k) => k;
    window.AlloLanguageContext = React.createContext({ t });
    window.__alloT = t;
    loadAlloModule('view_quiz_module.js');
    const { QuizView } = window.AlloModules;
    expect(typeof QuizView).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(QuizView, {
          t,
          generatedContent: {
            id: 'quiz-w97',
            type: 'quiz',
            title: 'Watershed Quiz',
            data: {
              questions: [
                {
                  type: 'mcq',
                  question: 'Which process forms clouds?',
                  options: ['Condensation', 'Evaporation', 'Runoff', 'Infiltration'],
                  correctAnswer: 'Condensation',
                  conceptLabel: 'Water cycle',
                },
              ],
            },
          },
          isTeacherMode: true,
          isParentMode: false,
          isIndependentMode: false,
          studentProjectSettings: {},
          activeSessionCode: null,
          sessionData: {},
          isPresentationMode: false,
          isReviewGame: false,
          isEditingQuiz: false,
          escapeRoomState: { isActive: false },
          presentationState: {},
          reviewGameState: {},
          isFactChecking: {},
          showQuizAnswers: false,
          leveledTextLanguage: 'English',
          inputText: 'Water vapor cools and condenses into clouds.',
          gradeLevel: '5th Grade',
          formatInlineText: (v) => v,
          renderFormattedText: (v) => v,
          getReviewCategories: () => [],
          getRows: () => 1,
          playSound: vi.fn(),
          addToast: vi.fn(),
          handleToggleIsPresentationMode: vi.fn(),
          handleToggleIsReviewGame: vi.fn(),
          handleToggleIsEditingQuiz: vi.fn(),
          handleToggleShowQuizAnswers: vi.fn(),
          handlePresentationOptionClick: vi.fn(),
          togglePresentationAnswer: vi.fn(),
          togglePresentationExplanation: vi.fn(),
          resetPresentation: vi.fn(),
          handleQuizChange: vi.fn(),
          handleFactCheck: vi.fn(),
          handleQuizQuestionAction: vi.fn(),
          ErrorBoundary: ({ children }) => children,
          TeacherLiveQuizControls: () => null,
          ConfettiExplosion: () => null,
          Stamp: ({ label }) => React.createElement('span', { 'data-stamp': label }),
        }),
      );
      await Promise.resolve();
    });

    const quizRoot = mountEl.querySelector('[data-quiz-view="true"]');
    expect(quizRoot).toBeTruthy();

    const styleEl = document.getElementById('allo-quiz-view-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_export_preview_module.js: 4-way parity, AST 283 React + 2 DOM typed buttons, 4/4 slider aria-valuetext, live Builder WCAG CSS, Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('view_export_preview_module.js');
    const ast = auditModuleAst('view_export_preview_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(283);
    expect(ast.domBtnTotal).toBeGreaterThanOrEqual(2);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.rangeSliders).toBe(4);
    expect(ast.slidersWithVt).toBe(4);
    expect(ast.code).toMatch(/setAttribute\(["']aria-hidden["'],\s*["']true["']\)/);

    loadAlloModule('ui_font_library_module.js');
    loadAlloModule('view_export_preview_module.js');
    const { ExportPreviewView } = window.AlloModules;
    expect(typeof ExportPreviewView).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const setShowExportPreview = vi.fn();
    const fnProps = [
      '_ensureDiffLib', 'addToast', 'applyExportPreset', 'auditOutputAccessibility',
      'deleteExportPreset', 'executeExportFromPreview', 'generateCustomExportStyle',
      'getExportPreviewHTML', 'handleExportH5P', 'handleExportIMS', 'handleExportQTI',
      'openInAlloStudio', 'processExpertCommand', 'proposeRestyles', 'runAxeAudit',
      'saveExportPreset', 'setAgentActivityLog', 'setAgentLogFullView', 'setCustomExportCSS',
      'setDiffViewOpen', 'setExpertCommandInput', 'setExportAuditLoading', 'setExportAuditResult',
      'setExportPreviewMode', 'setExportStylePrompt', 'setExportTheme', 'setIsAgentRunning',
      'setShowBrandProfileEditor', 'toggleA11yInspect', 'updateExportPreview',
      'onBuilderDraftCapture', 'onExportSuccess', 'setBuilderWorkspaceMode',
      'onAdvancedReviewSessionChange',
    ];
    const base = {
      showExportPreview: true,
      history: [{ id: 'g1', type: 'glossary', data: [{ term: 'Leaf', def: 'A plant part.' }] }],
      t: (k) => k,
      exportPreviewMode: 'html',
      exportPreviewRef: { current: null },
      STYLE_SEEDS: {},
      FONT_OPTIONS: window.FONT_OPTIONS,
      BUILT_IN_PRESETS: [],
      exportPresets: [],
      agentActivityLog: [],
      exportTheme: 'professional',
      theme: 'light',
      exportStylePrompt: '',
      expertCommandInput: '',
      customExportCSS: '',
      selectedFont: 'default',
      exportPreviewSource: 'history',
      getSkippedResources: () => [],
      setShowExportPreview,
      exportConfig: { includeGlossary: true, fontSize: 16, lineHeight: 1.5, letterSpacing: 0 },
      setExportConfigAndRefresh: vi.fn(),
    };
    fnProps.forEach((name) => { base[name] = () => undefined; });

    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(React.createElement(ExportPreviewView, base));
      await Promise.resolve();
    });

    const dialog = mountEl.querySelector('.builder-dialog[role="dialog"]');
    expect(dialog).toBeTruthy();

    const styleTags = Array.from(mountEl.querySelectorAll('style')).map((s) => s.textContent).join('\n');
    expect(styleTags).toContain('touch-action:manipulation');
    expect(styleTags).toContain('@media (forced-colors: active)');
    expect(styleTags).toContain('Highlight');
    expect(styleTags).toContain('@media (prefers-reduced-motion: reduce)');

    const fontSlider = mountEl.querySelector('input[data-help-key="doc_builder_font_size_slider"]');
    const lineSlider = mountEl.querySelector('input[data-export-line-height]');
    const letterSlider = mountEl.querySelector('input[data-export-letter-spacing]');
    expect(fontSlider?.getAttribute('aria-valuetext')).toContain('16');
    expect(lineSlider?.getAttribute('aria-valuetext')).toContain('1.5');
    expect(letterSlider?.getAttribute('aria-valuetext')).toContain('0.00');

    await act(async () => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      dialog.dispatchEvent(imeEsc);
    });
    expect(setShowExportPreview).not.toHaveBeenCalled();

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_simplified_module.js: 4-way parity, AST 167/167 typed buttons & 2/2 sliders, live SimplifiedView WCAG CSS, and 0 axe violations', async () => {
    assertFourWayParity('view_simplified_module.js');
    const ast = auditModuleAst('view_simplified_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(167);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.rangeSliders).toBe(2);
    expect(ast.slidersWithVt).toBe(2);

    loadAlloModule('view_simplified_module.js');
    const { SimplifiedView } = window.AlloModules;
    expect(typeof SimplifiedView).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const noop = () => {};
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(SimplifiedView, {
          t: (k) => k,
          generatedContent: {
            id: 'simp-w97',
            type: 'simplified',
            data: 'Water evaporates into the air. It cools to form clouds.',
          },
          inputText: '',
          gradeLevel: '5',
          leveledTextLanguage: 'English',
          selectedVoice: 'Kore',
          voiceSpeed: 1,
          isTeacherMode: true,
          isEditingLeveledText: true,
          isImmersiveReaderActive: false,
          isCompareMode: false,
          isSideBySide: false,
          isZenMode: false,
          ComplexityGauge: () => null,
          setComplexityLevel: noop,
          setSaveOriginalOnAdjust: noop,
          isProcessing: false,
          isPlaying: false,
          interactionMode: 'read',
          history: [],
          textEditorRef: React.createRef(),
          splitTextToSentences: (text) => String(text || '').match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) || [],
          getContentDirection: () => 'ltr',
          formatInteractiveText: (v) => v,
          highlightGlossaryTerms: (v) => v,
          getSideBySideContent: () => null,
          handleFormatText: noop,
          handleSimplifiedTextChange: noop,
          callTTS: vi.fn(),
        }),
      );
      await Promise.resolve();
    });

    const reader = mountEl.querySelector('[data-adapted-reader]');
    expect(reader).toBeTruthy();

    const styleEl = document.getElementById('allo-chunk-mood-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_live_session_dock_module.js: 4-way parity, AST 44/44 typed buttons, live LiveSessionDockView WCAG CSS, Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('view_live_session_dock_module.js');
    const ast = auditModuleAst('view_live_session_dock_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(44);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    loadAlloModule('view_live_session_dock_module.js');
    const { LiveSessionDockView } = window.AlloModules;
    expect(typeof LiveSessionDockView).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const setShowLiveDock = vi.fn();
    const now = Date.now();
    const rosterEntries = {
      u1: { name: 'Azure Fox', lastSeen: now, viewingResourceId: 'res-1', viewingResourceAt: 1000, viewingResourceStatus: 'opened' },
    };
    const noop = () => {};

    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(LiveSessionDockView, {
          ALLOHAVEN_CLASSROOM_REWARD_REASONS: [{ id: 'effort', label: 'Strong effort' }],
          ALLOHAVEN_RECOGNITION_CAPS: [3, 5],
          CLASS_GOAL_TEMPLATES: [],
          LIVE_SIGNAL_FRESH_MS: 60000,
          TEACHER_ONLY_TYPES: new Set(),
          _alloMbBridgeActive: () => false,
          _alloStudentSafeResources: (list) => list,
          activeSessionAppId: 'app-1',
          activeSessionCode: 'W97AB',
          activeSignals: [],
          activeUnitId: 'all',
          activeView: 'simplified',
          addToast: noop,
          adventureState: {},
          broadcastInteractiveOrganizer: noop,
          checklistMarks: {},
          classGoalDraft: null,
          classifyLiveRosterPresence: () => ({ status: 'connected' }),
          clearSignal: noop,
          dockCardStyle: {},
          dockGroupLabel: {},
          dockNow: now,
          evaluateClassGoalProgress: () => ({}),
          formatTime: () => '0:00',
          generatedContent: { id: 'res-1', type: 'simplified', title: 'Cell Passage' },
          getAlloHavenSessionRecognitionTokens: () => 0,
          getDefaultTitle: (type) => type,
          getFilteredHistory: () => [],
          getIconForType: () => '',
          getWordSoundsPortableAudioCoverage: () => ({ complete: true }),
          handleAwardClassGoal: noop,
          handleAwardIndependentGoal: noop,
          handleRecognizeStudent: noop,
          handleRecognizeStudents: noop,
          handleReleaseStudentResources: noop,
          handleRestoreView: noop,
          handleSetGroupResource: noop,
          handleSetIsZenModeToTrue: noop,
          handleSetShowGroupModalToTrue: noop,
          handleSetShowStudyTimerModalToTrue: noop,
          handleSetStudentResource: noop,
          handleSetStudentsResource: noop,
          handleUpdateHavenRecognitionConfig: noop,
          havenConfigBusy: false,
          havenRecognitionConfig: { enabled: false, perStudentTokenCap: 3 },
          havenRewardAmount: 1,
          havenRewardBusy: false,
          havenRewardDraftsRef: { current: {} },
          havenRewardReasonId: 'effort',
          havenRewardReceipt: null,
          history: [{ id: 'res-1', type: 'simplified', title: 'Cell Passage' }],
          interactiveOrganizerRetrying: false,
          interactiveOrganizerSync: {},
          isStudyTimerRunning: false,
          launchPreparedLiveInteraction: noop,
          liveActivitySnapshots: [],
          liveAudioStatusNow: now,
          liveOrganizer: null,
          liveOrganizerSummary: {},
          livePresenterCuesByResourceId: {},
          liveSessionQaEnabled: false,
          normalizeClassGoal: (g) => g,
          normalizeClassGoals: () => [],
          normalizeLiveOrganizerProgress: () => null,
          openChecklistGoalId: '',
          openLiveActivityDashboard: noop,
          recentHavenRecognition: [],
          resolveClassGoalTeamUids: () => [],
          resolveLiveStudentResourceTarget: () => ({ resourceId: 'res-1', resourceAt: 1000 }),
          resolveWordSoundsAudioDeliveryState: () => ({ status: 'ok', needsAttention: false, stalled: false, busy: false }),
          retryInteractiveOrganizerStudents: noop,
          retryableLiveOrganizerUids: [],
          retryMailboxImagesForStudent: noop,
          mailboxImageVersion: 0,
          rosterEntries,
          rosterKey: null,
          sessionData: { mode: 'sync', currentResourceId: 'res-1', roster: rosterEntries, groups: {} },
          setActiveView: noop,
          setChecklistMarks: noop,
          setClassGoalDraft: noop,
          setHavenRewardAmount: noop,
          setHavenRewardReasonId: noop,
          setIsWordSoundsMode: noop,
          setLivePollPreset: noop,
          setLiveSessionQaEnabled: noop,
          setOpenChecklistGoalId: noop,
          setPictionaryInitialMode: noop,
          setPictionaryPreparedInteraction: noop,
          setRosterKey: noop,
          setShowHavenRewardAudit: noop,
          setShowLiveDock,
          setShowLivePollingPanel: noop,
          setShowPictionaryHost: noop,
          setShowSessionModal: noop,
          setWordSoundsAutoReview: noop,
          showHavenRewardAudit: false,
          signalMeta: () => ({ emoji: '✋', label: 'Help' }),
          studyTimeLeft: 0,
          t: () => '',
          toggleSessionMode: noop,
          units: [],
          updateLivePresenterCue: noop,
        }),
      );
      await Promise.resolve();
    });

    const dialog = mountEl.querySelector('[data-live-session-dock="true"][role="dialog"]');
    expect(dialog).toBeTruthy();

    const styleEl = document.getElementById('allo-live-session-dock-a11y-css');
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
    expect(setShowLiveDock).not.toHaveBeenCalled();

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(setShowLiveDock).toHaveBeenCalledWith(false);
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
