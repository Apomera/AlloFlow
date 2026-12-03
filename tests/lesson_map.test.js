import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, act, host, root, Mod;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_lesson_map_module.js');
  Mod = {
    LessonMapView: window.AlloModules.LessonMapView,
    LessonMapRail: window.AlloModules.LessonMapRail,
    parseLessonMapIntent: window.AlloModules.parseLessonMapIntent,
  };
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
  delete window.AlloDictationButton;
});

function mount(Component, props = {}) {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => {
    root.render(React.createElement(Component, props));
  });
  return host;
}

describe('parseLessonMapIntent', () => {
  it('parses fenced JSON, normalizes grade shorthand, and filters valid boxes', () => {
    const raw = '```json\n{"branch":"lesson","sourceMode":"write_ai","topic":"The Water Cycle","gradeLevel":"5","language":"Spanish","interests":["soccer"],"textFormat":"Narrative","buildMode":"pack","boxes":["simplified","glossary","quiz","bogus"],"summary":"Ready to build a 5th grade Water Cycle pack."}\n```';
    const parsed = Mod.parseLessonMapIntent(raw);
    expect(parsed).toMatchObject({
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'The Water Cycle',
      gradeLevel: '5th Grade',
      language: 'Spanish',
      interests: ['soccer'],
      textFormat: 'Narrative',
      buildMode: 'pack',
      boxes: ['simplified', 'glossary', 'quiz'],
    });
  });

  it('normalizes kindergarten and grabs standalone tool intents safely', () => {
    const parsed = Mod.parseLessonMapIntent({
      branch: 'grab',
      gradeLevel: 'K',
      grabTool: 'glossary',
      grabPrompt: 'sun, moon, star',
      summary: 'Make a Kindergarten vocabulary list.'
    });
    expect(parsed.branch).toBe('grab');
    expect(parsed.gradeLevel).toBe('Kindergarten');
    expect(parsed.grabTool).toBe('glossary');
    expect(parsed.grabPrompt).toBe('sun, moon, star');
  });

  it('returns null for malformed input', () => {
    expect(Mod.parseLessonMapIntent('not json at all')).toBeNull();
    expect(Mod.parseLessonMapIntent(null)).toBeNull();
    expect(Mod.parseLessonMapIntent([])).toBeNull();
  });

  it('normalizes natural-language box aliases from AlloBot safely', () => {
    const parsed = Mod.parseLessonMapIntent({
      branch: 'lesson',
      boxes: ['adapted reading', 'vocab', 'comprehension', 'writing scaffolds', 'study guide'],
      grabTool: 'math fluency',
    });
    expect(parsed.boxes).toEqual(['simplified', 'glossary', 'quiz', 'sentence-frames', 'faq']);
    expect(parsed.grabTool).toBe('math-fluency-probe');
  });
});

describe('LessonMapView progressive disclosure, Grab-and-Go, Packets, and AlloBot', () => {
  it('shows all 3 upfront doors and hides Step 2 & Step 3 until material exists', () => {
    const setInputText = vi.fn();
    mount(Mod.LessonMapView, {
      inputText: '',
      setInputText,
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-branch="lesson"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-branch="grab"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-branch="packets"]')).toBeTruthy();

    act(() => host.querySelector('[data-lesson-map-branch="lesson"]').click());
    expect(host.querySelector('[data-lesson-map-step="1"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-step="2"]')).toBeNull();
    expect(host.querySelector('[data-lesson-map-step="3"]')).toBeNull();

    // Clicking "Try a sample passage" populates real inputText
    act(() => host.querySelector('[data-lesson-map-sample]').click());
    expect(setInputText).toHaveBeenCalledWith(expect.stringContaining('Photosynthesis'));
  });

  it('reveals Step 2 (with More options collapsed) and Step 3 once material is ready', () => {
    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis is the process plants use to turn sunlight into food.',
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-step="2"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-more-tune-panel]')).toBeNull();
    expect(host.querySelector('[data-lesson-map-step="3"]')).toBeTruthy();

    act(() => host.querySelector('[data-lesson-map-more-tune]').click());
    expect(host.querySelector('[data-lesson-map-more-tune-panel]')).toBeTruthy();
  });

  it('supports Grab-and-Go Glossary from a word list and seeds lesson context for chaining', async () => {
    const setInputText = vi.fn();
    const setSourceTopic = vi.fn();
    const handleGenerate = vi.fn(async () => {});
    const onOpenViewer = vi.fn();

    mount(Mod.LessonMapView, {
      inputText: '',
      setInputText,
      setSourceTopic,
      handleGenerate,
      onOpenViewer,
      aiTextAvailable: true,
    });

    act(() => host.querySelector('[data-lesson-map-branch="grab"]').click());
    const textarea = host.querySelector('#lesson-map-grab-input');
    expect(textarea).toBeTruthy();
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(textarea, 'chlorophyll, stomata, glucose');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      host.querySelector('[data-lesson-map-grab-run]').click();
    });

    expect(handleGenerate).toHaveBeenCalledWith(
      'glossary',
      null,
      false,
      'chlorophyll, stomata, glucose',
      {
        rethrowErrors: true,
        seed: { kind: 'word-list', terms: ['chlorophyll', 'stomata', 'glucose'], termLanguage: 'English' }
      }
    );
    expect(handleGenerate.mock.calls[0][3]).not.toMatch(/Vocabulary focus/i);
    expect(setSourceTopic).toHaveBeenCalledWith('chlorophyll, stomata, glucose');
    expect(setInputText).toHaveBeenCalledWith('chlorophyll, stomata, glucose');
    expect(onOpenViewer).toHaveBeenCalledOnce();
  });

  it('fills Grab-and-Go prompt in one click with Try an example and keeps user on map if generation fails', async () => {
    const handleGenerate = vi.fn(async () => { throw new Error('network error'); });
    const onOpenViewer = vi.fn();
    mount(Mod.LessonMapView, {
      inputText: '',
      handleGenerate,
      onOpenViewer,
      aiTextAvailable: true,
    });
    act(() => host.querySelector('[data-lesson-map-branch="grab"]').click());
    act(() => host.querySelector('[data-lesson-map-grab-example]').click());
    expect(host.querySelector('#lesson-map-grab-input').value).toContain('photosynthesis');

    await act(async () => {
      host.querySelector('[data-lesson-map-grab-run]').click();
    });
    expect(onOpenViewer).not.toHaveBeenCalled();
  });

  it('highlights the next recommended box and shows Retry failed when a pack item fails', async () => {
    const handleGenerate = vi.fn(async (type) => {
      if (type === 'quiz') throw new Error('rate limit');
    });
    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis is the process plants use to turn sunlight into food.',
      handleGenerate,
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-box="simplified"] [data-lesson-map-next-cue]')).toBeTruthy();

    act(() => host.querySelector('[data-lesson-map-mode="pack"]').click());
    await act(async () => {
      host.querySelector('[data-lesson-map-build-pack]').click();
    });
    expect(host.textContent).toContain('1 box(es) did not finish: quiz');
    expect(host.textContent).toContain('Retry failed');
  });

  it('opens the upfront Offline Packets branch without needing source text', () => {
    const onOpenWordSounds = vi.fn();
    const onLaunchMathFluency = vi.fn();
    mount(Mod.LessonMapView, {
      inputText: '',
      onOpenWordSounds,
      onLaunchMathFluency,
      aiTextAvailable: false,
    });

    act(() => host.querySelector('[data-lesson-map-branch="packets"]').click());
    expect(host.querySelector('[data-lesson-map-packets]')).toBeTruthy();
    act(() => host.querySelector('[data-lesson-map-packet="word-sounds"]').click());
    act(() => host.querySelector('[data-lesson-map-packet="math-fluency"]').click());
    expect(onOpenWordSounds).toHaveBeenCalledOnce();
    expect(onLaunchMathFluency).toHaveBeenCalledOnce();
  });

  it('renders dictation in AlloBot bar, previews plan without auto-running, and applies on confirmation', async () => {
    window.AlloDictationButton = ({ onTranscript, label }) => React.createElement(
      'button',
      { type: 'button', 'data-mock-dictate': 'true', onClick: () => onTranscript('water cycle in Spanish') },
      label
    );
    const setGradeLevel = vi.fn();
    const setLeveledTextLanguage = vi.fn();
    const setSourceTopic = vi.fn();
    const handleGenerate = vi.fn(async () => {});
    const callGemini = vi.fn(async () => JSON.stringify({
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'Water cycle',
      gradeLevel: '5th Grade',
      language: 'Spanish',
      interests: ['soccer'],
      buildMode: 'pack',
      boxes: ['simplified', 'glossary'],
      summary: 'Set 5th Grade Spanish lesson on the Water cycle.'
    }));

    mount(Mod.LessonMapView, {
      inputText: '',
      callGemini,
      setGradeLevel,
      setLeveledTextLanguage,
      setSourceTopic,
      handleGenerate,
      aiTextAvailable: true,
    });

    // Dictate into AlloBot input
    const micBtn = host.querySelector('[data-mock-dictate="true"]');
    expect(micBtn).toBeTruthy();
    act(() => micBtn.click());
    expect(host.querySelector('#lesson-map-bot-input').value).toContain('water cycle in Spanish');

    // Ask AlloBot to preview plan — MUST NOT run handleGenerate or mutate state yet!
    await act(async () => {
      host.querySelector('[data-lesson-map-bot-submit]').click();
    });
    expect(host.querySelector('[data-lesson-map-bot-preview]')).toBeTruthy();
    expect(setGradeLevel).not.toHaveBeenCalled();
    expect(handleGenerate).not.toHaveBeenCalled();

    // Teacher can toggle boxes right inside the preview before applying
    const quizToggle = host.querySelector('[data-lesson-map-bot-box-toggle="quiz"]');
    expect(quizToggle).toBeTruthy();
    expect(quizToggle.getAttribute('aria-pressed')).toBe('false');
    act(() => quizToggle.click());
    expect(quizToggle.getAttribute('aria-pressed')).toBe('true');

    // Teacher confirms "Apply to boxes (let me tweak first)"
    await act(async () => {
      host.querySelector('[data-lesson-map-bot-apply]').click();
    });
    expect(setGradeLevel).toHaveBeenCalledWith('5th Grade');
    expect(setLeveledTextLanguage).toHaveBeenCalledWith('Spanish');
    expect(setSourceTopic).toHaveBeenCalledWith('Water cycle');
    expect(handleGenerate).not.toHaveBeenCalled();
  });

  it('supports clicking AlloBot starter prompt chips, source text peek, and safe two-click material clear', () => {
    const setInputText = vi.fn();
    const setSourceTopic = vi.fn();
    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis is the process plants use to turn sunlight into food.',
      setInputText,
      setSourceTopic,
      callGemini: vi.fn(),
      aiTextAvailable: true,
    });

    // Click an AlloBot starter prompt chip to fill input without auto-running
    const chip = host.querySelector('[data-lesson-map-bot-prompt-chip="0"]');
    expect(chip).toBeTruthy();
    act(() => chip.click());
    expect(host.querySelector('#lesson-map-bot-input').value).toContain('water cycle');

    // Peek at full source text inline
    expect(host.querySelector('[data-lesson-map-source-peek]')).toBeNull();
    act(() => host.querySelector('[data-lesson-map-peek-source]').click());
    expect(host.querySelector('[data-lesson-map-source-peek]').textContent).toContain('Photosynthesis');

    // Safe two-click clear (no window.confirm)
    act(() => host.querySelector('[data-lesson-map-clear-source]').click());
    expect(setInputText).not.toHaveBeenCalled();
    act(() => host.querySelector('[data-lesson-map-clear-confirm]').click());
    expect(setInputText).toHaveBeenCalledWith('');
    expect(setSourceTopic).toHaveBeenCalledWith('');
  });

  it('hides AlloBot, disables Write with AI, and shows inline Connect AI hint in Step 3 when AI is unavailable', () => {
    const onOpenAiSettings = vi.fn();
    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis is the process plants use to turn sunlight into food.',
      callGemini: vi.fn(),
      onOpenAiSettings,
      aiTextAvailable: false,
    });
    expect(host.querySelector('[data-lesson-map-allobot]')).toBeNull();
    const step3Hint = host.querySelector('[data-lesson-map-step3-ai-hint]');
    expect(step3Hint).toBeTruthy();
    act(() => step3Hint.querySelector('[data-lesson-map-connect-ai]').click());
    expect(onOpenAiSettings).toHaveBeenCalledOnce();
    act(() => host.querySelector('[data-lesson-map-edit-source]').click());
    expect(host.querySelector('[data-lesson-map-source="write_ai"]').disabled).toBe(true);
    expect(host.querySelector('[data-lesson-map-source="paste"]').disabled).toBe(false);
  });

  it('tunes boxes for Family mode and hides teacher-only Teach Live', () => {
    mount(Mod.LessonMapView, {
      isParentMode: true,
      inputText: 'Photosynthesis is the process plants use to turn sunlight into food.',
      history: [{ id: 's1', type: 'simplified', title: 'Simpler Reading' }],
      setShowSessionStartOptions: vi.fn(),
      aiTextAvailable: true,
    });
    expect(host.textContent).toContain('Simpler Reading');
    expect(host.textContent).not.toContain('Teach Live');
    expect(host.textContent).not.toContain('Lesson Plan');
  });

  it('shows a cross-door Built shelf with Print/Share and Grow-to-Lesson + 1-click Expand into reading passage for Grab & Go seeds', () => {
    const handleRestoreView = vi.fn();
    const onOpenViewer = vi.fn();
    const openExportPreview = vi.fn();
    const handleGenerateSource = vi.fn();
    const glossaryItem = { id: 'g1', type: 'glossary', title: 'Photosynthesis Glossary' };

    mount(Mod.LessonMapView, {
      inputText: 'Vocabulary focus (5th Grade): photosynthesis, chlorophyll, stomata',
      sourceTopic: 'photosynthesis, chlorophyll, stomata',
      gradeLevel: '5th Grade',
      history: [glossaryItem],
      handleRestoreView,
      onOpenViewer,
      openExportPreview,
      handleGenerateSource,
      aiTextAvailable: true,
    });

    // Switch to Grab & Go — cross-door Built shelf stays visible with chip, Grow link, and Print/Share
    act(() => host.querySelector('[data-lesson-map-branch="grab"]').click());
    expect(host.querySelector('[data-lesson-map-built-shelf]')).toBeTruthy();

    act(() => host.querySelector('[data-lesson-map-shelf-open="glossary"]').click());
    expect(handleRestoreView).toHaveBeenCalledWith(glossaryItem);
    expect(onOpenViewer).toHaveBeenCalledOnce();

    act(() => host.querySelector('[data-lesson-map-shelf-deliver]').click());
    expect(openExportPreview).toHaveBeenCalledWith('print');

    // Click Grow into Connected Lesson -> Step 1 offers 1-click Expand into reading passage for the Grab & Go seed
    act(() => host.querySelector('[data-lesson-map-grow-lesson]').click());
    expect(host.querySelector('[data-lesson-map-connected]')).toBeTruthy();
    const expandBtn = host.querySelector('[data-lesson-map-expand-seed]');
    expect(expandBtn).toBeTruthy();
    act(() => expandBtn.click());
    expect(handleGenerateSource).toHaveBeenCalledWith(
      expect.objectContaining({ topic: 'photosynthesis, chlorophyll, stomata', grade: '5th Grade', replaceConfirmed: true }),
      false
    );
  });
});

describe('LessonMapRail seamless back-and-forth navigation', () => {
  it('shows back to map, ready resource chips, next + step, and Full Workspace switch', () => {
    const onBackToMap = vi.fn();
    const onOpenResource = vi.fn();
    const onGenerateNext = vi.fn();
    const onExitToFullWorkspace = vi.fn();
    const onOpenTeachLive = vi.fn();
    const item = { id: 'r1', type: 'simplified', title: 'Adapted Reading' };
    const mathItem = { id: 'm1', type: 'math-fluency-probe', title: '⏱️ Math Fluency · 5th Grade' };

    mount(Mod.LessonMapRail, {
      history: [item, mathItem],
      activeResourceId: 'r1',
      onBackToMap,
      onOpenResource,
      onGenerateNext,
      onOpenTeachLive,
      onExitToFullWorkspace,
      aiTextAvailable: true,
    });

    act(() => host.querySelector('[data-lesson-map-rail-live]').click());
    expect(onOpenTeachLive).toHaveBeenCalledOnce();

    act(() => host.querySelector('[data-lesson-map-back]').click());
    expect(onBackToMap).toHaveBeenCalledOnce();

    act(() => host.querySelector('[data-lesson-map-rail-item="simplified"]').click());
    expect(onOpenResource).toHaveBeenCalledWith(item);

    act(() => host.querySelector('[data-lesson-map-rail-item="math-fluency-probe"]').click());
    expect(onOpenResource).toHaveBeenCalledWith(mathItem);

    act(() => host.querySelector('[data-lesson-map-rail-next="glossary"]').click());
    expect(onGenerateNext).toHaveBeenCalledWith('glossary');

    // Open "+ More" picker on rail and choose another unbuilt box directly
    act(() => host.querySelector('[data-lesson-map-rail-more]').click());
    expect(host.querySelector('[data-lesson-map-rail-more-menu]')).toBeTruthy();
    act(() => host.querySelector('[data-lesson-map-rail-pick="quiz"]').click());
    expect(onGenerateNext).toHaveBeenCalledWith('quiz');
    expect(host.querySelector('[data-lesson-map-rail-more-menu]')).toBeNull();

    act(() => host.querySelector('[data-lesson-map-rail-full]').click());
    expect(onExitToFullWorkspace).toHaveBeenCalledOnce();
  });

  it('supports instant Tool Finder routing, role-tuned Pack Recipes, Grab & Go multi-templates, and Step 3 progress bar', () => {
    const onExitToFullWorkspace = vi.fn();
    const onOpenWordSounds = vi.fn();
    const setShowSessionStartOptions = vi.fn();
    const props = {
      inputText: 'Photosynthesis lets plants convert sunlight into glucose and oxygen.',
      history: [{ id: 'r1', type: 'simplified', title: 'Adapted Reading' }],
      onExitToFullWorkspace,
      onOpenWordSounds,
      setShowSessionStartOptions,
      aiTextAvailable: true,
    };
    mount(Mod.LessonMapView, props);

    // 1. Step 3 progressbar reflects builtCount / total and recipes switch cleanly to pack mode
    const bar = host.querySelector('[role="progressbar"]');
    expect(bar).toBeTruthy();
    expect(bar.getAttribute('aria-valuenow')).toBe('1');
    expect(host.querySelector('[data-lesson-map-recipe="quick-trio"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-recipe="full-udl"]')).toBeTruthy();
    act(() => host.querySelector('[data-lesson-map-recipe="read-write"]').click());
    expect(host.querySelector('[data-lesson-map-mode="pack"]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-lesson-map-build-pack]').textContent).toContain('Build 3 Selected');

    // 2. Step 4 shows connected summary & Direct P2P Teach Live button
    act(() => host.querySelector('[data-lesson-map-step4-live]').click());
    expect(setShowSessionStartOptions).toHaveBeenCalledWith(true);

    // 3. Instant Tool Finder routes to Offline Packet, Grab & Go, and Full Workspace
    const finder = host.querySelector('[data-lesson-map-tool-finder-input]');
    expect(finder).toBeTruthy();
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(finder, 'phonics');
      finder.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => host.querySelector('[data-lesson-map-finder-pick="pkt:word-sounds"]').click());
    expect(onOpenWordSounds).toHaveBeenCalledOnce();

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(finder, 'rubric');
      finder.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => host.querySelector('[data-lesson-map-finder-pick="act:full-workspace"]').click());
    expect(onExitToFullWorkspace).toHaveBeenCalledOnce();

    // 4. Grab & Go subject-specific starter templates populate input in 1 click
    act(() => host.querySelector('[data-lesson-map-branch="grab"]').click());
    const tplBtn = host.querySelector('[data-lesson-map-grab-template="1"]');
    expect(tplBtn).toBeTruthy();
    act(() => tplBtn.click());
    expect(host.querySelector('#lesson-map-grab-input').value).toContain('numerator');
  });

  it('tunes Lesson Map Pack Recipes specifically for Family and Independent Learner roles', () => {
    mount(Mod.LessonMapView, {
      isParentMode: true,
      inputText: 'Bees carry pollen between flowers so plants can grow seeds.',
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-recipe="story-night"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-recipe="read-check"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-recipe="full-udl"]')).toBeNull();

    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapView, {
      isIndependentMode: true,
      inputText: 'Spaced repetition strengthens long-term memory recall.',
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-recipe="study-sprint"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-recipe="deep-review"]')).toBeTruthy();
  });

  it('supports keyboard Tool Finder navigation + recents, Step 2 +/-2 grade chips, Step 3 multi-version switcher + coach strip, Grab & Go term counter + chaining, and rail version counts', async () => {
    localStorage.clear();
    const setGradeLevel = vi.fn();
    const handleRestoreView = vi.fn();
    const onOpenViewer = vi.fn();
    const handleGenerate = vi.fn(async () => {});
    const onOpenWordSounds = vi.fn();

    const v1 = { id: 'sim-3', type: 'simplified', title: 'Reading (3rd)', gradeLevel: '3rd Grade', language: 'Spanish' };
    const v2 = { id: 'sim-5', type: 'simplified', title: 'Reading (5th)', gradeLevel: '5th Grade', language: 'English' };

    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis lets plants turn sunlight into food and oxygen.',
      gradeLevel: '5th Grade',
      setGradeLevel,
      history: [v1, v2],
      handleRestoreView,
      onOpenViewer,
      handleGenerate,
      onOpenWordSounds,
      aiTextAvailable: true,
    });

    // 1. Step 2 +/-2 grade quick-differentiation chips (3rd Grade & 7th Grade around 5th Grade)
    expect(host.querySelector('[data-lesson-map-grade-chip="3rd Grade"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-grade-chip="7th Grade"]')).toBeTruthy();
    act(() => host.querySelector('[data-lesson-map-grade-chip="3rd Grade"]').click());
    expect(setGradeLevel).toHaveBeenCalledWith('3rd Grade');

    // 2. Step 3 multi-version badge & direct version chips + Smart Next-Step Coach
    expect(host.querySelector('[data-lesson-map-ready-badge="simplified"]').textContent).toContain('2 versions');
    expect(host.querySelector('[data-lesson-map-versions="simplified"]')).toBeTruthy();
    act(() => host.querySelector('[data-lesson-map-version-open="sim-3"]').click());
    expect(handleRestoreView).toHaveBeenCalledWith(v1);
    expect(onOpenViewer).toHaveBeenCalledOnce();

    expect(host.querySelector('[data-lesson-map-next-coach]')).toBeTruthy();
    await act(async () => {
      host.querySelector('[data-lesson-map-coach-build="glossary"]').click();
    });
    expect(handleGenerate).toHaveBeenCalledWith('glossary', null, false, null, { rethrowErrors: true });

    // 3. Keyboard Tool Finder (Enter picks active match and saves to Recent tools)
    const finder = host.querySelector('[data-lesson-map-tool-finder-input]');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(finder, 'phonics');
      finder.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => {
      finder.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(onOpenWordSounds).toHaveBeenCalledOnce();
    expect(JSON.parse(localStorage.getItem('alloflow_lesson_map_recent_tools') || '[]')).toContain('pkt:word-sounds');

    // 4. Grab & Go Glossary live term counter + post-build chaining bar
    act(() => host.querySelector('[data-lesson-map-branch="grab"]').click());
    act(() => host.querySelector('[data-lesson-map-grab-template="0"]').click());
    expect(host.querySelector('[data-lesson-map-term-count]').textContent).toContain('6 term(s)');
    expect(host.querySelector('[data-lesson-map-grab-chain]')).toBeTruthy();
    await act(async () => {
      host.querySelector('[data-lesson-map-grab-chain-btn="quiz"]').click();
    });
    expect(handleGenerate).toHaveBeenCalledWith('quiz', null, false, null, { rethrowErrors: true });

    // 5. LessonMapRail shows version count (2) when differentiated copies exist
    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapRail, {
      history: [v1, v2],
      activeResourceId: 'sim-5',
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-rail-item="simplified"]').textContent).toContain('(2)');
  });

  it('auto-detects pasted word lists in Step 1 with 1-click Glossary jump and syncs bilingual quick language chips across Step 2 and Grab & Go', async () => {
    const setLeveledTextLanguage = vi.fn();
    const setSelectedLanguages = vi.fn();
    const handleGenerate = vi.fn(async () => {});
    const onOpenViewer = vi.fn();

    // 1. Pasting a 5-word comma list in Step 1 triggers the smart word-list hint -> 1-click jump to Grab & Go Glossary
    mount(Mod.LessonMapView, {
      inputText: 'mitosis, meiosis, chromosome, allele, phenotype',
      leveledTextLanguage: 'English',
      setLeveledTextLanguage,
      setSelectedLanguages,
      handleGenerate,
      onOpenViewer,
      aiTextAvailable: true,
    });
    // Click Change material to inspect the Paste textarea with the word list
    act(() => host.querySelector('[data-lesson-map-edit-source]').click());
    expect(host.querySelector('[data-lesson-map-wordlist-hint]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-wordlist-hint]').textContent).toContain('5 terms');

    // Step 2 quick language chip syncs both leveledTextLanguage and bilingual selectedLanguages
    act(() => host.querySelector('[data-lesson-map-lang-chip="Spanish"]').click());
    expect(setLeveledTextLanguage).toHaveBeenCalledWith('Spanish');
    expect(setSelectedLanguages).toHaveBeenCalled();

    // Jump straight into Grab & Go Glossary carrying the exact pasted word list
    act(() => host.querySelector('[data-lesson-map-wordlist-jump]').click());
    expect(host.querySelector('[data-lesson-map-grab]')).toBeTruthy();
    expect(host.querySelector('#lesson-map-grab-input').value).toBe('mitosis, meiosis, chromosome, allele, phenotype');

    // Grab & Go quick language chip + symmetric +/-2 grade chip + Ctrl+Enter submit
    act(() => root.unmount());
    host.remove();
    const setGradeLevel = vi.fn();
    mount(Mod.LessonMapView, {
      inputText: '',
      gradeLevel: '5th Grade',
      setGradeLevel,
      leveledTextLanguage: 'Spanish',
      setLeveledTextLanguage,
      setSelectedLanguages,
      handleGenerate,
      onOpenViewer,
      aiTextAvailable: true,
    });
    act(() => host.querySelector('[data-lesson-map-branch="grab"]').click());
    act(() => host.querySelector('[data-lesson-map-grab-grade-chip="3rd Grade"]').click());
    expect(setGradeLevel).toHaveBeenCalledWith('3rd Grade');
    act(() => host.querySelector('[data-lesson-map-grab-lang-chip="Arabic"]').click());
    expect(setLeveledTextLanguage).toHaveBeenCalledWith('Arabic');
    act(() => host.querySelector('[data-lesson-map-grab-template="0"]').click());
    await act(async () => {
      host.querySelector('#lesson-map-grab-input').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true }));
    });
    expect(handleGenerate).toHaveBeenCalledWith('glossary', 'Spanish', false, expect.stringContaining('photosynthesis'), {
      rethrowErrors: true,
      seed: {
        kind: 'word-list',
        terms: ['photosynthesis', 'chlorophyll', 'stomata', 'glucose', 'oxygen', 'cellular respiration'],
        termLanguage: 'English',
      },
    });

    // Theme CSS registers dark & high-contrast rules for warn/ready banners, progress track, and kbd
    const lmCss = document.getElementById('allo-lesson-map-css')?.textContent || '';
    expect(lmCss).toContain('.lm-warn-banner');
    expect(lmCss).toContain('.lm-ready-banner');
    expect(lmCss).toContain('.lm-progress-track');
    expect(lmCss).toContain('.lm-kbd');
  });

  it('supports zero-AI Built-in Dictionary Grab & Go Glossary, Step 1 drag-and-drop upload, context-aware +New label, and LessonMapRail multi-version switcher', async () => {
    const handleGenerate = vi.fn(async () => {});
    const onOpenViewer = vi.fn();
    const handleSourceFileUpload = vi.fn();

    // 1. Zero-AI Built-in Dictionary Glossary works even when aiTextAvailable === false
    mount(Mod.LessonMapView, {
      inputText: '',
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'English',
      handleGenerate,
      onOpenViewer,
      handleSourceFileUpload,
      aiTextAvailable: false,
    });
    act(() => host.querySelector('[data-lesson-map-branch="grab"]').click());
    expect(host.querySelector('[data-lesson-map-grab-dict-toggle]').checked).toBe(true);
    expect(host.querySelector('[data-lesson-map-grab-dict-badge]')).toBeTruthy();

    const textarea = host.querySelector('#lesson-map-grab-input');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(textarea, '- chlorophyll\n- stomata\nchlorophyll, glucose');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const runBtn = host.querySelector('[data-lesson-map-grab-run]');
    expect(runBtn.disabled).toBe(false);
    await act(async () => { runBtn.click(); });
    expect(handleGenerate).toHaveBeenCalledWith(
      'glossary',
      null,
      false,
      expect.stringContaining('chlorophyll'),
      expect.objectContaining({
        rethrowErrors: true,
        builtInDictionary: true,
        seed: { kind: 'word-list', terms: ['chlorophyll', 'stomata', 'glucose'], termLanguage: 'English', dictionary: true }
      })
    );
    expect(onOpenViewer).toHaveBeenCalledOnce();

    // 2. Step 1 Upload drag-and-drop forwards dropped files directly to handleSourceFileUpload
    act(() => host.querySelector('[data-lesson-map-branch="lesson"]').click());
    act(() => host.querySelector('[data-lesson-map-source="upload"]').click());
    const dropzone = host.querySelector('[data-lesson-map-upload-dropzone]');
    expect(dropzone).toBeTruthy();
    const fakeFile = new File(['hello'], 'chapter1.pdf', { type: 'application/pdf' });
    const dropEv = new Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(dropEv, 'dataTransfer', { value: { files: [fakeFile] } });
    act(() => { dropzone.dispatchEvent(dropEv); });
    expect(handleSourceFileUpload).toHaveBeenCalledTimes(1);
    expect(handleSourceFileUpload.mock.calls[0][0].target.files[0].name).toBe('chapter1.pdf');

    // 3. Context-aware + New (3rd · Spanish) label on built Step 3 box when Step 2 differs
    act(() => root.unmount());
    host.remove();
    const v5 = { id: 'sim-5', type: 'simplified', title: 'Reading (5th)', gradeLevel: '5th Grade', language: 'English' };
    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis converts sunlight into chemical energy inside plant leaves.',
      gradeLevel: '3rd Grade',
      leveledTextLanguage: 'Spanish',
      history: [v5],
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-new-version="simplified"]').textContent).toContain('3rd · Spanish');

    // 4. LessonMapRail multi-version popover switches directly to an earlier differentiated version
    act(() => root.unmount());
    host.remove();
    const onOpenResource = vi.fn();
    const v3Es = { id: 'sim-3-es', type: 'simplified', title: 'Reading (3rd ES)', gradeLevel: '3rd Grade', language: 'Spanish' };
    mount(Mod.LessonMapRail, {
      history: [v3Es, v5],
      activeResourceId: 'sim-5',
      onOpenResource,
      aiTextAvailable: true,
    });
    act(() => host.querySelector('[data-lesson-map-rail-versions-toggle="simplified"]').click());
    expect(host.querySelector('[data-lesson-map-rail-versions-menu="simplified"]')).toBeTruthy();
    act(() => host.querySelector('[data-lesson-map-rail-version-pick="sim-3-es"]').click());
    expect(onOpenResource).toHaveBeenCalledWith(v3Es);
    expect(host.querySelector('[data-lesson-map-rail-versions-menu="simplified"]')).toBeNull();
  });

  it('auto-detects pasted URLs in Step 1, supports Enter URL import, Offline Dictionary packet card, pack skip-built dedupe, and graceful Stop mid-pack', async () => {
    const setInputText = vi.fn();
    const setUrlToFetch = vi.fn();
    const handleUrlFetch = vi.fn(async () => true);

    // 1. Pasting a single web link into Step 1 Paste offers 1-click Import from URL
    mount(Mod.LessonMapView, {
      inputText: 'https://example.org/water-cycle',
      setInputText,
      setUrlToFetch,
      handleUrlFetch,
      aiTextAvailable: true,
    });
    act(() => host.querySelector('[data-lesson-map-branch="lesson"]').click());
    act(() => host.querySelector('[data-lesson-map-source="paste"]').click());
    expect(host.querySelector('[data-lesson-map-url-hint]')).toBeTruthy();
    await act(async () => {
      host.querySelector('[data-lesson-map-url-jump]').click();
    });
    expect(setUrlToFetch).toHaveBeenCalledWith('https://example.org/water-cycle');
    expect(setInputText).toHaveBeenCalledWith('');
    expect(handleUrlFetch).toHaveBeenCalledWith('https://example.org/water-cycle');

    // 2. Step 1 URL input supports pressing Enter to import
    act(() => root.unmount());
    host.remove();
    const handleUrlFetchEnter = vi.fn(async () => true);
    mount(Mod.LessonMapView, {
      inputText: '',
      urlToFetch: 'https://example.org/photosynthesis',
      handleUrlFetch: handleUrlFetchEnter,
      aiTextAvailable: true,
    });
    act(() => host.querySelector('[data-lesson-map-branch="lesson"]').click());
    act(() => host.querySelector('[data-lesson-map-source="url"]').click());
    await act(async () => {
      host.querySelector('[data-lesson-map-url-input]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(handleUrlFetchEnter).toHaveBeenCalledOnce();

    // 3. Offline Packets branch exposes Built-in Dictionary Glossary shortcut -> switches to Grab & Go with dictionary mode ON
    act(() => host.querySelector('[data-lesson-map-branch="packets"]').click());
    act(() => host.querySelector('[data-lesson-map-packet="offline-glossary"]').click());
    expect(host.querySelector('[data-lesson-map-grab]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-grab-dict-toggle]').checked).toBe(true);

    // 4. Pack mode Skip-already-ready toggle skips boxes already built at the current grade/language
    act(() => root.unmount());
    host.remove();
    const generated = [];
    const handleGenerate = vi.fn(async (type) => { generated.push(type); });
    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis converts sunlight into food and oxygen inside plant leaves.',
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'English',
      history: [{ id: 's5', type: 'simplified', title: 'Reading (5th)', gradeLevel: '5th Grade', language: 'English' }],
      handleGenerate,
      aiTextAvailable: true,
    });
    act(() => host.querySelector('[data-lesson-map-mode="pack"]').click());
    const skipBox = host.querySelector('[data-lesson-map-pack-skip-built]');
    expect(skipBox).toBeTruthy();
    act(() => skipBox.click());
    expect(host.querySelector('[data-lesson-map-build-pack]').textContent).toContain('Build 2 Remaining');
    await act(async () => {
      host.querySelector('[data-lesson-map-build-pack]').click();
    });
    expect(generated).toEqual(['glossary', 'quiz']); // Skipped already-ready 'simplified'!

    // 5. Graceful Stop halts a multi-box pack build cleanly between boxes
    act(() => root.unmount());
    host.remove();
    let releaseFirst = () => {};
    const startedBoxes = [];
    const slowGenerate = vi.fn((type) => {
      startedBoxes.push(type);
      if (type === 'simplified') return new Promise(res => { releaseFirst = res; });
      return Promise.resolve();
    });
    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis converts sunlight into food and oxygen inside plant leaves.',
      handleGenerate: slowGenerate,
      aiTextAvailable: true,
    });
    act(() => host.querySelector('[data-lesson-map-mode="pack"]').click());
    let runPromise;
    act(() => {
      runPromise = host.querySelector('[data-lesson-map-build-pack]').click();
    });
    const stopBtn = host.querySelector('[data-lesson-map-pack-stop]');
    expect(stopBtn).toBeTruthy();
    act(() => stopBtn.click());
    await act(async () => {
      releaseFirst();
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(startedBoxes).toEqual(['simplified']); // Stopped before glossary/quiz!
  });

  it('shows approximate source reading-level pill, 1-click PDF line-break cleaner, Step 3 quick -2 scaffold CTA, and active differentiated version label in LessonMapRail', async () => {
    const setInputText = vi.fn();
    const handleGenerate = vi.fn(async () => {});
    const onOpenViewer = vi.fn();

    // 1. Source reading-level pill appears for prose >= 25 words in Step 1 ready banner
    const longPassage = 'Photosynthesis is the biological process that plants, algae, and certain bacteria utilize to convert electromagnetic sunlight into chemical glucose molecules. Inside microscopic chloroplasts, chlorophyll pigments absorb solar radiation while stomata exchange carbon dioxide and oxygen with the surrounding atmosphere.';
    mount(Mod.LessonMapView, {
      inputText: longPassage,
      gradeLevel: '5th Grade',
      history: [{ id: 's5', type: 'simplified', title: 'Reading (5th)', gradeLevel: '5th Grade', language: 'English' }],
      setInputText,
      handleGenerate,
      onOpenViewer,
      aiTextAvailable: true,
    });
    const lvlPill = host.querySelector('[data-lesson-map-reading-level]');
    expect(lvlPill).toBeTruthy();
    expect(lvlPill.textContent).toMatch(/Grade|College/);

    // 2. Step 3 Next-Step Coach offers 1-click "+ Add 3rd scaffold" passing configOverride.grade = '3rd Grade'
    const scaffoldBtn = host.querySelector('[data-lesson-map-quick-scaffold="3rd Grade"]');
    expect(scaffoldBtn).toBeTruthy();
    await act(async () => { scaffoldBtn.click(); });
    expect(handleGenerate).toHaveBeenCalledWith('simplified', null, false, null, { rethrowErrors: true, grade: '3rd Grade' });

    // 3. Step 1 Paste detects broken PDF line wraps and cleans them cleanly while preserving paragraphs
    act(() => root.unmount());
    host.remove();
    const pdfBroken = 'Photosynthesis is the\nprocess that plants\nuse to make food.\n\nSecond paragraph starts\nhere cleanly.';
    mount(Mod.LessonMapView, {
      inputText: pdfBroken,
      setInputText,
      aiTextAvailable: true,
    });
    act(() => host.querySelector('[data-lesson-map-edit-source]').click());
    const fixBtn = host.querySelector('[data-lesson-map-fix-breaks]');
    expect(fixBtn).toBeTruthy();
    act(() => fixBtn.click());
    expect(setInputText).toHaveBeenCalledWith('Photosynthesis is the process that plants use to make food.\n\nSecond paragraph starts here cleanly.');

    // 4. LessonMapRail shows the exact active differentiated version tag when viewing one of multiple copies
    act(() => root.unmount());
    host.remove();
    const v3Es = { id: 'sim-3-es', type: 'simplified', title: 'Reading (3rd ES)', gradeLevel: '3rd Grade', language: 'Spanish' };
    const v5En = { id: 'sim-5-en', type: 'simplified', title: 'Reading (5th)', gradeLevel: '5th Grade', language: 'English' };
    mount(Mod.LessonMapRail, {
      history: [v3Es, v5En],
      activeResourceId: 'sim-3-es',
      aiTextAvailable: true,
    });
    const railChip = host.querySelector('[data-lesson-map-rail-item="simplified"]');
    expect(railChip.textContent).toContain('3rd · Spanish');
    expect(railChip.textContent).toContain('(2)');
  });

  it('shows active extra-options badge, cross-door shelf multi-version counts, adapting grade-gap cue, and ARIA combobox semantics on Tool Finder', () => {
    const densePassage = 'Photosynthesis is the extraordinary biochemical process whereby eukaryotic photosynthetic organisms convert electromagnetic solar radiation into chemical adenosine triphosphate and carbohydrate molecules. Simultaneously, specialized cellular chloroplasts coordinate photochemical electron transport chains while stomatal apertures regulate atmospheric carbon dioxide diffusion.';
    const v1 = { id: 's1', type: 'simplified', title: 'Reading (3rd)', gradeLevel: '3rd Grade', language: 'Spanish' };
    const v2 = { id: 's2', type: 'simplified', title: 'Reading (5th)', gradeLevel: '5th Grade', language: 'English' };

    mount(Mod.LessonMapView, {
      inputText: densePassage,
      gradeLevel: '3rd Grade',
      textFormat: 'Narrative',
      studentInterests: ['soccer', 'Minecraft'],
      history: [v1, v2],
      aiTextAvailable: true,
    });

    // 1. Step 1 reading-level badge reflects the adaptation gap to 3rd Grade
    const gapPill = host.querySelector('[data-lesson-map-reading-level]');
    expect(gapPill).toBeTruthy();
    expect(gapPill.textContent).toContain('→ 3rd');

    // 2. Step 2 More options button surfaces "(3 active)" badge even while collapsed
    const extraBadge = host.querySelector('[data-lesson-map-extra-active]');
    expect(extraBadge).toBeTruthy();
    expect(extraBadge.textContent).toContain('3 active');

    // 3. Cross-door Built shelf shows multi-version (2) indicator
    const shelfChip = host.querySelector('[data-lesson-map-shelf-open="simplified"]');
    expect(shelfChip.textContent).toContain('(2)');

    // 4. Instant Tool Finder implements ARIA combobox / listbox / option semantics
    const finder = host.querySelector('[data-lesson-map-tool-finder-input]');
    expect(finder.getAttribute('role')).toBe('combobox');
    expect(finder.getAttribute('aria-expanded')).toBe('false');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(finder, 'quiz');
      finder.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(finder.getAttribute('aria-expanded')).toBe('true');
    expect(finder.getAttribute('aria-activedescendant')).toBe('lm-finder-opt-0');
    expect(host.querySelector('#lesson-map-finder-listbox[role="listbox"]')).toBeTruthy();
    expect(host.querySelector('#lm-finder-opt-0[role="option"]').getAttribute('aria-selected')).toBe('true');
  });

  it('offers 1-click bilingual companion CTA in Step 3 coach, Grab & Go Clear + cleaned-term indicator, and no-print shell hygiene', async () => {
    const handleGenerate = vi.fn(async () => {});
    const onOpenViewer = vi.fn();
    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis lets plants convert sunlight into glucose and oxygen.',
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'English',
      selectedLanguages: ['Spanish'],
      history: [{ id: 's-en', type: 'simplified', title: 'Reading (5th)', gradeLevel: '5th Grade', language: 'English' }],
      handleGenerate,
      onOpenViewer,
      aiTextAvailable: true,
    });

    // 1. Root has no-print so accidental Ctrl+P stays clean
    expect(host.querySelector('[data-lesson-map="true"]').className).toContain('no-print');

    // 2. Step 3 Next-Step Coach offers 1-click "+ Add Spanish" bilingual companion
    const langBtn = host.querySelector('[data-lesson-map-quick-lang="Spanish"]');
    expect(langBtn).toBeTruthy();
    await act(async () => { langBtn.click(); });
    expect(handleGenerate).toHaveBeenCalledWith('simplified', 'Spanish', false, null, { rethrowErrors: true });

    // 3. Grab & Go shows cleaned unique term count in Built-in Dictionary mode & 1-click Clear button
    act(() => host.querySelector('[data-lesson-map-branch="grab"]').click());
    act(() => host.querySelector('[data-lesson-map-grab-dict-toggle]').click());
    const ta = host.querySelector('#lesson-map-grab-input');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, '- stomata\n- chlorophyll\n- stomata');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelector('[data-lesson-map-term-count]').textContent).toContain('2 unique term(s) (cleaned)');
    const clearBtn = host.querySelector('[data-lesson-map-grab-clear]');
    expect(clearBtn).toBeTruthy();
    act(() => clearBtn.click());
    expect(ta.value).toBe('');
  });

  it('shows long-text tip (>2500 words) in Step 1 Paste, role-tuned Step 4 summaries, and compact progress pill in LessonMapRail', () => {
    // 1. Long-text hint appears in Step 1 Paste for passages > 2500 words
    const hugePassage = Array.from({ length: 2600 }, () => 'chlorophyll').join(' ');
    mount(Mod.LessonMapView, {
      inputText: hugePassage,
      aiTextAvailable: true,
    });
    act(() => host.querySelector('[data-lesson-map-edit-source]').click());
    expect(host.querySelector('[data-lesson-map-long-text-hint]').textContent).toContain('2600 words');

    // 2. Role-tuned Step 4 summary adapts for Family and Independent roles (no "teach live" phrasing)
    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapView, {
      isParentMode: true,
      inputText: 'Bees carry pollen between flowers to help plants grow seeds and fruit.',
      history: [{ id: 'f1', type: 'simplified', title: 'Simpler Reading' }],
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-step4-summary]').textContent).toContain('at home');

    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapView, {
      isIndependentMode: true,
      inputText: 'Active recall strengthens long-term memory pathways far more than rereading notes.',
      history: [{ id: 'i1', type: 'simplified', title: 'Adapted Reading' }],
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-step4-summary]').textContent).toContain('for studying');

    // 3. LessonMapRail shows compact built/total progress badge inside "← Lesson Map"
    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapRail, {
      history: [
        { id: 'r1', type: 'simplified', title: 'Reading' },
        { id: 'r2', type: 'glossary', title: 'Glossary' }
      ],
      activeResourceId: 'r1',
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-rail-progress]').textContent).toBe('2/6');
  });

  it('lets teachers tweak grade & language directly inside AlloBot Suggested Plan preview and clear all student interests in 1 click', async () => {
    const setGradeLevel = vi.fn();
    const setLeveledTextLanguage = vi.fn();
    const setStudentInterests = vi.fn();
    const callGemini = vi.fn(async () => JSON.stringify({
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'Solar System',
      gradeLevel: '5th Grade',
      language: 'Spanish',
      boxes: ['simplified', 'glossary'],
      summary: 'Plan ready for Solar System.'
    }));

    mount(Mod.LessonMapView, {
      inputText: 'The solar system has eight planets orbiting the Sun.',
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'English',
      studentInterests: ['soccer', 'Minecraft'],
      setGradeLevel,
      setLeveledTextLanguage,
      setStudentInterests,
      callGemini,
      aiTextAvailable: true,
    });

    // 1. AlloBot preview exposes inline grade & language selectors before applying
    const botInput = host.querySelector('#lesson-map-bot-input');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(botInput, 'Solar system lesson');
      botInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      host.querySelector('[data-lesson-map-bot-submit]').click();
    });

    const gradeSel = host.querySelector('[data-lesson-map-bot-grade-select]');
    const langSel = host.querySelector('[data-lesson-map-bot-lang-select]');
    expect(gradeSel).toBeTruthy();
    expect(langSel).toBeTruthy();
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(gradeSel, '4th Grade');
      gradeSel.dispatchEvent(new Event('change', { bubbles: true }));
      setter.call(langSel, 'French');
      langSel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await act(async () => {
      host.querySelector('[data-lesson-map-bot-apply]').click();
    });
    expect(setGradeLevel).toHaveBeenCalledWith('4th Grade');
    expect(setLeveledTextLanguage).toHaveBeenCalledWith('French');

    // 2. Step 2 More options Clear all clears multiple student interests in 1 click
    act(() => host.querySelector('[data-lesson-map-more-tune]').click());
    const clearIntBtn = host.querySelector('[data-lesson-map-clear-interests]');
    expect(clearIntBtn).toBeTruthy();
    act(() => clearIntBtn.click());
    expect(setStudentInterests).toHaveBeenCalledWith([]);
  });

  it('auto-advances from the 3-door chooser when material loads externally and guides <5-word pastes toward Quick Single Tool', () => {
    // 1. Mount empty -> lands on 3-door chooser; re-render same root with externally loaded passage -> auto-opens Connected Lesson!
    const baseProps = {
      inputText: '',
      history: [],
      aiTextAvailable: true,
    };
    mount(Mod.LessonMapView, baseProps);
    expect(host.querySelector('[data-lesson-map-branch="lesson"]').getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('[data-lesson-map-step="1"]')).toBeNull();

    act(() => {
      root.render(React.createElement(Mod.LessonMapView, {
        ...baseProps,
        inputText: 'Photosynthesis converts sunlight and water into glucose and oxygen inside plant leaves.',
      }));
    });
    expect(host.querySelector('[data-lesson-map-branch="lesson"]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-lesson-map-step="1"]')).toBeTruthy();

    // 2. Short (<5 words) non-wordlist paste shows helpful inline hint with 1-click jump to Quick Single Tool
    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapView, {
      inputText: 'Water cycle intro',
      aiTextAvailable: true,
    });
    act(() => host.querySelector('[data-lesson-map-branch="lesson"]').click());
    act(() => host.querySelector('[data-lesson-map-source="paste"]').click());
    const hint = host.querySelector('[data-lesson-map-short-paste-hint]');
    expect(hint).toBeTruthy();
    expect(hint.textContent).toContain('at least 5 words');
    act(() => hint.querySelector('button').click());
    expect(host.querySelector('#lesson-map-grab-input').value).toBe('Water cycle intro');
  });

  it('forwards AlloBot Apply & Build config without stale React state, runs 1-click 3-Level Reading tiered pack skipping built grades, and supports mid-pack Resume remaining', async () => {
    // 1. AlloBot Apply & Build forwards grade, language, textFormat, and interests immediately on first tick + renders Format pill & Clear button
    const handleGenerate = vi.fn(async () => {});
    const onOpenViewer = vi.fn();
    const callGemini = vi.fn(async () => JSON.stringify({
      branch: 'lesson',
      sourceMode: 'keep',
      topic: 'Water Cycle',
      gradeLevel: '3rd Grade',
      language: 'Spanish',
      textFormat: 'Narrative',
      interests: ['Space'],
      boxes: ['simplified', 'glossary'],
      summary: '3rd Grade Spanish narrative reading + glossary.'
    }));
    mount(Mod.LessonMapView, {
      inputText: 'Evaporation lifts water vapor into clouds where condensation forms rain droplets.',
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'English',
      handleGenerate,
      onOpenViewer,
      callGemini,
      aiTextAvailable: true,
    });
    const botInput = host.querySelector('#lesson-map-bot-input');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(botInput, '3rd grade Spanish story');
      botInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelector('[data-lesson-map-bot-clear]')).toBeTruthy();
    await act(async () => { host.querySelector('[data-lesson-map-bot-submit]').click(); });
    expect(host.querySelector('[data-lesson-map-bot-format-pill]').textContent).toContain('Narrative');
    await act(async () => { host.querySelector('[data-lesson-map-bot-apply-build]').click(); });
    expect(handleGenerate).toHaveBeenCalledWith('simplified', 'Spanish', true, null, {
      rethrowErrors: true,
      grade: '3rd Grade',
      textFormat: 'Narrative',
      studentInterests: ['Space']
    });
    expect(handleGenerate).toHaveBeenCalledWith('glossary', 'Spanish', false, null, {
      rethrowErrors: true,
      grade: '3rd Grade',
      textFormat: 'Narrative',
      studentInterests: ['Space']
    });

    // 2. 1-click 3-Level Reading builds -2 / current / +2 tiers while automatically skipping already-built grades
    act(() => root.unmount());
    host.remove();
    const tieredGen = vi.fn(async () => {});
    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis converts sunlight and water into glucose and oxygen inside plant leaves.',
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'English',
      history: [{ id: 's5', type: 'simplified', title: 'Reading (5th)', gradeLevel: '5th Grade', language: 'English' }],
      handleGenerate: tieredGen,
      onOpenViewer: vi.fn(),
      aiTextAvailable: true,
    });
    const tieredBtn = host.querySelector('[data-lesson-map-tiered-reading]');
    expect(tieredBtn).toBeTruthy();
    expect(tieredBtn.textContent).toContain('3rd · 5th · 7th');
    await act(async () => { tieredBtn.click(); });
    expect(tieredGen).toHaveBeenCalledTimes(2); // 5th already exists -> builds 3rd and 7th only!
    expect(tieredGen).toHaveBeenNthCalledWith(1, 'simplified', null, true, null, { rethrowErrors: true, grade: '3rd Grade' });
    expect(tieredGen).toHaveBeenNthCalledWith(2, 'simplified', null, false, null, { rethrowErrors: true, grade: '7th Grade' });

    // 3. Stopping a Pack build mid-run reveals "Resume remaining (2)" which completes only the unfinished boxes
    act(() => root.unmount());
    host.remove();
    let releaseFirst = () => {};
    const builtOrder = [];
    const slowGen = vi.fn((type) => {
      builtOrder.push(type);
      if (type === 'simplified') return new Promise(res => { releaseFirst = res; });
      return Promise.resolve();
    });
    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis converts sunlight and water into glucose and oxygen inside plant leaves.',
      handleGenerate: slowGen,
      onOpenViewer: vi.fn(),
      aiTextAvailable: true,
    });
    act(() => host.querySelector('[data-lesson-map-mode="pack"]').click());
    act(() => { host.querySelector('[data-lesson-map-build-pack]').click(); });
    act(() => host.querySelector('[data-lesson-map-pack-stop]').click());
    await act(async () => {
      releaseFirst();
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(builtOrder).toEqual(['simplified']);
    const resumeBtn = host.querySelector('[data-lesson-map-pack-resume]');
    expect(resumeBtn).toBeTruthy();
    expect(resumeBtn.textContent).toContain('2');
    await act(async () => { resumeBtn.click(); });
    expect(builtOrder).toEqual(['simplified', 'glossary', 'quiz']);
  });

  it('searches already-built resources directly from / Tool Finder, adds 1-tap Step 2 interest chips, and renders extra-item counts & generationStep in LessonMapRail', () => {
    const handleRestoreView = vi.fn();
    const onOpenViewer = vi.fn();
    const setStudentInterests = vi.fn();
    const v3Es = { id: 'sim-3-es', type: 'simplified', title: 'Photosynthesis Reading', gradeLevel: '3rd Grade', language: 'Spanish' };

    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis converts sunlight and water into glucose and oxygen inside plant leaves.',
      history: [v3Es],
      studentInterests: [],
      setStudentInterests,
      handleRestoreView,
      onOpenViewer,
      aiTextAvailable: true,
    });

    // 1. Typing "spanish" in / Tool Finder surfaces built resource with "✓ Open built" and opens it directly
    const finder = host.querySelector('[data-lesson-map-tool-finder-input]');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(finder, 'spanish');
      finder.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const builtOpt = host.querySelector('[data-lesson-map-finder-pick="built:sim-3-es"]');
    expect(builtOpt).toBeTruthy();
    expect(builtOpt.textContent).toContain('Open built');
    act(() => builtOpt.click());
    expect(handleRestoreView).toHaveBeenCalledWith(v3Es);
    expect(onOpenViewer).toHaveBeenCalledOnce();

    // 2. Step 2 More options exposes 1-tap quick interest chips
    act(() => host.querySelector('[data-lesson-map-more-tune]').click());
    const spaceChip = host.querySelector('[data-lesson-map-interest-chip="Space"]');
    expect(spaceChip).toBeTruthy();
    act(() => spaceChip.click());
    expect(setStudentInterests).toHaveBeenCalled();

    // 3. LessonMapRail shows (2) count on extra non-role built items and live generationStep when processing
    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapRail, {
      history: [
        { id: 'adv-1', type: 'adventure', title: 'Rainforest Quest' },
        { id: 'adv-2', type: 'adventure', title: 'Rainforest Quest (Easy)' }
      ],
      activeResourceId: 'adv-2',
      isProcessing: true,
      generationStep: 'Drafting reading…',
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-rail-item="adventure"]').textContent).toContain('(2)');
    expect(host.querySelector('[data-lesson-map-rail-next="simplified"]').textContent).toContain('Drafting reading…');
  });

  it('extracts Step 1 key terms into Glossary with zero AI, runs 1-click Bilingual Pair skipping built languages, persists Step 2 classroom defaults, supports Step 1 drop-anywhere, and edits AlloBot reading format', async () => {
    const passage = 'Photosynthesis is the biological process where chlorophyll absorbs sunlight while stomata absorb carbon dioxide to produce glucose and oxygen.';

    // 1. Step 1 Preview extracts domain key terms with zero AI and jumps straight into Offline Built-in Dictionary Glossary
    mount(Mod.LessonMapView, {
      inputText: passage,
      aiTextAvailable: false,
    });
    act(() => host.querySelector('[data-lesson-map-peek-source]').click());
    const extractBtn = host.querySelector('[data-lesson-map-extract-terms-glossary]');
    expect(extractBtn).toBeTruthy();
    act(() => extractBtn.click());
    const grabTa = host.querySelector('#lesson-map-grab-input');
    expect(grabTa.value.toLowerCase()).toContain('photosynthesis');
    expect(grabTa.value.toLowerCase()).toContain('chlorophyll');
    expect(host.querySelector('[data-lesson-map-grab-dict-toggle]').checked).toBe(true);
    expect(host.querySelector('[data-lesson-map-pull-step1-terms]')).toBeTruthy();

    // 2. 1-click Bilingual Pair builds missing companion language while automatically skipping already-built English
    act(() => root.unmount());
    host.remove();
    const biGen = vi.fn(async () => {});
    mount(Mod.LessonMapView, {
      inputText: passage,
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'Spanish',
      history: [{ id: 's5-en', type: 'simplified', title: 'Reading (5th)', gradeLevel: '5th Grade', language: 'English' }],
      handleGenerate: biGen,
      onOpenViewer: vi.fn(),
      aiTextAvailable: true,
    });
    const biBtn = host.querySelector('[data-lesson-map-bilingual-pair="Spanish"]');
    expect(biBtn).toBeTruthy();
    expect(biBtn.textContent).toContain('EN + Spanish');
    await act(async () => { biBtn.click(); });
    expect(biGen).toHaveBeenCalledTimes(1); // English already ready -> builds Spanish only!
    expect(biGen).toHaveBeenCalledWith('simplified', 'Spanish', false, null, { rethrowErrors: true, grade: '5th Grade' });

    // 3. Step 2 classroom defaults save to localStorage, auto-apply on next mount, and clear cleanly on Reset
    act(() => host.querySelector('[data-lesson-map-more-tune]').click());
    act(() => host.querySelector('[data-lesson-map-save-defaults]').click());
    act(() => root.unmount());
    host.remove();

    const setGradeLevel = vi.fn();
    const setLeveledTextLanguage = vi.fn();
    mount(Mod.LessonMapView, {
      inputText: passage,
      gradeLevel: '8th Grade',
      leveledTextLanguage: 'English',
      setGradeLevel,
      setLeveledTextLanguage,
      aiTextAvailable: true,
    });
    expect(setGradeLevel).toHaveBeenCalledWith('5th Grade');
    expect(setLeveledTextLanguage).toHaveBeenCalledWith('Spanish');
    act(() => host.querySelector('[data-lesson-map-more-tune]').click());
    act(() => host.querySelector('[data-lesson-map-reset-defaults]').click());
    expect(localStorage.getItem('alloflow_lesson_map_defaults')).toBeNull();

    // 4. Step 1 drop-anywhere accepts a dropped file without opening Upload subtab + AlloBot format selector + Dark/HC Rail CSS
    act(() => root.unmount());
    host.remove();
    const handleSourceFileUpload = vi.fn();
    const setTextFormat = vi.fn();
    const callGemini = vi.fn(async () => JSON.stringify({
      branch: 'lesson',
      sourceMode: 'keep',
      gradeLevel: '5th Grade',
      language: 'English',
      textFormat: 'Standard Text',
      boxes: ['simplified'],
      summary: 'Ready.'
    }));
    mount(Mod.LessonMapView, {
      inputText: '',
      handleSourceFileUpload,
      setTextFormat,
      callGemini,
      aiTextAvailable: true,
    });
    act(() => host.querySelector('[data-lesson-map-branch="lesson"]').click());
    const step1 = host.querySelector('[data-lesson-map-step="1"]');
    const dropEvent = new Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(dropEvent, 'dataTransfer', { value: { files: [{ name: 'chapter.pdf' }], types: ['Files'] } });
    act(() => { step1.dispatchEvent(dropEvent); });
    expect(handleSourceFileUpload).toHaveBeenCalledOnce();

    const botInput = host.querySelector('#lesson-map-bot-input');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(botInput, 'Poem version');
      botInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => { host.querySelector('[data-lesson-map-bot-submit]').click(); });
    const fmtSel = host.querySelector('[data-lesson-map-bot-format-select]');
    expect(fmtSel).toBeTruthy();
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(fmtSel, 'Poetry');
      fmtSel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await act(async () => { host.querySelector('[data-lesson-map-bot-apply]').click(); });
    expect(setTextFormat).toHaveBeenCalledWith('Poetry');

    const css = document.getElementById('allo-lesson-map-css')?.textContent || '';
    expect(css).toContain('.theme-dark [data-lesson-map-rail="true"] .lm-rail-chip');
    expect(css).toContain('.theme-contrast [data-lesson-map-rail="true"] .lm-rail-chip-active');
  });

  it('tunes Grab & Go templates per role (with Family Interactive Story), falls back to local AlloBot parsing on AI error, exposes Ready-banner PDF cleanup + preview stats, Pack Select all/Clear, Step 4 UDL coverage, and Rail tooltips', async () => {
    // 1. Family Grab & Go includes Interactive Story and Backyard Science template
    mount(Mod.LessonMapView, { isParentMode: true, inputText: '', aiTextAvailable: true });
    act(() => host.querySelector('[data-lesson-map-branch="grab"]').click());
    expect(host.querySelector('[data-lesson-map-grab-tool="adventure"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-grab-templates]').textContent).toContain('Backyard Science');

    // Independent Learner Grab & Go shows study-focused Bio Exam Terms template
    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapView, { isIndependentMode: true, inputText: '', aiTextAvailable: true });
    act(() => host.querySelector('[data-lesson-map-branch="grab"]').click());
    expect(host.querySelector('[data-lesson-map-grab-templates]').textContent).toContain('Bio Exam Terms');

    // 2. Local AlloBot fallback drafts a reviewable plan when callGemini fails transiently
    act(() => root.unmount());
    host.remove();
    const failingGemini = vi.fn(async () => { throw new Error('network blip'); });
    mount(Mod.LessonMapView, {
      inputText: '',
      callGemini: failingGemini,
      aiTextAvailable: true,
    });
    const botInput = host.querySelector('#lesson-map-bot-input');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(botInput, '3rd grade Spanish reading on the water cycle + vocab + quiz');
      botInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => { host.querySelector('[data-lesson-map-bot-submit]').click(); });
    const preview = host.querySelector('[data-lesson-map-bot-preview]');
    expect(preview).toBeTruthy();
    expect(preview.textContent).toContain('3rd Grade');
    expect(preview.textContent).toContain('Spanish');
    expect(preview.textContent).toContain('Drafted offline');

    // 3. Step 1 Ready banner exposes 1-click PDF break cleaner directly + Preview stats + Pack Select all/Clear + Step 4 UDL coverage
    act(() => root.unmount());
    host.remove();
    const setInputText = vi.fn();
    const pdfBroken = 'Photosynthesis is the\nprocess that plants\nuse to make food.\n\nChlorophyll absorbs\nsunlight in leaves.';
    mount(Mod.LessonMapView, {
      inputText: pdfBroken,
      setInputText,
      history: [
        { id: 'r1', type: 'simplified', title: 'Reading (5th)', gradeLevel: '5th Grade', language: 'English' },
        { id: 'r2', type: 'quiz', title: 'Quick Check', gradeLevel: '5th Grade', language: 'English' }
      ],
      aiTextAvailable: true,
    });
    const readyFixBtn = host.querySelector('[data-lesson-map-ready-fix-breaks]');
    expect(readyFixBtn).toBeTruthy();
    act(() => readyFixBtn.click());
    expect(setInputText).toHaveBeenCalledWith('Photosynthesis is the process that plants use to make food.\n\nChlorophyll absorbs sunlight in leaves.');

    act(() => host.querySelector('[data-lesson-map-peek-source]').click());
    const stats = host.querySelector('[data-lesson-map-peek-stats]');
    expect(stats).toBeTruthy();
    expect(stats.textContent).toContain('words');
    expect(stats.textContent).toContain('sentences');

    act(() => host.querySelector('[data-lesson-map-mode="pack"]').click());
    act(() => host.querySelector('[data-lesson-map-pack-select-all]').click());
    expect(host.querySelector('[data-lesson-map-build-pack]').textContent).toContain('6');
    act(() => host.querySelector('[data-lesson-map-pack-clear]').click());
    expect(host.querySelector('[data-lesson-map-build-pack]').disabled).toBe(true);

    const udlCov = host.querySelector('[data-lesson-map-udl-coverage]');
    expect(udlCov).toBeTruthy();
    expect(udlCov.textContent).toContain('Representation');
    expect(udlCov.textContent).toContain('Action & Expression');

    // 4. LessonMapRail built chips carry descriptive title tooltips
    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapRail, {
      history: [{ id: 's3', type: 'simplified', title: 'Photosynthesis Reading', gradeLevel: '3rd Grade', language: 'Spanish' }],
      activeResourceId: 's3',
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-rail-item="simplified"]').getAttribute('title')).toBe('Photosynthesis Reading · 3rd Grade · Spanish');
  });

  it('offers Step 3 offline Glossary rescue when AI is off, supports Grab & Go .txt drop, shows Write-with-AI target level, Reset extras in Step 2, and Built shelf version tooltips', async () => {
    const passage = 'Photosynthesis uses chlorophyll inside leaves while stomata absorb carbon dioxide to produce glucose and oxygen.';

    // 1. Step 3 AI-off banner offers 1-click Offline Glossary from Step 1 terms
    mount(Mod.LessonMapView, {
      inputText: passage,
      aiTextAvailable: false,
    });
    const offlineGlossaryBtn = host.querySelector('[data-lesson-map-step3-offline-glossary]');
    expect(offlineGlossaryBtn).toBeTruthy();
    act(() => offlineGlossaryBtn.click());
    expect(host.querySelector('#lesson-map-grab-input').value.toLowerCase()).toContain('photosynthesis');
    expect(host.querySelector('[data-lesson-map-grab-dict-toggle]').checked).toBe(true);

    // 2. Grab & Go textarea accepts dropped .txt word-list files directly
    const grabTa = host.querySelector('#lesson-map-grab-input');
    const txtDrop = new Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(txtDrop, 'dataTransfer', {
      value: {
        types: ['Files'],
        files: [{ name: 'vocab.txt', type: 'text/plain', text: async () => 'evaporation\ncondensation\nprecipitation' }]
      }
    });
    await act(async () => {
      grabTa.dispatchEvent(txtDrop);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(host.querySelector('#lesson-map-grab-input').value).toContain('evaporation');

    // 3. Built shelf version tooltip, Step 2 Reset extras, and Step 1 Write with AI grade indicator
    act(() => root.unmount());
    host.remove();
    const setTextFormat = vi.fn();
    const setStudentInterests = vi.fn();
    mount(Mod.LessonMapView, {
      inputText: passage,
      gradeLevel: '4th Grade',
      textFormat: 'Narrative',
      studentInterests: ['Space'],
      setTextFormat,
      setStudentInterests,
      history: [
        { id: 'v1', type: 'simplified', title: 'Reading', gradeLevel: '3rd Grade', language: 'Spanish' },
        { id: 'v2', type: 'simplified', title: 'Reading', gradeLevel: '5th Grade', language: 'English' }
      ],
      aiTextAvailable: true,
    });
    const shelfTip = host.querySelector('[data-lesson-map-shelf-open="simplified"]').getAttribute('title');
    expect(shelfTip).toContain('3rd · Spanish');
    expect(shelfTip).toContain('5th');

    act(() => host.querySelector('[data-lesson-map-more-tune]').click());
    const resetExtrasBtn = host.querySelector('[data-lesson-map-reset-extras]');
    expect(resetExtrasBtn).toBeTruthy();
    act(() => resetExtrasBtn.click());
    expect(setTextFormat).toHaveBeenCalledWith('Standard Text');
    expect(setStudentInterests).toHaveBeenCalledWith([]);

    act(() => host.querySelector('[data-lesson-map-edit-source]').click());
    act(() => host.querySelector('[data-lesson-map-source="write_ai"]').click());
    expect(host.querySelector('[data-lesson-map-write-ai-grade]').textContent).toContain('4th Grade');
  });

  it('supports per-box Quick Differentiate menus on any built Step 3 box, Step 1 Recent Passages with Clear, and Step 4 Copy Lesson Summary', async () => {
    const customPassage = 'Volcanoes release molten magma from deep beneath Earth’s crust when tectonic plates shift along fault lines.';
    const handleGenerate = vi.fn(async () => {});
    const onOpenViewer = vi.fn();
    let copiedText = '';
    const origClipboard = navigator.clipboard;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn(async (txt) => { copiedText = txt; }) }
    });

    try {
      // 1. Built glossary box gets quick differentiate menu (Scaffold -2 & Spanish copy) + Step 4 Copy summary + saves custom passage to Recent
      mount(Mod.LessonMapView, {
        inputText: customPassage,
        sourceTopic: 'Volcanoes',
        gradeLevel: '5th Grade',
        leveledTextLanguage: 'English',
        history: [
          { id: 'g1', type: 'glossary', title: 'Volcano Vocab', gradeLevel: '5th Grade', language: 'English' },
          { id: 'q1', type: 'quiz', title: 'Volcano Check', gradeLevel: '5th Grade', language: 'English' }
        ],
        handleGenerate,
        onOpenViewer,
        aiTextAvailable: true,
      });

      act(() => host.querySelector('[data-lesson-map-diff-toggle="glossary"]').click());
      expect(host.querySelector('[data-lesson-map-diff-menu="glossary"]')).toBeTruthy();
      await act(async () => { host.querySelector('[data-lesson-map-diff-grade-low="glossary"]').click(); });
      expect(handleGenerate).toHaveBeenCalledWith('glossary', null, false, null, { rethrowErrors: true, grade: '3rd Grade' });

      act(() => host.querySelector('[data-lesson-map-diff-toggle="glossary"]').click());
      await act(async () => { host.querySelector('[data-lesson-map-diff-lang="Spanish"]').click(); });
      expect(handleGenerate).toHaveBeenCalledWith('glossary', 'Spanish', false, null, { rethrowErrors: true });

      await act(async () => { host.querySelector('[data-lesson-map-copy-summary]').click(); });
      expect(copiedText).toContain('AlloFlow Lesson Summary — Volcanoes');
      expect(copiedText).toContain('Representation');
      expect(copiedText).toContain('Action & Expression');
      expect(copiedText).toContain('Volcano Vocab');

      // 2. Fresh empty Lesson Map shows saved Recent Passage chip + 1-click load + Clear button
      act(() => root.unmount());
      host.remove();
      const setInputText = vi.fn();
      const setSourceTopic = vi.fn();
      const setGradeLevel = vi.fn();
      mount(Mod.LessonMapView, {
        inputText: '',
        setInputText,
        setSourceTopic,
        setGradeLevel,
        aiTextAvailable: true,
      });
      act(() => host.querySelector('[data-lesson-map-branch="lesson"]').click());
      const recentStrip = host.querySelector('[data-lesson-map-recent-passages]');
      expect(recentStrip).toBeTruthy();
      expect(recentStrip.textContent).toContain('Volcanoes');
      act(() => host.querySelector('[data-lesson-map-recent-passage="0"]').click());
      expect(setInputText).toHaveBeenCalledWith(customPassage);
      expect(setSourceTopic).toHaveBeenCalledWith('Volcanoes');
      expect(setGradeLevel).toHaveBeenCalledWith('5th Grade');

      act(() => host.querySelector('[data-lesson-map-clear-recent-passages]').click());
      expect(host.querySelector('[data-lesson-map-recent-passages]')).toBeNull();
    } finally {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: origClipboard });
    }
  });

  it('previews, opens, removes individual built resources, clears all built with 2-step confirmation, and routes standalone Packets through resolvePacketsPageUrl', () => {
    const handleRestoreView = vi.fn();
    const onOpenViewer = vi.fn();
    const onDeleteBuiltResource = vi.fn();
    const onClearBuiltResources = vi.fn();
    const onSendToReadAlongPacket = vi.fn();
    const resolvePacketsPageUrl = vi.fn((href) => `https://packets.example.test/${href}`);
    const origOpen = window.open;
    const openSpy = vi.fn();
    window.open = openSpy;
    try {
      const builtHistory = [
        { id: 'r1', type: 'glossary', title: 'Photosynthesis Vocab', gradeLevel: '5th Grade', language: 'English', data: [{ term: 'photosynthesis', def: 'How plants make food' }, { term: 'chlorophyll', def: 'Green pigment' }] },
        { id: 'r2', type: 'glossary', title: 'Photosynthesis Vocab (ES)', gradeLevel: '5th Grade', language: 'Spanish', data: [{ term: 'fotosíntesis', def: 'Proceso' }] },
        { id: 'r3', type: 'quiz', title: 'Check for Understanding', gradeLevel: '5th Grade', data: [{ question: 'What pigment captures sunlight?' }] },
      ];
      mount(Mod.LessonMapView, {
        inputText: 'Photosynthesis is how plants turn sunlight and water into glucose and oxygen.',
        history: builtHistory,
        handleRestoreView,
        onOpenViewer,
        onDeleteBuiltResource,
        onClearBuiltResources,
        resolvePacketsPageUrl,
        onSendToReadAlongPacket,
      });

      // Built drawer starts closed, opens on Preview & manage, lists ALL 3 built items (not deduplicated) with snippets
      expect(host.querySelector('[data-lesson-map-built-drawer]')).toBeNull();
      act(() => host.querySelector('[data-lesson-map-manage-built]').click());
      const drawer = host.querySelector('[data-lesson-map-built-drawer]');
      expect(drawer).toBeTruthy();
      expect(drawer.querySelectorAll('[data-lesson-map-drawer-item]')).toHaveLength(3);
      expect(drawer.textContent).toContain('2 terms: photosynthesis, chlorophyll');
      expect(drawer.textContent).toContain('1 question · What pigment captures sunlight?');

      // Per-item Open and Remove work cleanly
      act(() => drawer.querySelector('[data-lesson-map-drawer-open="r2"]').click());
      expect(handleRestoreView).toHaveBeenCalledWith(builtHistory[1]);
      expect(onOpenViewer).toHaveBeenCalledOnce();

      act(() => drawer.querySelector('[data-lesson-map-drawer-delete="r1"]').click());
      expect(onDeleteBuiltResource).toHaveBeenCalledWith(builtHistory[0]);

      // Clear all built requires 2-step inline confirmation
      act(() => drawer.querySelector('[data-lesson-map-clear-built]').click());
      expect(onClearBuiltResources).not.toHaveBeenCalled();
      act(() => drawer.querySelector('[data-lesson-map-clear-built-confirm]').click());
      expect(onClearBuiltResources).toHaveBeenCalledOnce();

      // Packets door clearly separates In-App vs Standalone and resolves URLs through resolvePacketsPageUrl
      act(() => host.querySelector('[data-lesson-map-branch="packets"]').click());
      expect(host.querySelector('[data-lesson-map-packet="packets-hub"]')).toBeTruthy();
      expect(host.querySelector('[data-lesson-map-packet="read-along-handoff"]')).toBeTruthy();

      act(() => host.querySelector('[data-lesson-map-packet="packets-hub"]').click());
      expect(resolvePacketsPageUrl).toHaveBeenCalledWith('packets.html');
      expect(openSpy).toHaveBeenCalledWith('https://packets.example.test/packets.html', '_blank', 'noopener,noreferrer');

      act(() => host.querySelector('[data-lesson-map-packet="read-along-handoff"]').click());
      expect(onSendToReadAlongPacket).toHaveBeenCalledOnce();
    } finally {
      window.open = origOpen;
    }
  });

  it('keeps 6 Recommended boxes by default, expands into Full Workspace purpose filters, supports search/build/pinning of all 22 activities, and surfaces no-AI exceptions cleanly', async () => {
    const handleGenerate = vi.fn().mockResolvedValue(true);
    const onOpenViewer = vi.fn();
    const onOpenWordSounds = vi.fn();
    const passage = 'Photosynthesis converts sunlight, carbon dioxide, and water into glucose and oxygen inside plant chloroplasts.';
    mount(Mod.LessonMapView, {
      inputText: passage,
      sourceTopic: 'Photosynthesis',
      gradeLevel: '5th Grade',
      handleGenerate,
      onOpenViewer,
      onOpenWordSounds,
      aiTextAvailable: true,
    });

    // Default state: only the 6 Recommended cards visible, filter bar collapsed, zero AI badges/legends
    expect(host.querySelectorAll('[data-lesson-map-box]')).toHaveLength(6);
    expect(host.querySelector('[data-lesson-map-activity-filter]')).toBeNull();
    const moreToggle = host.querySelector('[data-lesson-map-more-activities-toggle]');
    expect(moreToggle).toBeTruthy();
    expect(moreToggle.textContent).toContain('16 more');

    // One click expands the filter bar AND switches straight to All tools (22)
    act(() => moreToggle.click());
    expect(host.querySelector('[data-lesson-map-activity-filter]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-purpose-filter="essentials"]').textContent).toContain('Recommended (6)');
    expect(host.querySelector('[data-lesson-map-purpose-filter="access"]').textContent).toContain('Make accessible (10)');
    expect(host.querySelector('[data-lesson-map-purpose-filter="engage"]').textContent).toContain('Engage (7)');
    expect(host.querySelector('[data-lesson-map-purpose-filter="assess"]').textContent).toContain('Assess & deliver (5)');
    expect(host.querySelector('[data-lesson-map-purpose-filter="all"]').textContent).toContain('All tools (22)');
    expect(host.querySelectorAll('[data-lesson-map-box]')).toHaveLength(22);

    // Filter by Make accessible: includes Anchor Chart, Visual Organizer, Note-Taking, and offline Word Sounds (with No AI needed pill)
    act(() => host.querySelector('[data-lesson-map-purpose-filter="access"]').click());
    expect(host.querySelectorAll('[data-lesson-map-box]')).toHaveLength(10);
    expect(host.querySelector('[data-lesson-map-box="anchor-chart"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-box="outline"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-box="note-taking"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-no-ai-badge="ui-tool-wordsounds"]')).toBeTruthy();
    act(() => host.querySelector('[data-lesson-map-generate="ui-tool-wordsounds"]').click());
    expect(onOpenWordSounds).toHaveBeenCalledOnce();

    // Filter by Engage: Timeline, Persona, Concept Sort, Activities & Discussions, Applied Challenge, Math, Interactive Story
    act(() => host.querySelector('[data-lesson-map-purpose-filter="engage"]').click());
    expect(host.querySelectorAll('[data-lesson-map-box]')).toHaveLength(7);
    expect(host.querySelector('[data-lesson-map-box="timeline"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-box="persona"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-box="concept-sort"]')).toBeTruthy();

    // Filter by Assess & deliver: Quiz, DBQ, Lesson Plan, Source Analysis, Standards Alignment Audit
    act(() => host.querySelector('[data-lesson-map-purpose-filter="assess"]').click());
    expect(host.querySelectorAll('[data-lesson-map-box]')).toHaveLength(5);
    expect(host.querySelector('[data-lesson-map-box="dbq"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-box="alignment-report"]')).toBeTruthy();

    // Keyword search matches Full Workspace synonyms ("cornell" -> note-taking) across full catalog
    const searchInput = host.querySelector('[data-lesson-map-activity-search]');
    const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    act(() => {
      nativeSetter.call(searchInput, 'cornell');
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelectorAll('[data-lesson-map-box]')).toHaveLength(1);
    expect(host.querySelector('[data-lesson-map-box="note-taking"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-activity-count]').textContent).toContain('Showing 1 of 22');

    // Clear search and generate an extra activity (Anchor Chart) directly from Step 3
    act(() => host.querySelector('[data-lesson-map-activity-search-clear]').click());
    act(() => host.querySelector('[data-lesson-map-purpose-filter="access"]').click());
    await act(async () => {
      host.querySelector('[data-lesson-map-generate="anchor-chart"]').click();
    });
    expect(handleGenerate).toHaveBeenCalledWith('anchor-chart', null, false, null, expect.objectContaining({ rethrowErrors: true }));
    expect(onOpenViewer).toHaveBeenCalledOnce();

    // Built extra activity stays pinned in Recommended view even when filter bar is closed
    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapView, {
      inputText: passage,
      sourceTopic: 'Photosynthesis',
      gradeLevel: '5th Grade',
      history: [{ id: 'ac-1', type: 'anchor-chart', title: 'Photosynthesis Anchor Chart', gradeLevel: '5th Grade' }],
      aiTextAvailable: true,
    });
    expect(host.querySelectorAll('[data-lesson-map-box]')).toHaveLength(7);
    expect(host.querySelector('[data-lesson-map-box="anchor-chart"] [data-lesson-map-ready-badge="anchor-chart"]')).toBeTruthy();
  });

  it('shows direct offline dictionary & Word Sounds actions when AI is disconnected without adding AI badges when connected', () => {
    const onOpenWordSounds = vi.fn();
    const passage = 'Photosynthesis converts sunlight and water into glucose and oxygen inside plant chloroplasts.';
    mount(Mod.LessonMapView, {
      inputText: passage,
      sourceTopic: 'Photosynthesis',
      gradeLevel: '5th Grade',
      onOpenWordSounds,
      aiTextAvailable: false,
    });

    // Glossary card switches directly to Built-in Dictionary (No AI); AI-only cards clearly state Needs AI
    expect(host.querySelector('[data-lesson-map-box-offline-dict="glossary"]')).toBeTruthy();
    const simpBtn = host.querySelector('[data-lesson-map-generate="simplified"]');
    expect(simpBtn.disabled).toBe(true);
    expect(simpBtn.textContent).toContain('Needs AI');

    // Expanding More activities keeps Word Sounds clickable offline
    act(() => host.querySelector('[data-lesson-map-more-activities-toggle]').click());
    const wsBtn = host.querySelector('[data-lesson-map-generate="ui-tool-wordsounds"]');
    expect(wsBtn.disabled).toBe(false);
    act(() => wsBtn.click());
    expect(onOpenWordSounds).toHaveBeenCalledOnce();
  });

  it('indexes extra activities in the top Tool Finder and AlloBot parsers', async () => {
    const parsed = Mod.parseLessonMapIntent('{"branch":"lesson","boxes":["anchor-chart","timeline","cornell","dbq"],"summary":"Build visual & inquiry tools"}');
    expect(parsed.boxes).toEqual(['anchor-chart', 'timeline', 'note-taking', 'dbq']);

    const callGemini = vi.fn().mockRejectedValue(new Error('offline'));
    mount(Mod.LessonMapView, {
      inputText: 'The American Revolution reshaped colonial governance through key events from 1775 to 1783.',
      sourceTopic: 'American Revolution',
      gradeLevel: '5th Grade',
      callGemini,
      aiTextAvailable: true,
    });

    // Offline AlloBot fallback parser recognizes extra activities (timeline + anchor chart) and surfaces them in Step 3
    const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    const botInput = host.querySelector('#lesson-map-bot-input');
    act(() => {
      nativeSetter.call(botInput, 'Build a 5th grade timeline and anchor chart on the American Revolution');
      botInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      host.querySelector('[data-lesson-map-bot-submit]').click();
    });
    const planBox = host.querySelector('[data-lesson-map-bot-preview]');
    expect(planBox).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-box="timeline"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-box="anchor-chart"]')).toBeTruthy();

    // Top / Tool Finder matches extra activities and opens Step 3's filter bar when picked
    const finder = host.querySelector('[data-lesson-map-tool-finder-input]');
    act(() => {
      finder.focus();
      nativeSetter.call(finder, 'anchor chart');
      finder.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const option = host.querySelector('[data-lesson-map-finder-pick="box:anchor-chart"]');
    expect(option).toBeTruthy();
    act(() => option.click());
    expect(host.querySelector('[data-lesson-map-activity-filter]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-box="anchor-chart"]')).toBeTruthy();
  });
});

describe('Lesson Map host & build wiring', () => {
  it('wires LessonMapView, LessonMapRail, lazy loader, header toggle, and default role entry cleanly in AlloFlowANTI.txt', () => {
    const fs = require('node:fs');
    const hostSrc = fs.readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
    expect(hostSrc).toContain("window.__alloLazyLessonMapView");
    expect(hostSrc).toContain('moduleKey="LessonMapView"');
    expect(hostSrc).toContain('window.AlloModules?.LessonMapRail');
    expect(hostSrc).toContain("lessonMapSurface === 'viewer' && window.AlloModules?.LessonMapRail");
    expect(hostSrc).toContain('generationStep,');
    expect(hostSrc).toContain('onToggleLessonMap={isTeacherMode ? handleToggleLessonMap : null}');
    expect(hostSrc).toContain("localStorage.getItem('alloflow_lesson_map_mode')");
    expect(hostSrc).toContain('setLessonMapMode(shouldStartInLessonMap);');
    expect(hostSrc).toContain("if (shouldStartInLessonMap) setLessonMapSurface('map');");
    expect(hostSrc).toContain("(isTeacherMode && lessonMapMode && lessonMapSurface === 'map') ? 'hidden'");
  });
});
