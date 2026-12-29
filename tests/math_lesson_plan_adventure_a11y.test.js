import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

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
  const t = () => '';
  window.AlloLanguageContext = React.createContext({ t });
  window.__alloT = t;
  globalThis.ExternalLink = () => null;
  globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };
  window.matchMedia = window.matchMedia || (() => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  window.sanitizeSvgGraph = s => s;
  loadAlloModule('math_helpers_module.js');
  loadAlloModule('view_math_module.js');
  loadAlloModule('phase_k_helpers_module.js');
  loadAlloModule('view_renderers_module.js');
  loadAlloModule('module_scope_extras_module.js');
  loadAlloModule('view_lesson_plan_module.js');
  loadAlloModule('adventure_rubric_module.js');
  delete window.AlloModules.AdventureView;
  new Function(readFileSync(resolve('view_adventure_module.js'), 'utf8'))();
}, 30000);

afterEach(() => {
  while (mounted.length) {
    const { host, root } = mounted.pop();
    act(() => root.unmount());
    host.remove();
  }
  vi.restoreAllMocks();
});

describe('Round 15 keyboard, focus continuity, 44px targets, and layered Escape across Math, Lesson Plan, and Adventure', () => {
  it('MathView: zoom toolbar arrow nav, Escape zoom reset on diagram frame, and Escape collapse on image description & solution steps', () => {
    const resource = {
      id: 'math-r15',
      type: 'math',
      data: {
        graphData: '<svg viewBox="0 0 100 60" width="100" height="60"><rect x="10" y="10" width="80" height="40" fill="none" stroke="black"/></svg>',
        graphAlt: 'A 4 by 3 rectangle.',
        problems: [
          {
            id: 'p1',
            question: 'Find the area of the rectangle.',
            answer: '12',
            steps: [{ explanation: 'Multiply 4 by 3.', expression: '4 * 3 = 12' }],
          },
        ],
      },
    };
    const { host } = mount(React.createElement(window.AlloModules.MathView, {
      t: () => '',
      generatedContent: resource,
      studentResponses: { 'math-r15': { p1: '12' } },
      mathCheckResults: { 'math-r15': { p1: { checked: true, verdict: 'correct', feedback: 'Great!', score: 100 } } },
      handleCheckMathWork: vi.fn(),
      handleResetMathCheck: vi.fn(),
      handleStudentInput: vi.fn(),
    }));

    // 1. Zoom toolbar ArrowRight / End / Home
    const zoomGroup = host.querySelector('[data-math-zoom]');
    expect(zoomGroup).toBeTruthy();
    const zoomBtns = [...zoomGroup.querySelectorAll('button')];
    expect(zoomBtns).toHaveLength(3);
    zoomBtns[0].focus();
    key(zoomBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(zoomBtns[1]);
    key(zoomBtns[1], 'End');
    expect(document.activeElement).toBe(zoomBtns[2]);
    key(zoomBtns[2], 'Home');
    expect(document.activeElement).toBe(zoomBtns[0]);

    // 2. Diagram frame '+' zooms in and 'Escape' resets to 100%
    const frame = host.querySelector('[data-math-svg-frame="true"]');
    const output = zoomGroup.querySelector('output');
    expect(output.textContent).toBe('100%');
    frame.focus();
    key(frame, '+');
    expect(output.textContent).not.toBe('100%');
    key(frame, 'Escape');
    expect(output.textContent).toBe('100%');

    // 3. Image description <details> Escape collapses back to min-h-11 summary
    const altDetails = host.querySelector('[data-math-graphic-text]');
    expect(altDetails).toBeTruthy();
    const altSummary = altDetails.querySelector('summary');
    expect(altSummary.className).toContain('min-h-11');
    altDetails.open = true;
    altSummary.focus();
    key(altSummary, 'Escape');
    expect(altDetails.open).toBe(false);
    expect(document.activeElement).toBe(altSummary);

    // 4. Solution steps <details> Escape collapses back to summary
    const solDetails = host.querySelector('[data-math-solution-steps="true"]');
    expect(solDetails).toBeTruthy();
    solDetails.open = true;
    const solSummary = solDetails.querySelector('summary');
    solSummary.focus();
    key(solSummary, 'Escape');
    expect(solDetails.open).toBe(false);
    expect(document.activeElement).toBe(solSummary);
  });

  it('LessonPlanView: jump nav Arrow/Home/End, jump moves focus to target section, and overview Escape collapses back to summary', () => {
    const plan = {
      id: 'lp-r15',
      type: 'lesson-plan',
      data: {
        title: 'Water Cycle Lab',
        objectives: ['Model evaporation and condensation.'],
        materialsNeeded: ['Clear cups', 'Warm water'],
        lessonOutline: [{ phase: 'Engage', duration: '10 min', activity: 'Observe steam.' }],
        assessmentIdeas: ['Exit ticket sketch'],
      },
    };
    const { host } = mount(React.createElement(window.AlloModules.LessonPlanView, {
      t: () => '',
      generatedContent: plan,
      isTeacherMode: true,
    }));

    // 1. Jump nav ArrowRight / End / Home
    const jumpNav = host.querySelector('[data-lesson-plan-jump-nav]');
    expect(jumpNav).toBeTruthy();
    const jumpBtns = [...jumpNav.querySelectorAll('[data-lp-jump]')];
    expect(jumpBtns.length).toBeGreaterThanOrEqual(2);
    jumpBtns[0].focus();
    key(jumpBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(jumpBtns[1]);
    key(jumpBtns[1], 'End');
    expect(document.activeElement).toBe(jumpBtns[jumpBtns.length - 1]);
    key(jumpBtns[jumpBtns.length - 1], 'Home');
    expect(document.activeElement).toBe(jumpBtns[0]);

    // 2. Clicking a jump button focuses the target section and scrolls it into view
    const targetId = jumpBtns[1].getAttribute('data-lp-jump');
    const targetEl = document.getElementById(targetId);
    expect(targetEl).toBeTruthy();
    targetEl.scrollIntoView = vi.fn();
    act(() => jumpBtns[1].click());
    expect(document.activeElement).toBe(targetEl);
    expect(targetEl.scrollIntoView).toHaveBeenCalled();

    // 3. Lesson overview <details> Escape collapses back to summary
    const overview = host.querySelector('[data-lesson-overview]');
    expect(overview).toBeTruthy();
    overview.open = true;
    const ovSummary = overview.querySelector('summary');
    ovSummary.focus();
    key(ovSummary, 'Escape');
    expect(overview.open).toBe(false);
    expect(document.activeElement).toBe(ovSummary);
  });

  it('AdventureView: layered Escape on source drawer, rubric & notebook, 44px Cite buttons, and arrow nav on voting method & timer groups', () => {
    const paragraphs = [
      'Paragraph one introduces the river watershed.',
      'Paragraph two explains snowmelt recharge.',
      'Paragraph three describes riparian shade.',
      'Paragraph four tracks summer water temperature.',
      'Paragraph five reports salmon survival data.',
    ].join('\n\n');

    const makeAdvProps = (overrides = {}) => ({
      t: () => '',
      activeView: 'adventure',
      isTeacherMode: true,
      isIndependentMode: false,
      activeSessionCode: 'ROOM1',
      studentProjectSettings: {},
      adventureEffects: {},
      playbackState: { currentIdx: -1 },
      adventureFreeResponseEnabled: true,
      adventureInputMode: 'text',
      sessionData: {
        democracy: { isActive: true, votes: {}, timerEndsAt: Date.now() + 30000 },
      },
      toggleDemocracyMode: vi.fn(),
      p2pAdventureProposals: [
        { id: 'pr1', text: 'Protect the buffer' },
        { id: 'pr2', text: 'Build a weir' },
      ],
      onLaunchP2pBallot: vi.fn(),
      inputText: paragraphs,
      adventureTextInput: '',
      setAdventureTextInput: vi.fn(),
      adventureState: {
        isActive: true,
        isLoading: false,
        isGameOver: false,
        turnCount: 2,
        sourceText: paragraphs,
        rigorConfig: {
          rigorMode: 'standards',
          standardsInput: 'CCSS.ELA-LITERACY.W.8.1',
          dokLevel: 3,
        },
        currentScene: {
          text: 'The council awaits your recommendation.',
          options: ['Protect the buffer', 'Build a weir'],
        },
        history: [
          { type: 'scene', text: 'You arrived at the river bend.' },
          { type: 'choice', text: 'Surveyed the eastern marsh.' },
        ],
      },
      handleAdventureChoice: vi.fn(),
      handleAdventureTextSubmit: vi.fn(),
      handleAdventureReset: vi.fn(),
      renderFormattedText: v => v,
      formatInlineText: v => v,
      formatInteractiveText: v => v,
      splitTextToSentences: s => String(s || '').split(/(?<=[.!?])\s+/).filter(Boolean),
      ErrorBoundary: ({ children }) => children,
      AdventureAmbience: () => null,
      AdventureAudioControls: () => null,
      AdventureShop: () => null,
      AnimatedNumber: ({ value }) => String(value ?? 0),
      ClimaxProgressBar: () => null,
      ConfettiExplosion: () => null,
      InventoryGrid: () => null,
      gradeLevel: '8th Grade',
      ...overrides,
    });
    const { host } = mount(React.createElement(window.AlloModules.AdventureView, makeAdvProps()));

    // 1. Source drawer layered Escape (clears search filter first, then collapses drawer back to summary) + min-h-11 Cite buttons
    const sourceDrawer = host.querySelector('[data-adventure-source-drawer]');
    expect(sourceDrawer).toBeTruthy();
    sourceDrawer.open = true;
    const filterInput = sourceDrawer.querySelector('input[type="search"]');
    expect(filterInput).toBeTruthy();
    setInput(filterInput, 'salmon');
    filterInput.focus();
    key(filterInput, 'Escape');
    expect(filterInput.value).toBe('');
    expect(sourceDrawer.open).toBe(true);
    key(filterInput, 'Escape');
    expect(sourceDrawer.open).toBe(false);
    expect(document.activeElement).toBe(sourceDrawer.querySelector('summary'));

    const citeBtn = [...sourceDrawer.querySelectorAll('button')].find(b => /^Cite /.test(b.textContent.trim()));
    expect(citeBtn).toBeTruthy();
    expect(citeBtn.className).toContain('min-h-11');

    // 2. Grading rubric drawer Escape collapses back to summary
    const rubricDrawer = host.querySelector('[data-adventure-rubric-drawer]');
    expect(rubricDrawer).toBeTruthy();
    rubricDrawer.open = true;
    const rubSummary = rubricDrawer.querySelector('summary');
    rubSummary.focus();
    key(rubSummary, 'Escape');
    expect(rubricDrawer.open).toBe(false);
    expect(document.activeElement).toBe(rubSummary);

    // 3. Journey notebook Escape collapses back to summary
    const notebook = host.querySelector('[data-adventure-notebook]');
    expect(notebook).toBeTruthy();
    act(() => {
      notebook.open = true;
      notebook.dispatchEvent(new Event('toggle'));
    });
    const nbSummary = notebook.querySelector('summary');
    nbSummary.focus();
    key(nbSummary, 'Escape');
    expect(notebook.open).toBe(false);
    expect(document.activeElement).toBe(nbSummary);

    // 4. Choice mode: Voting method & Vote timer groups (min-h-11 + ArrowRight/End/Home)
    const choiceMount = mount(React.createElement(window.AlloModules.AdventureView, makeAdvProps({
      adventureFreeResponseEnabled: false,
    })));
    const voteMethod = choiceMount.host.querySelector('[data-adventure-voting-method="true"]');
    expect(voteMethod).toBeTruthy();
    const vmBtns = [...voteMethod.querySelectorAll('button')];
    expect(vmBtns).toHaveLength(2);
    vmBtns.forEach(b => expect(b.className).toContain('min-h-11'));
    vmBtns[0].focus();
    key(vmBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(vmBtns[1]);
    key(vmBtns[1], 'Home');
    expect(document.activeElement).toBe(vmBtns[0]);

    const timerGroup = choiceMount.host.querySelector('[data-adventure-vote-timer-group="true"]');
    expect(timerGroup).toBeTruthy();
    const tmBtns = [...timerGroup.querySelectorAll('button')];
    expect(tmBtns.length).toBeGreaterThanOrEqual(3);
    tmBtns.forEach(b => expect(b.className).toContain('min-h-11'));
    tmBtns[0].focus();
    key(tmBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(tmBtns[1]);
    key(tmBtns[1], 'End');
    expect(document.activeElement).toBe(tmBtns[tmBtns.length - 1]);
  });
});
