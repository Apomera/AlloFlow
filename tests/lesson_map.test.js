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

    expect(handleGenerate).toHaveBeenCalledWith('glossary', null, false, expect.stringContaining('chlorophyll'), { rethrowErrors: true });
    expect(setSourceTopic).toHaveBeenCalledWith('chlorophyll, stomata, glucose');
    expect(setInputText).toHaveBeenCalledWith(expect.stringContaining('chlorophyll, stomata, glucose'));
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
    expect(handleGenerate).toHaveBeenCalledWith('glossary', 'Spanish', false, expect.stringContaining('photosynthesis'), { rethrowErrors: true });

    // Theme CSS registers dark & high-contrast rules for warn/ready banners, progress track, and kbd
    const lmCss = document.getElementById('allo-lesson-map-css')?.textContent || '';
    expect(lmCss).toContain('.lm-warn-banner');
    expect(lmCss).toContain('.lm-ready-banner');
    expect(lmCss).toContain('.lm-progress-track');
    expect(lmCss).toContain('.lm-kbd');
  });
});

describe('Lesson Map host & build wiring', () => {
  it('wires LessonMapView, LessonMapRail, lazy loader, header toggle, and default role entry cleanly in AlloFlowANTI.txt', () => {
    const fs = require('node:fs');
    const hostSrc = fs.readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
    expect(hostSrc).toContain("window.__alloLazyLessonMapView");
    expect(hostSrc).toContain('moduleKey="LessonMapView"');
    expect(hostSrc).toContain('window.AlloModules?.LessonMapRail');
    expect(hostSrc).toContain('onToggleLessonMap={isTeacherMode ? handleToggleLessonMap : null}');
    expect(hostSrc).toContain("localStorage.getItem('alloflow_lesson_map_mode')");
    expect(hostSrc).toContain('setLessonMapMode(shouldStartInLessonMap);');
    expect(hostSrc).toContain("if (shouldStartInLessonMap) setLessonMapSurface('map');");
    expect(hostSrc).toContain("(isTeacherMode && lessonMapMode && lessonMapSurface === 'map') ? 'hidden'");
  });
});
