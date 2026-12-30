import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
const { glossaryMediaProps } = require('./helpers/glossary_media_fixture.cjs');

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const mounted = [];
function mount(element) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  mounted.push({ host, root });
  act(() => {
    root.render(element);
  });
  return { host, root };
}

function key(el, k, extra = {}) {
  const ev = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra });
  act(() => {
    el.dispatchEvent(ev);
  });
  return ev;
}

function setInput(el, value) {
  const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  act(() => {
    setter.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

beforeAll(() => {
  window.React = globalThis.React = React;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  const t = (k, opts) => opts?.defaultValue || k;
  window.AlloLanguageContext = React.createContext({ t });
  window.__alloT = t;
  window.matchMedia = window.matchMedia || (() => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  window.AlloModules = window.AlloModules || {};
  delete window.AlloModules.TimelineView;
  new Function(readFileSync(resolve('timeline_revision_module.js'), 'utf8'))();
  new Function(readFileSync(resolve('view_timeline_module.js'), 'utf8'))();

  delete window.AlloModules.GlossaryView;
  new Function(readFileSync(resolve('view_glossary_module.js'), 'utf8'))();

  new Function('window', readFileSync(resolve('quiz_mode_strategies.js'), 'utf8'))(window);
  delete window.AlloModules.QuizView;
  new Function('window', readFileSync(resolve('view_quiz_module.js'), 'utf8'))(window);
});

afterEach(() => {
  while (mounted.length) {
    const { host, root } = mounted.pop();
    act(() => root.unmount());
    host.remove();
  }
  delete window.AlloDictationButton;
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

describe('Round 14 keyboard, RTL, focus continuity, and layered Escape across Timeline, Glossary, and Quiz', () => {
  it('TimelineView: pill & study-mode keyboard nav, RTL Alt+Arrow, rationale details Escape, and reasoning Escape + caret dictation', () => {
    const rafQueue = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    window.AlloDictationButton = ({ onTranscript, label }) =>
      React.createElement('button', {
        type: 'button',
        'data-tl-dictate': label,
        onClick: () => onTranscript('warm'),
      }, 'Dictate');

    const items = [
      { id: 's0', date: 'Step 1', event: 'Plant seed', verification: { factual: true, position: true, rationale: 'Seeds come first.' } },
      { id: 's1', date: 'Step 2', event: 'Water soil' },
      { id: 's2', date: 'Step 3', event: 'Sprout grows' },
    ];
    const baseProps = {
      t: k => k,
      generatedContent: { id: 'tl-r14', type: 'timeline', data: { mode: 'procedural', items } },
      isTeacherMode: true,
      isIndependentMode: false,
      leveledTextLanguage: 'English',
      TIMELINE_MODE_DEFINITIONS: {},
      dismissedVerifications: new Set(),
      draggedTimelineIndex: null,
      timelineImageSize: 96,
      timelineRefinementInputs: {},
      timelineRevisionInput: '',
      isAutoFixingTimeline: false,
      isEditingTimeline: false,
      isGeneratingTimelineImage: {},
      isRevisingTimeline: false,
      isTimelineGame: false,
      isVerifyingTimeline: false,
      setTimelineImageSize: () => {},
      setTimelineRevisionInput: () => {},
      setTimelineRefinementInputs: () => {},
      setDismissedVerifications: () => {},
    };

    // 1. Pill strip + study-mode group Arrow/Home/End + verification rationale Escape + RTL Alt+ArrowLeft
    const teacher = mount(React.createElement(window.AlloModules.TimelineView, baseProps));
    const pills = [...teacher.host.querySelectorAll('[data-timeline-jump-pill]')];
    expect(pills).toHaveLength(3);
    pills[0].focus();
    key(pills[0], 'ArrowRight');
    expect(document.activeElement).toBe(pills[1]);
    key(pills[1], 'End');
    expect(document.activeElement).toBe(pills[2]);
    key(pills[2], 'Home');
    expect(document.activeElement).toBe(pills[0]);

    const studyBtns = [...teacher.host.querySelectorAll('[data-timeline-study-bar] [role="group"] button')];
    expect(studyBtns.length).toBeGreaterThanOrEqual(3);
    studyBtns[0].focus();
    key(studyBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(studyBtns[1]);

    // RTL Alt+ArrowLeft advances from step 0 -> step 1
    const viewRoot = teacher.host.querySelector('[data-timeline-view="true"]');
    viewRoot.style.direction = 'rtl';
    act(() => pills[0].click());
    expect(document.activeElement).toBe(teacher.host.querySelector('[data-timeline-destination="0"]'));
    key(document.activeElement, 'ArrowLeft', { altKey: true });
    expect(document.activeElement).toBe(teacher.host.querySelector('[data-timeline-destination="1"]'));

    // Verification rationale details Escape collapses back to summary
    const rationale = teacher.host.querySelector('[data-timeline-rationale-details="true"]');
    expect(rationale).toBeTruthy();
    rationale.open = true;
    const summary = rationale.querySelector('summary');
    summary.focus();
    key(summary, 'Escape');
    expect(rationale.open).toBe(false);
    expect(document.activeElement).toBe(summary);

    // 2. Student launch screen reasoning panel: caret-aware dictation + Escape return to toggle
    function StudentTimelineHarness() {
      const [responses, setResponses] = React.useState({ 'tl-r14': { reasoning: 'Water helps soil.' } });
      return React.createElement(window.AlloModules.TimelineView, {
        ...baseProps,
        isTeacherMode: false,
        isIndependentMode: false,
        studentResponses: responses,
        handleStudentInput: (id, k, v) => setResponses(prev => ({ ...prev, [id]: { ...(prev[id] || {}), [k]: v } })),
      });
    }
    const student = mount(React.createElement(StudentTimelineHarness));
    const toggle = student.host.querySelector('[data-timeline-reasoning-toggle]');
    expect(toggle).toBeTruthy();
    act(() => toggle.click());
    const textarea = student.host.querySelector('#timeline-reasoning-input');
    expect(textarea.value).toBe('Water helps soil.');
    textarea.focus();
    textarea.setSelectionRange(12, 12); // "Water helps |soil."
    const dictateBtn = student.host.querySelector('[data-tl-dictate]');
    expect(dictateBtn).toBeTruthy();
    act(() => dictateBtn.click());
    expect(textarea.value).toBe('Water helps warm soil.');
    while (rafQueue.length) act(() => rafQueue.shift()());
    expect(document.activeElement).toBe(textarea);

    key(textarea, 'Escape');
    expect(student.host.querySelector('[data-timeline-reasoning]')).toBeNull();
    expect(document.activeElement).toBe(toggle);
  });

  it('GlossaryView: stress picker & study filter keyboard nav, Reset focus recovery, and disclosure Escape', () => {
    const rafQueue = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => {
      rafQueue.push(cb);
      return rafQueue.length;
    });

    // 1. Teacher edit mode: pronunciation/etymology Escape + stress picker arrow navigation
    const editData = [
      { term: 'photosynthesis', def: 'Making food from sunlight.', syllables: ['pho', 'to', 'syn', 'the', 'sis'], stressedSyllable: 2, etymology: 'Greek photo + synthesis' },
    ];
    const editProps = glossaryMediaProps({
      isTeacherMode: true,
      isEditingGlossary: true,
      ErrorBoundary: ({ children }) => children,
      setGlossarySort: vi.fn(),
      glossarySort: 'lesson',
      generatedContent: { id: 'gl-r14-edit', type: 'glossary', language: 'English', data: editData },
      filteredGlossaryData: editData.map((item, idx) => ({ ...item, _originalIdx: idx })),
    });
    const editor = mount(React.createElement(window.AlloModules.GlossaryView, editProps));
    const stressBtns = [...editor.host.querySelectorAll('[data-glossary-stress-btn]')];
    expect(stressBtns).toHaveLength(5);
    stressBtns[0].focus();
    key(stressBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(stressBtns[1]);
    key(stressBtns[1], 'End');
    expect(document.activeElement).toBe(stressBtns[4]);
    key(stressBtns[4], 'Home');
    expect(document.activeElement).toBe(stressBtns[0]);

    const pronDetails = editor.host.querySelector('[data-glossary-pronunciation-editor]');
    expect(pronDetails.open).toBe(true);
    key(stressBtns[0], 'Escape');
    expect(pronDetails.open).toBe(false);
    expect(document.activeElement).toBe(pronDetails.querySelector('summary'));

    const etyDetails = editor.host.querySelector('[data-glossary-etymology-editor]');
    expect(etyDetails.open).toBe(true);
    const etyField = etyDetails.querySelector('textarea');
    etyField.focus();
    key(etyField, 'Escape');
    expect(etyDetails.open).toBe(false);
    expect(document.activeElement).toBe(etyDetails.querySelector('summary'));

    // 2. Student self-test mode: filter group Arrow/Home/End + Reset restores focus to All filter
    const studyData = [
      { term: 'cell', def: 'Basic unit of life.' },
      { term: 'nucleus', def: 'Control center of the cell.' },
    ];
    const studentProps = glossaryMediaProps({
      isTeacherMode: false,
      isEditingGlossary: false,
      ErrorBoundary: ({ children }) => children,
      setGlossarySort: vi.fn(),
      glossarySort: 'lesson',
      generatedContent: { id: 'gl-r14-study', type: 'glossary', language: 'English', data: studyData },
      filteredGlossaryData: studyData.map((item, idx) => ({ ...item, _originalIdx: idx })),
    });
    const student = mount(React.createElement(window.AlloModules.GlossaryView, studentProps));
    // Open Practice tools and turn on self-test mode
    const toolsToggle = student.host.querySelector('[data-glossary-tools-toggle]');
    if (toolsToggle) act(() => toolsToggle.click());
    const studyToggle = [...student.host.querySelectorAll('button')].find(b => /Self-test|Hide definitions|Study/i.test(b.textContent) && b.hasAttribute('aria-pressed'));
    expect(studyToggle).toBeTruthy();
    act(() => studyToggle.click());

    const filterBtns = [...student.host.querySelectorAll('[data-glossary-study-filter]')];
    expect(filterBtns).toHaveLength(3);
    filterBtns[0].focus();
    key(filterBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(filterBtns[1]);
    key(filterBtns[1], 'End');
    expect(document.activeElement).toBe(filterBtns[2]);
    key(filterBtns[2], 'Home');
    expect(document.activeElement).toBe(filterBtns[0]);

    // Reveal first word, mark "Got it", then click Reset -> focus lands on All filter (not body)
    const revealAll = student.host.querySelector('[data-glossary-reveal-all]');
    act(() => revealAll.click());
    const gotItBtn = [...student.host.querySelectorAll('button')].find(b => /Got it/i.test(b.textContent) && !b.hasAttribute('data-glossary-study-filter'));
    expect(gotItBtn).toBeTruthy();
    act(() => gotItBtn.click());
    const resetBtn = student.host.querySelector('[data-glossary-study-reset]');
    expect(resetBtn).toBeTruthy();
    resetBtn.focus();
    act(() => resetBtn.click());
    while (rafQueue.length) act(() => rafQueue.shift()());
    expect(document.activeElement).toBe(student.host.querySelector('[data-glossary-study-filter="all"]'));
  });

  it('QuizView: explainer layered Escape, learning options Escape + 44px summary, confidence group arrows + 44px targets, and review dialog keyboard nav', () => {
    const t = (k, opts) => opts?.defaultValue || k;
    const baseQuizProps = (extra = {}, data = {}) => ({
      t,
      isTeacherMode: false,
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
      generatedContent: {
        id: 'quiz-r14-' + Math.random().toString(36).slice(2, 7),
        type: 'quiz',
        data: {
          title: 'Cells Check',
          mode: 'exit-ticket',
          deliverySettings: { feedbackTiming: 'after-submit' },
          questions: [
            { type: 'mcq', question: 'What powers the cell?', options: ['Mitochondria', 'Cell wall'], correctAnswer: 'Mitochondria' },
            { type: 'mcq', question: 'What holds DNA?', options: ['Nucleus', 'Vacuole'], correctAnswer: 'Nucleus' },
          ],
          ...data,
        },
      },
      formatInlineText: v => v,
      renderFormattedText: v => v,
      getReviewCategories: () => [],
      getRows: () => 1,
      playSound: vi.fn(),
      addToast: vi.fn(),
      onResourceComplete: vi.fn(),
      handleQuizQuestionAction: vi.fn(),
      handleToggleIsPresentationMode: vi.fn(),
      ErrorBoundary: ({ children }) => children,
      TeacherLiveQuizControls: () => null,
      ConfettiExplosion: () => null,
      Stamp: () => null,
      ...extra,
    });

    // 1. Student explainer layered Escape (clears input first, then collapses details)
    const explainerView = mount(React.createElement(window.AlloModules.QuizView, baseQuizProps({ callGemini: vi.fn() }, { mode: 'exit-ticket', deliverySettings: { feedbackTiming: 'immediate' } })));
    const explainer = explainerView.host.querySelector('[data-quiz-explainer]');
    expect(explainer).toBeTruthy();
    explainer.open = true;
    const expInput = explainer.querySelector('input[aria-label="Concept to explain"]');
    setInput(expInput, 'mitosis');
    expInput.focus();
    key(expInput, 'Escape');
    expect(expInput.value).toBe('');
    expect(explainer.open).toBe(true);
    key(expInput, 'Escape');
    expect(explainer.open).toBe(false);
    expect(document.activeElement).toBe(explainer.querySelector('summary'));

    // Open Review & submit dialog (after-submit assessment) -> filter group ArrowRight/Home/End/ArrowDown + question list ArrowDown/Up
    const student = mount(React.createElement(window.AlloModules.QuizView, baseQuizProps({}, { mode: 'exit-ticket', deliverySettings: { feedbackTiming: 'after-submit' } })));
    const reviewTrigger = [...student.host.querySelectorAll('button')].find(b => /Review & submit|Review answers/i.test(b.textContent));
    expect(reviewTrigger).toBeTruthy();
    act(() => reviewTrigger.click());
    const reviewFilters = [...student.host.querySelectorAll('[data-assessment-review-filter]')];
    expect(reviewFilters).toHaveLength(3);
    reviewFilters[0].focus();
    key(reviewFilters[0], 'ArrowRight');
    expect(document.activeElement).toBe(reviewFilters[1]);
    key(reviewFilters[1], 'End');
    expect(document.activeElement).toBe(reviewFilters[2]);
    key(reviewFilters[2], 'Home');
    expect(document.activeElement).toBe(reviewFilters[0]);
    key(reviewFilters[0], 'ArrowDown');
    const reviewRows = [...student.host.querySelectorAll('[data-assessment-review-question]')];
    expect(reviewRows).toHaveLength(2);
    expect(document.activeElement).toBe(reviewRows[0]);
    key(reviewRows[0], 'ArrowDown');
    expect(document.activeElement).toBe(reviewRows[1]);
    key(reviewRows[1], 'ArrowUp');
    expect(document.activeElement).toBe(reviewRows[0]);

    // 2. Confidence buttons: min-h-11 + ArrowRight/Home/End (practice mode with allowConfidenceRating)
    const confidenceView = mount(React.createElement(window.AlloModules.QuizView, baseQuizProps({}, {
      mode: 'pre-check',
      deliverySettings: { feedbackTiming: 'immediate' },
      questions: [{ type: 'multi-select', question: 'Select cell parts.', options: ['Nucleus', 'Membrane', 'Rock'], correctAnswers: [0, 1] }],
    })));
    const confGroup = confidenceView.host.querySelector('[data-quiz-confidence-group="true"]');
    expect(confGroup).toBeTruthy();
    const confBtns = [...confGroup.querySelectorAll('button')];
    expect(confBtns).toHaveLength(3);
    confBtns.forEach(b => expect(b.className).toContain('min-h-11'));
    confBtns[0].focus();
    key(confBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(confBtns[1]);
    key(confBtns[1], 'End');
    expect(document.activeElement).toBe(confBtns[2]);
    key(confBtns[2], 'Home');
    expect(document.activeElement).toBe(confBtns[0]);

    // 3. Teacher edit mode: learning options details Escape + 44px summary
    const teacherEdit = mount(React.createElement(window.AlloModules.QuizView, baseQuizProps({
      isTeacherMode: true,
      isEditingQuiz: true,
      handleQuizChange: vi.fn(),
    })));
    const learnDetails = teacherEdit.host.querySelector('[data-quiz-learning-options]');
    expect(learnDetails).toBeTruthy();
    const learnSummary = learnDetails.querySelector('summary');
    expect(learnSummary.className).toContain('min-h-11');
    learnDetails.open = true;
    const innerField = learnDetails.querySelector('textarea, input, select');
    innerField.focus();
    key(innerField, 'Escape');
    expect(learnDetails.open).toBe(false);
    expect(document.activeElement).toBe(learnSummary);
  });
});
