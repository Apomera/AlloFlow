import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const DummyIcon = (props) => React.createElement('span', { 'aria-hidden': 'true', className: props?.className || '' });
let StudyTimerModal;
let VisualSupportsModal;
let LearningHubModal;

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

beforeAll(() => {
  window.React = globalThis.React = React;
  window.AlloIcons = new Proxy({}, { get: () => DummyIcon, has: () => true });
  window.AlloLanguageContext = React.createContext({ t: () => '' });
  window.matchMedia = window.matchMedia || (() => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  loadAlloModule('view_study_timer_modal_module.js');
  loadAlloModule('view_visual_supports_modal_module.js');
  loadAlloModule('view_learning_hub_modal_module.js');
  StudyTimerModal = window.AlloModules.StudyTimerModal.StudyTimerModal;
  VisualSupportsModal = window.AlloModules.VisualSupportsModal.VisualSupportsModal;
  LearningHubModal = window.AlloModules.LearningHubModal.LearningHubModal;
});

afterEach(() => {
  while (mounted.length) {
    const { host, root } = mounted.pop();
    act(() => root.unmount());
    host.remove();
  }
  window.__alloFocusTrapStack = [];
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('Round 17 keyboard nav, focus continuity, RTL tabs, and layered Escape across Study Timer, Visual Supports, and Learning Hub', () => {
  it('StudyTimerModal: quick-goal & duration preset arrow nav + quick-goal click restores focus to task input', () => {
    function TimerHarness() {
      const [task, setTask] = React.useState('');
      const [duration, setDuration] = React.useState(1500);
      const [timeLeft, setTimeLeft] = React.useState(1500);
      const [customMins, setCustomMins] = React.useState('');
      const [running, setRunning] = React.useState(false);
      return React.createElement(StudyTimerModal, {
        showStudyTimer: true,
        setShowStudyTimer: vi.fn(),
        studyTaskLabel: task,
        setStudyTaskLabel: setTask,
        studyDuration: duration,
        setStudyDuration: setDuration,
        studyTimeLeft: timeLeft,
        setStudyTimeLeft: setTimeLeft,
        customTimerMinutes: customMins,
        setCustomTimerMinutes: setCustomMins,
        isStudyTimerRunning: running,
        setIsStudyTimerRunning: setRunning,
        handleResetStudyTimer: vi.fn(),
        formatTime: s => `${Math.floor(s / 60)}:00`,
        t: () => '',
      });
    }

    const { host } = mount(React.createElement(TimerHarness));

    // 1. Duration presets ArrowRight / End / Home
    const durBtns = [...host.querySelectorAll('[data-timer-duration-presets="true"] button')];
    expect(durBtns).toHaveLength(4);
    durBtns[0].focus();
    key(durBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(durBtns[1]);
    key(durBtns[1], 'End');
    expect(document.activeElement).toBe(durBtns[3]);
    key(durBtns[3], 'Home');
    expect(document.activeElement).toBe(durBtns[0]);

    // 2. Quick focus goals ArrowRight / End / Home + clicking restores focus to #study-timer-task
    const goalBtns = [...host.querySelectorAll('[data-timer-task-preset]')];
    expect(goalBtns).toHaveLength(4);
    goalBtns[0].focus();
    key(goalBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(goalBtns[1]);
    key(goalBtns[1], 'End');
    expect(document.activeElement).toBe(goalBtns[3]);
    key(goalBtns[3], 'Home');
    expect(document.activeElement).toBe(goalBtns[0]);

    act(() => goalBtns[0].click());
    const taskInput = host.querySelector('#study-timer-task');
    expect(taskInput.value).toBe('Reading');
    expect(document.activeElement).toBe(taskInput);
  });

  it('VisualSupportsModal: category filter arrow nav, RTL tablist arrow nav, and layered Escape on phrase strip', () => {
    localStorage.setItem('alloSymbolBoards', JSON.stringify([
      {
        id: 'b1',
        title: 'Core Words',
        words: [
          { id: 'w1', label: 'I', category: 'pronoun' },
          { id: 'w2', label: 'want', category: 'verb' },
          { id: 'w3', label: 'book', category: 'noun' },
        ],
      },
    ]));
    const closeModal = vi.fn();
    const { host } = mount(React.createElement(VisualSupportsModal, {
      showVisualSupports: true,
      setShowVisualSupports: closeModal,
      vsTab: 'boards',
      setVsTab: vi.fn(),
      t: () => '',
    }));

    // 1. Category filter ArrowRight / End / Home
    const catBtns = [...host.querySelectorAll('[data-vs-board-cat-filter="true"] button')];
    expect(catBtns.length).toBeGreaterThanOrEqual(3);
    catBtns[0].focus();
    key(catBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(catBtns[1]);
    key(catBtns[1], 'End');
    expect(document.activeElement).toBe(catBtns[catBtns.length - 1]);
    key(catBtns[catBtns.length - 1], 'Home');
    expect(document.activeElement).toBe(catBtns[0]);

    // 2. Open phrase strip -> Escape closes phrase strip back to toggle WITHOUT closing modal
    const stripToggle = host.querySelector('[data-vs-phrase-strip-toggle="true"]');
    expect(stripToggle).toBeTruthy();
    act(() => stripToggle.click());
    const strip = host.querySelector('[data-vs-phrase-strip="true"]');
    expect(strip).toBeTruthy();
    const addBtn = host.querySelector('[data-vs-phrase-add="w1"]');
    expect(addBtn).toBeTruthy();
    act(() => addBtn.click());
    const speakBtn = strip.querySelector('[data-vs-phrase-speak="true"]');
    expect(speakBtn.disabled).toBe(false);
    speakBtn.focus();
    key(speakBtn, 'Escape');
    expect(host.querySelector('[data-vs-phrase-strip="true"]')).toBeNull();
    expect(closeModal).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(stripToggle);

    // 3. RTL tablist: ArrowLeft advances from 'boards' -> 'schedules'
    const setTab = vi.fn();
    const rtlMount = mount(React.createElement(VisualSupportsModal, {
      showVisualSupports: true,
      setShowVisualSupports: vi.fn(),
      vsTab: 'boards',
      setVsTab: setTab,
      t: () => '',
    }));
    const tablist = rtlMount.host.querySelector('[role="tablist"]');
    tablist.style.direction = 'rtl';
    const boardsTab = tablist.querySelector('[role="tab"]');
    expect(boardsTab).toBeTruthy();
    boardsTab.focus();
    key(boardsTab, 'ArrowLeft');
    expect(setTab).toHaveBeenCalledWith('schedules');
  });

  it('LearningHubModal: category filter arrow nav, search ArrowDown to first card, and More options Escape without closing modal', () => {
    const closeHub = vi.fn();
    const noop = vi.fn();
    const { host } = mount(React.createElement(LearningHubModal, {
      setIsAlloHavenOpen: noop,
      setIsLinguaPracticeOpen: noop,
      setIsOpenGrooveOpen: noop,
      setIsReadingLibraryOpen: noop,
      setIsTestPrepHubOpen: noop,
      setIsTimelineStudioOpen: noop,
      setSelHubTab: noop,
      setShowLearningHub: closeHub,
      setShowLitLab: noop,
      setShowLearningWebExplorer: noop,
      setShowPoetTree: noop,
      setShowResearchHub: noop,
      setShowSelHub: noop,
      setShowStemLab: noop,
      setShowSymbolStudio: noop,
      setShowTypingPractice: noop,
      setShowVisualSupports: noop,
      setShowVoiceStudio: noop,
      showLearningHub: true,
      t: () => '',
    }));

    // 1. Category filter ArrowRight / End / Home
    const catBtns = [...host.querySelectorAll('[data-hub-section-filter-bar="true"] button')];
    expect(catBtns.length).toBeGreaterThanOrEqual(2);
    catBtns[0].focus();
    key(catBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(catBtns[1]);
    key(catBtns[1], 'End');
    expect(document.activeElement).toBe(catBtns[catBtns.length - 1]);
    key(catBtns[catBtns.length - 1], 'Home');
    expect(document.activeElement).toBe(catBtns[0]);

    // 2. Search ArrowDown moves focus directly to first visible tool button
    const searchInput = host.querySelector('#learning-hub-search');
    searchInput.focus();
    key(searchInput, 'ArrowDown');
    expect(document.activeElement).not.toBe(searchInput);
    expect(document.activeElement.tagName).toBe('BUTTON');

    // 3. More options <details> Escape collapses back to summary WITHOUT closing Learning Hub
    const moreDetails = host.querySelector('[data-hub-more-options="true"]');
    expect(moreDetails).toBeTruthy();
    moreDetails.open = true;
    const roleSelect = moreDetails.querySelector('#learning-hub-role');
    roleSelect.focus();
    key(roleSelect, 'Escape');
    expect(moreDetails.open).toBe(false);
    expect(closeHub).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(moreDetails.querySelector('summary'));
  });
});
