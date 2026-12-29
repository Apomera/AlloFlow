import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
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

  const iconNames = [
    'CheckCircle2', 'Pencil', 'Copy', 'Printer', 'ExternalLink', 'Sparkles', 'Gamepad2', 'Languages',
    'ImageIcon', 'AlertTriangle', 'AlertCircle', 'X', 'Plus', 'Trash2', 'GripVertical', 'RefreshCw',
    'Ban', 'Send', 'ListOrdered', 'Loader2', 'Filter', 'Eye', 'EyeOff', 'ChevronDown', 'ChevronUp',
    'ChevronRight', 'ChevronLeft', 'HelpCircle', 'BookOpen', 'Check', 'Clock', 'Volume2', 'Mic'
  ];
  for (const name of iconNames) {
    if (typeof window[name] !== 'function') window[name] = IconStub;
    if (typeof globalThis[name] !== 'function') globalThis[name] = IconStub;
  }

  loadAlloModule('view_lesson_plan_module.js');
  loadAlloModule('view_quiz_module.js');
  loadAlloModule('view_timeline_module.js');
  loadAlloModule('view_concept_sort_module.js');
  loadAlloModule('view_math_module.js');
}, 30000);

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  host = null;
  delete window.AlloDictationButton;
  document.documentElement.dir = 'ltr';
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

describe('Guided-Lesson UX Simplification Wave C (a11y, RTL roving, caret-safe dictation, layered Escape)', () => {
  it('LessonPlanView provides RTL-aware toolbar roving and non-empty fallback labels when t() is empty', () => {
    const LessonPlanView = window.AlloModules.LessonPlanView;
    const container = mount(
      React.createElement(LessonPlanView, {
        generatedContent: {
          id: 'lp-wave-c',
          type: 'lesson-plan',
          title: 'Fractions Lesson',
          data: { essentialQuestion: 'How do fractions compare?', objectives: ['Compare halves and quarters.'] },
          config: { gradeLevel: '4th Grade' }
        },
        isTeacherMode: true,
        t: () => '',
        renderFormattedText: s => s,
        handleCopyToClipboard: vi.fn(),
        handleExportPDF: vi.fn()
      }),
      'rtl'
    );

    const rootEl = container.querySelector('[data-lesson-plan="true"]');
    expect(rootEl.className).toContain('pe-0');
    expect(rootEl.className).toContain('text-start');

    const toolbar = container.querySelector('[data-lesson-plan-actions="true"]');
    expect(toolbar?.getAttribute('role')).toBe('toolbar');

    const editBtn = container.querySelector('#lp-edit-plan-btn');
    const copyBtn = container.querySelector('[data-help-key="export_copy_button"]');
    expect(editBtn.textContent.trim()).toBe('Edit');
    expect(copyBtn.textContent.trim()).toBe('Copy');
    expect(copyBtn.getAttribute('aria-label')).toBe('Copy to clipboard');

    const btns = Array.from(toolbar.querySelectorAll('button:not([disabled])'));
    expect(btns.length).toBeGreaterThanOrEqual(4);
    btns[0].focus();
    // In RTL, ArrowLeft advances forward to btns[1]
    pressKey(btns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(btns[1]);
    pressKey(btns[1], 'End');
    expect(document.activeElement).toBe(btns[btns.length - 1]);
    pressKey(btns[btns.length - 1], 'Home');
    expect(document.activeElement).toBe(btns[0]);
  });

  it('TimelineView supports RTL arrow roving and appends unfocused dictation instead of prepending at 0', () => {
    const TimelineView = window.AlloModules.TimelineView;
    let capturedOnTranscript = null;
    window.AlloDictationButton = function MockDictation({ onTranscript }) {
      capturedOnTranscript = onTranscript;
      return React.createElement('button', { type: 'button', 'data-mock-dictate': 'true' }, 'Dictate');
    };

    const handleStudentInput = vi.fn();
    const container = mount(
      React.createElement(TimelineView, {
        generatedContent: {
          id: 'tl-wave-c',
          type: 'timeline',
          title: 'Water Cycle',
          data: {
            progressionLabel: 'Steps in Process',
            items: [
              { date: 'Step 1', event: 'Evaporation rises from water.' },
              { date: 'Step 2', event: 'Condensation forms clouds.' }
            ]
          },
          config: { gradeLevel: '5th Grade' }
        },
        isTeacherMode: false,
        isIndependentMode: false,
        t: () => '',
        handleStudentInput
      }),
      'rtl'
    );

    const launchActions = container.querySelector('[data-timeline-launch-actions="true"]');
    const launchBtns = Array.from(launchActions.querySelectorAll('button:not([disabled])'));
    expect(launchBtns.length).toBe(3);
    launchBtns[0].focus();
    pressKey(launchBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(launchBtns[1]);

    // Open reasoning panel and enter initial text
    const toggleBtn = container.querySelector('[data-timeline-reasoning-toggle]');
    act(() => toggleBtn.click());
    const ta = container.querySelector('#timeline-reasoning-input');
    expect(ta).toBeTruthy();
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    act(() => {
      setter.call(ta, 'First water evaporates');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });

    // Blur textarea and set selectionStart/End to 0 to simulate unfocused default caret
    ta.blur();
    ta.setSelectionRange(0, 0);
    expect(document.activeElement).not.toBe(ta);
    expect(typeof capturedOnTranscript).toBe('function');

    act(() => capturedOnTranscript('then clouds form'));
    expect(ta.value).toBe('First water evaporates then clouds form');
  });

  it('ConceptSortView supports RTL launch-action roving and appends unfocused dictation safely', () => {
    const ConceptSortView = window.AlloModules.ConceptSortView;
    let capturedOnTranscript = null;
    window.AlloDictationButton = function MockDictation({ onTranscript }) {
      capturedOnTranscript = onTranscript;
      return React.createElement('button', { type: 'button', 'data-mock-dictate': 'true' }, 'Dictate');
    };

    const container = mount(
      React.createElement(ConceptSortView, {
        generatedContent: {
          id: 'cs-wave-c',
          type: 'concept-sort',
          title: 'States of Matter',
          data: {
            categories: [
              { id: 'c1', label: 'Solid', color: 'bg-indigo-500' },
              { id: 'c2', label: 'Liquid', color: 'bg-emerald-500' }
            ],
            items: [
              { id: 'i1', content: 'Ice', categoryId: 'c1' },
              { id: 'i2', content: 'Water', categoryId: 'c2' }
            ]
          }
        },
        isTeacherMode: false,
        isIndependentMode: false,
        t: () => ''
      }),
      'rtl'
    );

    const launchActions = container.querySelector('[data-concept-sort-launch-actions="true"]');
    const btns = Array.from(launchActions.querySelectorAll('button:not([disabled])'));
    expect(btns.length).toBe(3);
    btns[0].focus();
    pressKey(btns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(btns[1]);

    const toggleBtn = container.querySelector('[data-concept-sort-reasoning-toggle]');
    act(() => toggleBtn.click());
    const ta = container.querySelector('#concept-sort-reasoning-input');
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    act(() => {
      setter.call(ta, 'Solids keep their shape');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });

    ta.blur();
    ta.setSelectionRange(0, 0);
    act(() => capturedOnTranscript('while liquids flow'));
    expect(ta.value).toBe('Solids keep their shape while liquids flow');
  });

  it('MathView provides RTL roving on header toolbar & problem jump nav and groups self-grade notices', () => {
    const MathView = window.AlloModules.MathView;
    const container = mount(
      React.createElement(MathView, {
        generatedContent: {
          id: 'math-wave-c',
          type: 'math',
          title: 'Linear Equations',
          data: {
            title: 'Linear Equations',
            subject: 'Algebra',
            problems: [
              { id: 'p1', question: 'Solve x + 2 = 5', answer: '3' },
              { id: 'p2', question: 'Solve 2x = 10', answer: '5' }
            ]
          }
        },
        isTeacherMode: true,
        mathSelfGradeMode: true,
        mathStudentAnswers: {},
        resourceStudentResponses: {},
        handleToggleMathSelfGrade: vi.fn(),
        submitMathSelfGrade: vi.fn(),
        copyToClipboard: vi.fn(),
        t: () => ''
      }),
      'rtl'
    );

    const banner = container.querySelector('[data-math-self-grade-banner="true"]');
    expect(banner).toBeTruthy();

    const headerToolbar = container.querySelector('[data-math-header-actions="true"]');
    expect(headerToolbar?.getAttribute('role')).toBe('toolbar');
    const headerBtns = Array.from(headerToolbar.querySelectorAll('button:not([disabled])'));
    expect(headerBtns.length).toBeGreaterThanOrEqual(2);
    headerBtns[0].focus();
    pressKey(headerBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(headerBtns[1]);

    const jumpNav = container.querySelector('[data-math-jump-nav="true"]');
    const jumpLinks = Array.from(jumpNav.querySelectorAll('a[href]'));
    expect(jumpLinks.length).toBe(2);
    jumpLinks[0].focus();
    pressKey(jumpLinks[0], 'ArrowLeft');
    expect(document.activeElement).toBe(jumpLinks[1]);
  });

  it('QuizView collapses AssessmentLearningContext & nested content review details on Escape with 44px summaries', () => {
    const QuizView = window.AlloModules.QuizView;
    const container = mount(
      React.createElement(QuizView, {
        generatedContent: {
          id: 'quiz-wave-c',
          type: 'quiz',
          title: 'Cells Check',
          data: {
            questions: [
              { id: 'q1', type: 'mcq', question: 'What makes ATP?', options: ['Mitochondria', 'Cell wall'], correctAnswer: 0 }
            ],
            criteriaCoverage: {
              available: [{ id: 'c1', statement: 'Identify cell organelles' }],
              selectedIds: ['c1'],
              coveredIds: ['c1']
            },
            contentReview: {
              items: [{ questionIdx: 0, itemSignature: 'sig-old', reason: 'Check wording' }]
            }
          }
        },
        isTeacherMode: true,
        t: () => ''
      }),
      'ltr'
    );

    const learningCtx = container.querySelector('[data-assessment-learning-context]');
    expect(learningCtx).toBeTruthy();
    const outerSummary = learningCtx.querySelector(':scope > summary');
    expect(outerSummary.className).toContain('min-h-11');

    // Open both outer and inner details; Escape inside inner collapses inner first, then outer
    learningCtx.open = true;
    const nested = learningCtx.querySelector('[data-assessment-content-review-item="0"]');
    expect(nested).toBeTruthy();
    const innerSummary = nested.querySelector('summary');
    expect(innerSummary.className).toContain('min-h-11');
    nested.open = true;
    innerSummary.focus();

    pressKey(innerSummary, 'Escape');
    expect(nested.open).toBe(false);
    expect(learningCtx.open).toBe(true);
    expect(document.activeElement).toBe(innerSummary);

    pressKey(outerSummary, 'Escape');
    expect(learningCtx.open).toBe(false);
    expect(document.activeElement).toBe(outerSummary);
  });
});
