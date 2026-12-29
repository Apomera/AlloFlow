// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import path from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const modulesDir = path.resolve(ROOT, 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let LiveLessonRunPanel;
let LessonWalkthroughStageBar;
let LessonTeachingScriptView;
let LaunchPad;
let root;
let host;

beforeAll(() => {
  React = require(path.resolve(modulesDir, 'react'));
  ReactDOMClient = require(path.resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(path.resolve(modulesDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ currentUiLanguage: 'English' });
  loadAlloModule('resource_content_fingerprint_module.js');
  loadAlloModule('lesson_teaching_script_module.js');
  loadAlloModule('view_live_lesson_run_module.js');
  loadAlloModule('view_lesson_teaching_script_module.js');
  loadAlloModule('view_launch_pad_module.js');
  LiveLessonRunPanel = window.AlloModules.LiveLessonRun.LiveLessonRunPanel;
  LessonWalkthroughStageBar = window.AlloModules.LiveLessonRun.LessonWalkthroughStageBar;
  LessonTeachingScriptView = window.AlloModules.LessonTeachingScriptView;
  LaunchPad = window.AlloModules.LaunchPadView;
});

afterEach(async () => {
  if (root) {
    await act(async () => { root.unmount(); });
    root = null;
  }
  if (host) { host.remove(); host = null; }
  document.documentElement.removeAttribute('dir');
  window.__alloFocusTrapStack = [];
  window.__alloScrollLockState = { count: 0, prev: '', overflow: '' };
  window.__alloHtmlScrollLockState = { count: 0, prev: '' };
  vi.restoreAllMocks();
});

describe('Round 21 — Live Lesson Run, Teaching Script & Launch Pad Accessibility', () => {
  it('LiveLessonRunPanel & LessonWalkthroughStageBar support step-filter ArrowDown/clear-focus, layered Escape, RTL walkthrough arrows, and 44px stop target', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);

    const steps = Array.from({ length: 6 }, (_, i) => ({
      id: `step-${i + 1}`,
      type: 'reading',
      title: `Lesson Step ${i + 1}`,
    }));
    const onPrev = vi.fn();
    const onNext = vi.fn();
    const onExit = vi.fn();
    const onStopBg = vi.fn();
    const outerEscape = vi.fn();

    await act(async () => {
      root.render(
        React.createElement('div', { onKeyDown: (e) => { if (e.key === 'Escape') outerEscape(); } },
          React.createElement(LiveLessonRunPanel, {
            history: steps,
            getStudentSafeResources: (h) => h,
            currentItemId: 'step-1',
            currentResourceId: 'step-1',
            sessionMode: 'sync',
            groups: {},
            roster: {},
            getTitle: (item) => item.title,
            onOpenResource: vi.fn(),
            onSendToGroup: vi.fn(),
            onSendToStudent: vi.fn(),
            onSendToStudents: vi.fn(),
            onReleaseStudentResources: vi.fn(),
            onChangePresenterCue: vi.fn(),
            onLaunchPreparedInteraction: vi.fn(),
            t: () => '',
          }),
          React.createElement(LessonWalkthroughStageBar, {
            steps,
            currentIndex: 1,
            onPrev,
            onNext,
            onExit,
            onChangePresenterCue: vi.fn(),
            alloVoiceActive: true,
            onVoiceQuickCommand: vi.fn(),
            backgroundBuildProgress: { running: true, completedCount: 1, totalCount: 3 },
            onStopBackgroundBuild: onStopBg,
            t: () => '',
          })
        )
      );
      await Promise.resolve();
    });

    // 1. LiveLessonRunPanel step filter: ArrowDown -> select, Escape -> clears without bubbling, Clear button -> focuses filter
    const stepFilter = host.querySelector('[data-live-lesson-step-filter="true"]');
    const stepSelect = host.querySelector('select[data-help-key="live_lesson_step_controls"]');
    expect(stepFilter).toBeTruthy();
    expect(stepSelect).toBeTruthy();
    stepFilter.focus();
    await act(async () => {
      stepFilter.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    });
    expect(document.activeElement).toBe(stepSelect);

    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    await act(async () => {
      setter.call(stepFilter, 'Step 3');
      stepFilter.dispatchEvent(new Event('input', { bubbles: true }));
    });
    stepFilter.focus();
    await act(async () => {
      stepFilter.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(stepFilter.value).toBe('');
    expect(outerEscape).not.toHaveBeenCalled();

    await act(async () => {
      setter.call(stepFilter, 'Step 4');
      stepFilter.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const clearBtn = host.querySelector('[data-live-lesson-step-filter-clear="true"]');
    expect(clearBtn).toBeTruthy();
    clearBtn.focus();
    await act(async () => { clearBtn.click(); });
    expect(stepFilter.value).toBe('');
    expect(document.activeElement).toBe(stepFilter);

    // 2. LiveLessonRunPanel open <details> collapses on Escape and focuses <summary>
    const runDetails = host.querySelector('[data-live-lesson-run] details');
    expect(runDetails).toBeTruthy();
    const runSummary = runDetails.querySelector(':scope > summary');
    runDetails.open = true;
    runSummary.focus();
    await act(async () => {
      runSummary.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(runDetails.open).toBe(false);
    expect(document.activeElement).toBe(runSummary);
    expect(outerEscape).not.toHaveBeenCalled();

    // 3. LessonWalkthroughStageBar: 44px stop bg target + RTL arrows + quick-chips arrow isolation + Cue Escape layering
    const stopBgBtn = host.querySelector('[data-walkthrough-stop-bg="true"]');
    expect(stopBgBtn.className).toContain('min-h-11');

    document.documentElement.dir = 'rtl';
    host.querySelector('[data-lesson-walkthrough-bar="true"]').focus();
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    });
    expect(onNext).toHaveBeenCalledTimes(1);
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(onPrev).toHaveBeenCalledTimes(1);

    // Quick chips arrow nav should move focus across chips WITHOUT triggering onNext/onPrev
    const quickChips = Array.from(host.querySelectorAll('[data-walkthrough-quick-chips="true"] button'));
    expect(quickChips.length).toBeGreaterThanOrEqual(3);
    quickChips[0].focus();
    await act(async () => {
      quickChips[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    });
    expect(document.activeElement).toBe(quickChips[1]);
    expect(onNext).toHaveBeenCalledTimes(1);
    document.documentElement.removeAttribute('dir');

    // Open cue editor, focus inside cue input, press Escape -> closes cue editor & focuses toggle (not onExit!)
    const cueToggle = host.querySelector('[data-walkthrough-cue-toggle="true"]');
    await act(async () => { cueToggle.click(); });
    const cueInput = host.querySelector('[data-walkthrough-cue-editor="true"] input');
    expect(cueInput).toBeTruthy();
    cueInput.focus();
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await Promise.resolve();
    });
    expect(host.querySelector('[data-walkthrough-cue-editor="true"]')).toBeNull();
    expect(document.activeElement).toBe(cueToggle);
    expect(onExit).not.toHaveBeenCalled();

    // Second Escape now exits walkthrough
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it('LessonTeachingScriptView & LessonSpokenDirections restore pacing focus, layer nested details Escape, and isolate toolbar arrows', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);

    const scriptVersion = {
      id: 'script-r21',
      schemaVersion: 2,
      scope: 'segment',
      title: 'Fractions Script',
      createdAt: '2026-09-04T12:00:00.000Z',
      durationMinutes: 10,
      researchStatus: 'retrieved',
      warnings: [],
      inputSnapshot: { settings: { grade: '4th Grade', subject: 'mathematics', topic: 'Fractions', goal: 'Compare' }, materialIds: ['m1'], materialTitles: [] },
      sources: [{
        id: 'src-1',
        title: 'IES Guide',
        url: 'https://ies.ed.gov/guide',
        scope: 'Grades K-8',
        evidenceLevel: 'Moderate',
        retrievedAt: '2026-09-04',
        recommendations: [{ id: 'rec-1', text: 'Use number lines.' }],
      }],
      steps: [
        { id: 's1', title: 'Warmup', minutes: 5, phase: 'hook', teacherSays: 'Look at the number line and place one half carefully with your partner.', studentDoes: 'Discuss', checkQuestion: 'Where is half?', possibleResponse: 'Middle', ifStruggling: 'Fold strip', ifReady: 'Compare 3/4', resourceIds: ['m1'], recommendationIds: ['rec-1'] },
        { id: 's2', title: 'Practice', minutes: 5, phase: 'directInstruction', teacherSays: 'Now compare one half and three fourths using equal wholes on the chart.', studentDoes: 'Compare', checkQuestion: 'Which is larger?', possibleResponse: '3/4', ifStruggling: 'Use bars', ifReady: 'Explain why', resourceIds: ['m1'], recommendationIds: ['rec-1'] },
      ],
    };

    await act(async () => {
      root.render(React.createElement(LessonTeachingScriptView, {
        generatedContent: { id: 'plan-r21', type: 'lesson-plan', data: { essentialQuestion: 'Fractions?', objectives: ['Compare'], teachingScripts: [scriptVersion] } },
        history: [{ id: 'm1', type: 'source', title: 'Fraction cards', data: { text: 'Halves and fourths' } }],
        isTeacherMode: true,
        isParentMode: false,
        isIndependentMode: false,
        t: () => '',
        capabilities: { canGenerate: true, canResearch: true },
        defaultSettings: { grade: '4th Grade', gradeSource: 'plan', subject: 'mathematics', subjectDetected: true, topic: 'Fractions', language: 'English', standard: '', phases: ['directInstruction'], suggestedDuration: { segment: 10, lesson: 40 } },
        onGenerateTeachingScript: vi.fn(),
        onCancelTeachingScript: vi.fn(),
        onUpdateTeachingScript: vi.fn(),
        onOpenTeachingMaterial: vi.fn(),
      }));
    });

    // Expand Teaching Script panel
    const expandBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('Teaching script'));
    await act(async () => { expandBtn.click(); });

    // 1. Mark step 1 done, then click Reset pacing -> focus restores to [data-script-step-done="0"]
    const step0Done = host.querySelector('[data-script-step-done="0"]');
    expect(step0Done).toBeTruthy();
    await act(async () => { step0Done.click(); });
    const resetPacingBtn = host.querySelector('[data-script-delivery-reset="true"]');
    expect(resetPacingBtn).toBeTruthy();
    resetPacingBtn.focus();
    await act(async () => {
      resetPacingBtn.click();
      await new Promise(r => setTimeout(r, 10));
    });
    expect(host.querySelector('[data-script-delivery-reset="true"]')).toBeNull();
    expect(document.activeElement).toBe(host.querySelector('[data-script-step-done="0"]'));

    // 2. Nested <details> Escape inside [data-script-sources]
    const outerSources = host.querySelector('details[data-script-sources]');
    const innerAbout = outerSources.querySelector('details');
    expect(outerSources).toBeTruthy();
    expect(innerAbout).toBeTruthy();
    outerSources.open = true;
    innerAbout.open = true;
    const innerSummary = innerAbout.querySelector(':scope > summary');
    const outerSummary = outerSources.querySelector(':scope > summary');
    innerSummary.focus();
    await act(async () => {
      innerSummary.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(innerAbout.open).toBe(false);
    expect(outerSources.open).toBe(true);
    expect(document.activeElement).toBe(innerSummary);

    await act(async () => {
      innerSummary.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(outerSources.open).toBe(false);
    expect(document.activeElement).toBe(outerSummary);

    // 3. Spoken directions dialog: toolbar arrow nav doesn't change step; Export <details> layers Escape before closing
    const spokenBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.trim() === 'Spoken directions');
    await act(async () => { spokenBtn.click(); });
    const spokenDialog = host.querySelector('dialog[data-spoken-directions]');
    expect(spokenDialog).toBeTruthy();
    expect(spokenDialog.textContent).toContain('1 / 2');

    const toolbarBtns = Array.from(spokenDialog.querySelectorAll('[data-spoken-toolbar="true"] button'));
    expect(toolbarBtns.length).toBeGreaterThanOrEqual(2);
    toolbarBtns[0].focus();
    await act(async () => {
      toolbarBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(document.activeElement).toBe(toolbarBtns[1]);
    expect(spokenDialog.textContent).toContain('1 / 2'); // did NOT jump to step 2!

    const exportDetails = spokenDialog.querySelector('details');
    const exportSummary = exportDetails.querySelector(':scope > summary');
    exportDetails.open = true;
    exportSummary.focus();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(exportDetails.open).toBe(false);
    expect(document.activeElement).toBe(exportSummary);
    expect(host.querySelector('dialog[data-spoken-directions]')).toBeTruthy();

    // Second Escape closes Spoken directions dialog
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(host.querySelector('dialog[data-spoken-directions]')).toBeNull();
  });

  it('LaunchPad supports RTL utility-bar arrows, layered Student code Escape, and Voice disclosure Escape + skip focus restore', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);

    function LpHarness() {
      const [micDismissed, setMicDismissed] = React.useState(false);
      return React.createElement(LaunchPad, {
        t: (k) => k,
        APP_CONFIG: {},
        currentUiLanguage: 'English',
        onChangeLanguage: vi.fn(),
        onChooseRole: vi.fn(),
        enableVoiceAccess: vi.fn(),
        micBannerDismissed: micDismissed,
        setMicBannerDismissed: setMicDismissed,
        _isCanvasEnv: false,
      });
    }

    await act(async () => {
      root.render(React.createElement(LpHarness));
      await Promise.resolve();
    });

    // 1. RTL arrow nav on .lp-utility-bar
    document.documentElement.dir = 'rtl';
    const utilBtns = Array.from(host.querySelectorAll('.lp-utility-bar > button:not([disabled]), .lp-utility-bar .lp-lang-trigger:not([disabled])'));
    expect(utilBtns.length).toBeGreaterThanOrEqual(2);
    utilBtns[0].focus();
    await act(async () => {
      utilBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    });
    expect(document.activeElement).toBe(utilBtns[1]);
    document.documentElement.removeAttribute('dir');

    // 2. Student Join panel layered Escape: clears code first, closes panel second & focuses Student card
    const studentDoor = host.querySelector('[data-pathway="student"]');
    await act(async () => { studentDoor.click(); });
    const codeInput = host.querySelector('#launch-pad-class-code');
    expect(codeInput).toBeTruthy();
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    await act(async () => {
      setter.call(codeInput, 'AB12');
      codeInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    codeInput.focus();
    await act(async () => {
      codeInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(codeInput.value).toBe('');
    expect(host.querySelector('#launch-pad-student-panel')).toBeTruthy();

    await act(async () => {
      codeInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(host.querySelector('#launch-pad-student-panel')).toBeNull();
    expect(document.activeElement).toBe(studentDoor);

    // 3. Voice disclosure: Skip Voice Access setup keeps focus inside disclosure; Escape closes disclosure & focuses summary
    const voiceDetails = host.querySelector('details.lp-voice-disclosure');
    const voiceSummary = voiceDetails.querySelector(':scope > summary');
    voiceDetails.open = true;
    const skipBtn = voiceDetails.querySelector('button[aria-label="Skip Voice Access setup"]');
    expect(skipBtn).toBeTruthy();
    skipBtn.focus();
    await act(async () => {
      skipBtn.click();
      await Promise.resolve();
    });
    expect(voiceDetails.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(document.body);

    await act(async () => {
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(voiceDetails.open).toBe(false);
    expect(document.activeElement).toBe(voiceSummary);
  });
});
