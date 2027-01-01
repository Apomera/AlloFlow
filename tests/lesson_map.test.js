import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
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
  // 2026-12-10: the map keeps a work draft and a pack-run record in this browser now (what was typed to AlloBot, a plan not
  // yet approved, the pack's boxes, the Single Tool list, an unfinished pack). tests/lesson_map_work_autosave_2026_12_10.test.js
  // covers that. Every mount in this file stands for a first visit, so both are put away before it.
  try { localStorage.removeItem('alloflow_lesson_map_work_draft'); localStorage.removeItem('alloflow_lesson_map_pack_run'); } catch (_) {}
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
    const lessonBox = host.querySelector('[data-lesson-map-branch="lesson"]');
    const grabBox = host.querySelector('[data-lesson-map-branch="grab"]');
    const packetsBox = host.querySelector('[data-lesson-map-branch="packets"]');
    const botBox = host.querySelector('[data-lesson-map-allobot]');
    const finderBox = host.querySelector('[data-lesson-map-tool-finder]');
    expect(lessonBox).toBeTruthy();
    expect(grabBox).toBeTruthy();
    expect(packetsBox).toBeTruthy();
    expect(botBox).toBeTruthy();
    expect(finderBox).toBeTruthy();
    // All three path boxes appear above "Or just tell AlloBot...", followed by the quiet tool finder.
    expect(lessonBox.compareDocumentPosition(botBox) & window.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(grabBox.compareDocumentPosition(botBox) & window.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(packetsBox.compareDocumentPosition(botBox) & window.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(botBox.compareDocumentPosition(finderBox) & window.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    act(() => lessonBox.click());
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
        inlineFailure: true,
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
    expect(host.textContent).toContain('1 box(es) did not finish: Check Understanding');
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

  it('keeps AlloBot visible as an offline planner, disables Write with AI, and avoids AI bait-and-switch when AI is unavailable', () => {
    const onOpenAiSettings = vi.fn();
    const callGemini = vi.fn();
    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis is the process plants use to turn sunlight into food.',
      callGemini,
      onOpenAiSettings,
      aiTextAvailable: false,
    });
    expect(host.querySelector('[data-lesson-map-allobot]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-allobot-offline-badge]')).toBeTruthy();
    const step3Hint = host.querySelector('[data-lesson-map-step3-ai-hint]');
    expect(step3Hint).toBeTruthy();
    act(() => step3Hint.querySelector('[data-lesson-map-connect-ai]').click());
    expect(onOpenAiSettings).toHaveBeenCalledOnce();
    act(() => host.querySelector('[data-lesson-map-edit-source]').click());
    expect(host.querySelector('[data-lesson-map-source="write_ai"]').disabled).toBe(true);
    expect(host.querySelector('[data-lesson-map-source="paste"]').disabled).toBe(false);
    expect(callGemini).not.toHaveBeenCalled();
  });

  it('fails closed on unknown AI capability, detects Arabic and English bilingual pairs, and wires See a finished lesson', async () => {
    const prevCap = window.__alloResolveAiCapability;
    const prevUsable = window.__alloAiUsable;
    delete window.__alloResolveAiCapability;
    delete window.__alloAiUsable;
    try {
      const onLoadFinishedExample = vi.fn().mockResolvedValue(undefined);
      mount(Mod.LessonMapView, {
        inputText: '',
        onLoadFinishedExample,
      });
      // Fail-closed: unknown AI shows offline badge rather than assuming AI is available
      expect(host.querySelector('[data-lesson-map-allobot-offline-badge]')).toBeTruthy();
      const exBtn = host.querySelector('[data-lesson-map-finished-example]');
      expect(exBtn).toBeTruthy();
      await act(async () => { exBtn.click(); });
      expect(onLoadFinishedExample).toHaveBeenCalledOnce();

      // Bilingual pair detection for "Arabic and English"
      const parsed = Mod.parseLessonMapIntent(
        { branch: 'lesson', language: 'Arabic and English', boxes: ['simplified'], summary: 'Bilingual lesson' },
        { userQuery: '5th grade water cycle in Arabic and English' }
      );
      expect(parsed.language).toBe('Arabic');
      expect(parsed.packAction).toBe('bilingual-pair');
    } finally {
      if (prevCap !== undefined) window.__alloResolveAiCapability = prevCap;
      if (prevUsable !== undefined) window.__alloAiUsable = prevUsable;
    }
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

    act(() => host.querySelector('[data-lesson-map-back]').click());
    expect(onBackToMap).toHaveBeenCalledOnce();

    // Active resource is shown directly in the 1-row rail; clicking opens the resource switcher
    act(() => host.querySelector('[data-lesson-map-rail-picker="simplified"]').click());
    expect(host.querySelector('[data-lesson-map-rail-switcher-menu]')).toBeTruthy();
    act(() => host.querySelector('[data-lesson-map-rail-switcher-menu] [data-lesson-map-rail-item="simplified"]').click());
    expect(onOpenResource).toHaveBeenCalledWith(item);

    act(() => host.querySelector('[data-lesson-map-rail-picker="simplified"]').click());
    act(() => host.querySelector('[data-lesson-map-rail-switcher-menu] [data-lesson-map-rail-item="math-fluency-probe"]').click());
    expect(onOpenResource).toHaveBeenCalledWith(mathItem);

    act(() => host.querySelector('[data-lesson-map-rail-picker="simplified"]').click());
    act(() => host.querySelector('[data-lesson-map-rail-switcher-menu] [data-lesson-map-rail-next="glossary"]').click());
    expect(onGenerateNext).toHaveBeenCalledWith('glossary');

    // Open "+ More" menu on rail for unbuilt boxes, Teach Live, and Full Workspace
    act(() => host.querySelector('[data-lesson-map-rail-more]').click());
    expect(host.querySelector('[data-lesson-map-rail-more-menu]')).toBeTruthy();
    act(() => host.querySelector('[data-lesson-map-rail-live]').click());
    expect(onOpenTeachLive).toHaveBeenCalledOnce();

    act(() => host.querySelector('[data-lesson-map-rail-more]').click());
    act(() => host.querySelector('[data-lesson-map-rail-pick="quiz"]').click());
    expect(onGenerateNext).toHaveBeenCalledWith('quiz');
    expect(host.querySelector('[data-lesson-map-rail-more-menu]')).toBeNull();

    act(() => host.querySelector('[data-lesson-map-rail-more]').click());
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
    expect(host.querySelector('[data-lesson-map-step4-summary]').textContent).toBe('1 resource in this lesson.');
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
    expect(handleGenerate).toHaveBeenCalledWith('glossary', null, false, null, { rethrowErrors: true, inlineFailure: true });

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
    expect(host.querySelector('[data-lesson-map-term-count]').textContent).toBe('6 terms');
    expect(host.querySelector('[data-lesson-map-draft-resume="glossary"]').textContent).toContain('6 terms');
    expect(host.querySelector('[data-lesson-map-grab-chain]')).toBeTruthy();
    await act(async () => {
      host.querySelector('[data-lesson-map-grab-chain-btn="quiz"]').click();
    });
    expect(handleGenerate).toHaveBeenCalledWith('quiz', null, false, null, { rethrowErrors: true, inlineFailure: true });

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
      inlineFailure: true,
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
    expect(setInputText).not.toHaveBeenCalled();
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
    expect(handleGenerate).toHaveBeenCalledWith('simplified', null, false, null, { rethrowErrors: true, inlineFailure: true, grade: '3rd Grade' });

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
      toolOptions: { dokLevel: 'Level 2: Skill/Concept' },
      history: [v1, v2],
      aiTextAvailable: true,
    });

    // 1. Step 1 reading-level badge reflects the adaptation gap to 3rd Grade
    const gapPill = host.querySelector('[data-lesson-map-reading-level]');
    expect(gapPill).toBeTruthy();
    expect(gapPill.textContent).toContain('→ 3rd');

    // 2. Step 2 More options button surfaces "(3 active)" badge (1 DOK + 2 interests; Reading format lives on Step 3 card)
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
    expect(handleGenerate).toHaveBeenCalledWith('simplified', 'Spanish', false, null, { rethrowErrors: true, inlineFailure: true });

    // 3. Grab & Go shows cleaned unique term count in Built-in Dictionary mode & 1-click Clear button
    act(() => host.querySelector('[data-lesson-map-branch="grab"]').click());
    act(() => host.querySelector('[data-lesson-map-grab-dict-toggle]').click());
    const ta = host.querySelector('#lesson-map-grab-input');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, '- stomata\n- chlorophyll\n- stomata');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelector('[data-lesson-map-term-count]').textContent).toBe('2 unique terms after cleanup');
    act(() => {
      Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set.call(ta, 'stomata, stomata');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelector('[data-lesson-map-term-count]').textContent).toBe('1 unique term after cleanup');
    expect(host.querySelector('[data-lesson-map-draft-resume="glossary"]').textContent).toMatch(/1 term\s*→/);
    act(() => {
      Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set.call(ta, 'stomata');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelector('[data-lesson-map-term-count]').textContent).toBe('1 term');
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
    expect(host.querySelector('[data-lesson-map-step4-summary]').textContent).toMatch(/^1 resource to .*at home\.$/);

    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapView, {
      isIndependentMode: true,
      inputText: 'Active recall strengthens long-term memory pathways far more than rereading notes.',
      history: [{ id: 'i1', type: 'simplified', title: 'Adapted Reading' }],
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-step4-summary]').textContent).toMatch(/^1 resource to .*for studying\.$/);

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
    expect(host.querySelector('[data-lesson-map-rail-progress]').textContent).toBe('2 of 6 suggestions ready');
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
      setter.call(botInput, '3rd grade Spanish story connected to Space');
      botInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelector('[data-lesson-map-bot-clear]')).toBeTruthy();
    await act(async () => { host.querySelector('[data-lesson-map-bot-submit]').click(); });
    expect(host.querySelector('[data-lesson-map-bot-format-pill]').textContent).toContain('Narrative');
    await act(async () => { host.querySelector('[data-lesson-map-bot-apply-build]').click(); });
    expect(handleGenerate).toHaveBeenCalledWith('simplified', 'Spanish', false, null, {
      rethrowErrors: true,
      inlineFailure: true,
      grade: '3rd Grade',
      textFormat: 'Narrative',
      studentInterests: ['Space']
    });
    expect(handleGenerate).toHaveBeenCalledWith('glossary', 'Spanish', false, null, {
      rethrowErrors: true,
      inlineFailure: true,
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
    expect(tieredGen).toHaveBeenNthCalledWith(1, 'simplified', null, false, null, { rethrowErrors: true, inlineFailure: true, grade: '3rd Grade' });
    expect(tieredGen).toHaveBeenNthCalledWith(2, 'simplified', null, false, null, { rethrowErrors: true, inlineFailure: true, grade: '7th Grade' });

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
    expect(biGen).toHaveBeenCalledWith('simplified', 'Spanish', false, null, { rethrowErrors: true, inlineFailure: true, grade: '5th Grade' });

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
    expect(css).toContain('html.dark [data-lesson-map-rail="true"] .lm-rail-chip');
    expect(css).toContain('[data-reading-theme="dark"] [data-lesson-map="true"] .lm-card');
    expect(css).toContain('[data-reading-theme="highContrast"] [data-lesson-map="true"] .lm-card');
    expect(css).toContain('[data-reading-theme="highContrast"] [data-lesson-map="true"] button:disabled');
    expect(css).toContain('[data-reading-theme="highContrast"] [data-lesson-map="true"] button:hover:not(:disabled)');
    expect(css).toContain('[data-lesson-map-rail="true"] .text-\\[11px\\]');
    const lmSrc = readFileSync(resolve(process.cwd(), 'view_lesson_map_source.jsx'), 'utf8');
    expect(lmSrc).not.toMatch(/\btext-(?:left|right)\b/);
    expect(lmSrc).not.toMatch(/\b(?:ml|mr|pl|pr)-(?!0\b)\d/);
    expect(lmSrc).not.toMatch(/\b(?:right|left)-(?!0\b)\d/);
    expect(css).toContain('[data-reading-theme="highContrast"] [data-lesson-map="true"] .lm-input::placeholder');
    expect(css).toContain('[data-reading-theme="dark"] [data-lesson-map="true"] .lm-build-modes button[aria-pressed="true"]');
    expect(css).toContain('[data-reading-theme="highContrast"] [data-lesson-map="true"] .lm-build-modes button[aria-pressed="true"]');
    expect(css).toContain('[data-reading-theme="highContrast"] [data-lesson-map="true"] [data-lesson-map-to-activities]');
    expect(css).toContain('[data-reading-theme="highContrast"] [data-lesson-map="true"] :is([data-lesson-map-finder-clear],[data-lesson-map-bot-clear],[data-lesson-map-activity-search-clear])');
    expect(lmSrc).not.toMatch(/\b(?:end-2\.5|end-3|pe-7|pe-9)\b/);
    expect(lmSrc).toContain('className="lm-muted absolute end-0 top-1/2 -translate-y-1/2 inline-flex min-h-11 min-w-11');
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
    const setDokLevel = vi.fn();
    const setUniversalImageStyle = vi.fn();
    mount(Mod.LessonMapView, {
      inputText: passage,
      gradeLevel: '4th Grade',
      textFormat: 'Narrative',
      studentInterests: ['Space'],
      setTextFormat,
      setStudentInterests,
      toolOptions: {
        dokLevel: 'Level 2: Skill/Concept',
        setDokLevel,
        universalImageStyle: 'Watercolor',
        setUniversalImageStyle,
      },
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
    expect(setTextFormat).not.toHaveBeenCalled();
    expect(setDokLevel).toHaveBeenCalledWith('');
    expect(setUniversalImageStyle).toHaveBeenCalledWith('');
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
      expect(handleGenerate).toHaveBeenCalledWith('glossary', null, false, null, { rethrowErrors: true, inlineFailure: true, grade: '3rd Grade' });

      act(() => host.querySelector('[data-lesson-map-diff-toggle="glossary"]').click());
      await act(async () => { host.querySelector('[data-lesson-map-diff-lang="Spanish"]').click(); });
      expect(handleGenerate).toHaveBeenCalledWith('glossary', 'Spanish', false, null, { rethrowErrors: true, inlineFailure: true });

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

  it('leads history with the passage, keeping unique headings and the original reading intact', () => {
    const passage = '## Water  (A+B)?\r\n\r\nWater moves through the air.';
    const history = [
      { id: 'same', type: 'simplified', title: 'Water (A+B)?', data: passage },
      { id: 'different', type: 'simplified', title: 'Plants', data: '### In the garden\nLeaves make sugar.' },
      { id: 'literal', type: 'simplified', title: 'Order', data: '#1 comes first.' },
    ];
    const handleRestoreView = vi.fn();
    mount(Mod.LessonMapView, { inputText: 'The water cycle.', history, handleRestoreView, onOpenViewer: vi.fn() });
    act(() => host.querySelector('[data-lesson-map-manage-built]').click());
    const preview = id => host.querySelector('[data-lesson-map-drawer-item="' + id + '"] p').textContent;
    expect(preview('same')).toBe('Water moves through the air.');
    expect(preview('different')).toBe('In the garden Leaves make sugar.');
    expect(preview('literal')).toBe('#1 comes first.');
    act(() => host.querySelector('[data-lesson-map-drawer-open="same"]').click());
    expect(handleRestoreView).toHaveBeenCalledWith(expect.objectContaining({ data: passage }));
  });

  it('previews, opens, removes individual built resources, clears all built with 2-step confirmation, and routes standalone Packets through resolvePacketsPageUrl', () => {
    const handleRestoreView = vi.fn();
    const onOpenViewer = vi.fn();
    const onDeleteBuiltResource = vi.fn();
    const onClearBuiltResources = vi.fn();
    const onSendToReadAlongPacket = vi.fn();
    const resolvePacketsPageUrl = vi.fn((href) => `https://packets.example.test/${href}`);
    const origOpen = window.open;
      const fakeWin = { opener: window };
      const openSpy = vi.fn(() => fakeWin);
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
      expect(openSpy).toHaveBeenCalledWith('https://packets.example.test/packets.html', '_blank');
      expect(fakeWin.opener).toBeNull();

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
    expect(hostSrc).toContain('toolOptions: {');
    expect(hostSrc).toContain('outlineType, setOutlineType');
    expect(hostSrc).toContain('noteTakingTemplateType, setNoteTakingTemplateType');
    expect(hostSrc).toContain('standardsInput, setStandardsInput');

    const dispSrc = fs.readFileSync(resolve('generate_dispatcher_source.jsx'), 'utf8');
    expect(dispSrc).toContain("textFormat === 'Narrative Story' || textFormat === 'Narrative'");
    expect(dispSrc).toContain("'frameType'");
    expect(dispSrc).toContain("'visualLayoutMode'");
    expect(dispSrc).toContain("'leveledTextLength'");
  });
});

describe('Lesson Map generation subtypes & Step 4 Curriculum Audit action', () => {
  const selectVal = (el, val) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
    setter.call(el, val);
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const inputVal = (el, val) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(el, val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };

  it('exposes all 15 Visual Organizer subtypes, syncs host setter, and passes outlineType + customInstructions on Build', async () => {
    const handleGenerate = vi.fn(async () => {});
    const setOutlineType = vi.fn();
    const setOutlineCustomInstructions = vi.fn();
    mount(Mod.LessonMapView, {
      inputText: 'Plants convert sunlight into chemical energy through photosynthesis while animals break down glucose during cellular respiration.',
      handleGenerate,
      aiTextAvailable: true,
      toolOptions: { setOutlineType, setOutlineCustomInstructions },
    });

    act(() => host.querySelector('[data-lesson-map-more-activities-toggle]').click());
    const sel = host.querySelector('[data-lesson-map-subtype="outline"]');
    expect(sel).toBeTruthy();
    expect(sel.options.length).toBe(15);
    const values = Array.from(sel.options).map(o => o.value);
    expect(values).toEqual(expect.arrayContaining([
      'Venn Diagram', 'T-Chart', 'Fishbone', 'Structured Outline', 'Key Concept Map',
      'Flow Chart', 'Cause and Effect', 'Problem Solution', 'Frayer Model',
      'KWL Chart', 'Claim-Evidence-Reasoning', 'Story Map', 'See-Think-Wonder',
      '3D Concept Space', 'Memory Palace',
    ]));

    act(() => selectVal(sel, 'Frayer Model'));
    expect(setOutlineType).toHaveBeenCalledWith('Frayer Model');

    act(() => host.querySelector('[data-lesson-map-options-toggle="outline"]').click());
    const customInput = host.querySelector('[data-lesson-map-opt-input="outline-custom"]');
    expect(customInput).toBeTruthy();
    act(() => inputVal(customInput, 'Focus on chlorophyll and stomata'));
    expect(setOutlineCustomInstructions).toHaveBeenCalledWith('Focus on chlorophyll and stomata');

    await act(async () => {
      host.querySelector('[data-lesson-map-generate="outline"]').click();
    });
    expect(handleGenerate).toHaveBeenCalledWith('outline', null, false, null, {
      rethrowErrors: true,
      inlineFailure: true,
      outlineType: 'Frayer Model',
      customInstructions: 'Focus on chlorophyll and stomata',
    });
  });

  it('uses localized source instructions for both visible and accessible DBQ hints', () => {
    const pack = JSON.parse(require('node:fs').readFileSync(resolve('lang/spanish_latin_america.js'), 'utf8'));
    mount(Mod.LessonMapView, {
      inputText: 'Compare the two accounts of the same historical event.',
      handleGenerate: vi.fn(), aiTextAvailable: true,
      t: key => key.split('.').reduce((o, k) => o?.[k], pack) || key,
    });
    act(() => host.querySelector('[data-lesson-map-more-activities-toggle]').click());
    const select = host.querySelector('[data-lesson-map-subtype="dbq"]');
    for (const [mode, name, hint] of [['links', 'dbq-links', pack.dbq.links_hint], ['custom', 'dbq-custom-docs', pack.dbq.sources_hint]]) {
      act(() => {
        select.value = mode;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      });
      const field = host.querySelector('[data-lesson-map-suboption="' + name + '"]');
      expect(field.placeholder).toBe(hint);
      expect(field.getAttribute('aria-label')).toBe(hint);
    }
  });

  it('exposes subtype pickers across all configurable Lesson Map boxes (formats, notes, anchor, quiz, frames, math, memory, applied, image, timeline, dbq, sort, persona, adventure, glossary, faq, analysis, plan, audit)', async () => {
    const handleGenerate = vi.fn(async () => {});
    const onLaunchMathFluency = vi.fn();
    const onLaunchFluencyMaze = vi.fn();
    mount(Mod.LessonMapView, {
      inputText: 'Water evaporates from oceans, condenses into clouds, and falls back to Earth as precipitation.',
      handleGenerate,
      onLaunchMathFluency,
      onLaunchFluencyMaze,
      aiTextAvailable: true,
    });

    act(() => host.querySelector('[data-lesson-map-more-activities-toggle]').click());

    // Exact Full Workspace subtype counts across every configurable box
    expect(host.querySelector('[data-lesson-map-subtype="simplified"]').options.length).toBe(9);
    expect(host.querySelector('[data-lesson-map-subtype="outline"]').options.length).toBe(15);
    expect(host.querySelector('[data-lesson-map-subtype="note-taking"]').options.length).toBe(6);
    expect(host.querySelector('[data-lesson-map-subtype="anchor-chart"]').options.length).toBe(12);
    expect(host.querySelector('[data-lesson-map-subtype="brainstorm"]').options.length).toBe(4);
    expect(host.querySelector('[data-lesson-map-subtype="quiz"]').options.length).toBe(6);
    expect(host.querySelector('[data-lesson-map-subtype="sentence-frames"]').options.length).toBe(3);
    expect(host.querySelector('[data-lesson-map-subtype="math"]').options.length).toBe(8);
    expect(host.querySelector('[data-lesson-map-subtype="memory-aid"]').options.length).toBe(9);
    expect(host.querySelector('[data-lesson-map-subtype="applied-challenge"]').options.length).toBe(6);
    expect(host.querySelector('[data-lesson-map-subtype="image"]').options.length).toBe(6);
    expect(host.querySelector('[data-lesson-map-subtype="timeline"]').options.length).toBe(9);
    expect(host.querySelector('[data-lesson-map-subtype="dbq"]').options.length).toBe(5);
    expect(host.querySelector('[data-lesson-map-subtype="concept-sort"]').options.length).toBe(3);
    expect(host.querySelector('[data-lesson-map-subtype="persona"]').options.length).toBe(2);
    expect(host.querySelector('[data-lesson-map-subtype="adventure"]').options.length).toBe(3);
    expect(host.querySelector('[data-lesson-map-subtype="faq"]').options.length).toBe(4);
    expect(host.querySelector('[data-lesson-map-subtype="glossary"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-subtype="analysis"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-options-toggle="lesson-plan"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-options-toggle="alignment-report"]')).toBeTruthy();

    // Activities & Discussions -> Discussion Kit -> Socratic Seminar
    act(() => selectVal(host.querySelector('[data-lesson-map-subtype="brainstorm"]'), 'discussion'));
    const protoSel = host.querySelector('[data-lesson-map-suboption="brainstorm-protocol"]');
    expect(protoSel).toBeTruthy();
    act(() => selectVal(protoSel, 'socratic-seminar'));
    await act(async () => { host.querySelector('[data-lesson-map-generate="brainstorm"]').click(); });
    expect(handleGenerate).toHaveBeenLastCalledWith('brainstorm', null, false, null, {
      rethrowErrors: true,
      inlineFailure: true,
      activityMode: 'discussion',
      activityConfig: { protocol: 'socratic-seminar', groupSize: 4 },
    });

    // Activities & Discussions -> Simulation dispatches gemini-bridge
    act(() => selectVal(host.querySelector('[data-lesson-map-subtype="brainstorm"]'), 'simulation'));
    act(() => selectVal(host.querySelector('[data-lesson-map-suboption="brainstorm-sim-type"]'), 'physics'));
    await act(async () => { host.querySelector('[data-lesson-map-generate="brainstorm"]').click(); });
    expect(handleGenerate).toHaveBeenLastCalledWith('gemini-bridge', null, false, null, {
      rethrowErrors: true,
      inlineFailure: true,
      bridgeSimType: 'physics',
      bridgeStepCount: 5,
    });

    // Math Practice -> Fluency Probes / Maze route directly to offline launchers
    act(() => selectVal(host.querySelector('[data-lesson-map-subtype="math"]'), 'Fluency Probes'));
    await act(async () => { host.querySelector('[data-lesson-map-generate="math"]').click(); });
    expect(onLaunchMathFluency).toHaveBeenCalledOnce();

    act(() => selectVal(host.querySelector('[data-lesson-map-subtype="math"]'), 'Fluency Maze'));
    await act(async () => { host.querySelector('[data-lesson-map-generate="math"]').click(); });
    expect(onLaunchFluencyMaze).toHaveBeenCalledOnce();

    // Note-Taking -> Lab Report + Anchor Chart -> Misconception + Quiz -> Pre-Check + Visuals
    act(() => selectVal(host.querySelector('[data-lesson-map-subtype="note-taking"]'), 'lab-report'));
    await act(async () => { host.querySelector('[data-lesson-map-generate="note-taking"]').click(); });
    expect(handleGenerate).toHaveBeenLastCalledWith('note-taking', null, false, null, {
      rethrowErrors: true,
      inlineFailure: true,
      templateType: 'lab-report',
    });

    act(() => selectVal(host.querySelector('[data-lesson-map-subtype="anchor-chart"]'), 'misconception'));
    await act(async () => { host.querySelector('[data-lesson-map-generate="anchor-chart"]').click(); });
    expect(handleGenerate).toHaveBeenLastCalledWith('anchor-chart', null, false, null, {
      rethrowErrors: true,
      inlineFailure: true,
      chartType: 'misconception',
    });

    act(() => selectVal(host.querySelector('[data-lesson-map-subtype="quiz"]'), 'pre-check'));
    act(() => host.querySelector('[data-lesson-map-options-toggle="quiz"]').click());
    act(() => selectVal(host.querySelector('[data-lesson-map-opt-input="quiz-visuals"]'), 'question'));
    await act(async () => { host.querySelector('[data-lesson-map-generate="quiz"]').click(); });
    expect(handleGenerate).toHaveBeenLastCalledWith('quiz', null, false, null, expect.objectContaining({
      rethrowErrors: true,
      quizMode: 'pre-check',
      mcqVisualMode: 'question',
    }));

    // Concept Illustration -> Labeled Diagram + Watercolor art style
    act(() => selectVal(host.querySelector('[data-lesson-map-subtype="image"]'), 'labeled-diagram'));
    act(() => host.querySelector('[data-lesson-map-options-toggle="image"]').click());
    act(() => selectVal(host.querySelector('[data-lesson-map-opt-input="image-style"]'), 'Watercolor'));
    await act(async () => { host.querySelector('[data-lesson-map-generate="image"]').click(); });
    expect(handleGenerate).toHaveBeenLastCalledWith('image', null, false, null, expect.objectContaining({
      rethrowErrors: true,
      visualLayoutMode: 'labeled-diagram',
      visualStyle: 'Watercolor',
    }));
  });

  it('forwards per-tool subtypes in Pack mode and detects subtypes in AlloBot / offline goal parsing', async () => {
    const parsed = Mod.parseLessonMapIntent(JSON.stringify({
      branch: 'lesson',
      boxes: ['outline', 'note-taking', 'brainstorm'],
      subtypes: { outlineType: 'KWL Chart', noteTakingTemplateType: 'double-entry', activityMode: 'discussion', discussionProtocol: 'gallery-walk' },
      summary: 'KWL chart, double-entry notes, and a gallery walk.',
    }));
    expect(parsed.subtypes).toEqual({
      outlineType: 'KWL Chart',
      noteTakingTemplateType: 'double-entry',
      activityMode: 'discussion',
      discussionProtocol: 'gallery-walk',
    });

    const handleGenerate = vi.fn(async () => {});
    const callGemini = vi.fn().mockRejectedValue(new Error('offline'));
    mount(Mod.LessonMapView, {
      inputText: 'Plate tectonics describes how Earth lithosphere plates collide, separate, and slide past each other.',
      handleGenerate,
      callGemini,
      aiTextAvailable: true,
    });

    const botInput = host.querySelector('#lesson-map-bot-input');
    act(() => inputVal(botInput, 'Build a 7th grade Frayer model and a Socratic seminar on plate tectonics'));
    await act(async () => { host.querySelector('[data-lesson-map-bot-submit]').click(); });

    expect(host.querySelector('[data-lesson-map-bot-subtype-pill="outlineType"]').textContent).toContain('Frayer Model');
    expect(host.querySelector('[data-lesson-map-bot-subtype-pill="discussionProtocol"]').textContent).toContain('socratic seminar');

    await act(async () => { host.querySelector('[data-lesson-map-bot-apply-build]').click(); });
    expect(handleGenerate).toHaveBeenCalledWith('outline', null, false, null, expect.objectContaining({
      rethrowErrors: true,
      inlineFailure: true,
      grade: '7th Grade',
      outlineType: 'Frayer Model',
    }));
    expect(handleGenerate).toHaveBeenCalledWith('brainstorm', null, false, null, expect.objectContaining({
      rethrowErrors: true,
      inlineFailure: true,
      grade: '7th Grade',
      activityMode: 'discussion',
      activityConfig: { protocol: 'socratic-seminar', groupSize: 4 },
    }));
  });

  it('surfaces Step 4 "Audit this lesson" for teachers, opens existing Curriculum Audit with score, and supports Re-audit', async () => {
    const handleGenerate = vi.fn(async () => {});
    const handleRestoreView = vi.fn();
    const onOpenViewer = vi.fn();

    mount(Mod.LessonMapView, {
      inputText: 'Ecosystems depend on producers, consumers, and decomposers cycling matter and energy.',
      history: [{ id: 's1', type: 'simplified', title: 'Adapted Reading', gradeLevel: '5th Grade' }],
      handleGenerate,
      handleRestoreView,
      onOpenViewer,
      aiTextAvailable: true,
    });

    const auditBtn = host.querySelector('[data-lesson-map-step4-audit]');
    expect(auditBtn).toBeTruthy();
    expect(auditBtn.textContent).toContain('Audit this lesson');
    expect(host.querySelector('[data-lesson-map-step4-reaudit]')).toBeNull();

    await act(async () => { auditBtn.click(); });
    expect(handleGenerate).toHaveBeenCalledWith('alignment-report', null, false, null, { rethrowErrors: true, inlineFailure: true });

    // Once an audit exists, Step 4 displays its score, opens it on click, and offers Re-audit
    act(() => root.unmount());
    host.remove();
    const auditItem = {
      id: 'audit-1',
      type: 'alignment-report',
      title: 'Curriculum Audit',
      data: { comprehensive: { overall: { score: 86, label: 'Ready' } } },
    };
    mount(Mod.LessonMapView, {
      inputText: 'Ecosystems depend on producers, consumers, and decomposers cycling matter and energy.',
      history: [
        { id: 's1', type: 'simplified', title: 'Adapted Reading', gradeLevel: '5th Grade' },
        auditItem,
      ],
      handleGenerate,
      handleRestoreView,
      onOpenViewer,
      aiTextAvailable: true,
    });

    const viewAuditBtn = host.querySelector('[data-lesson-map-step4-audit]');
    expect(viewAuditBtn.textContent).toContain('Lesson Audit');
    expect(viewAuditBtn.textContent).toContain('86/100');
    act(() => viewAuditBtn.click());
    expect(handleRestoreView).toHaveBeenCalledWith(auditItem);

    const reauditBtn = host.querySelector('[data-lesson-map-step4-reaudit]');
    expect(reauditBtn).toBeTruthy();
    await act(async () => { reauditBtn.click(); });
    expect(handleGenerate).toHaveBeenLastCalledWith('alignment-report', null, false, null, { rethrowErrors: true, inlineFailure: true });

    // Hidden in Family and Independent modes
    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapView, {
      isParentMode: true,
      inputText: 'Ecosystems depend on producers, consumers, and decomposers cycling matter and energy.',
      history: [{ id: 's1', type: 'simplified', title: 'Simpler Reading' }],
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-step4-audit]')).toBeNull();
  });

  it('tracks subtypes in +New diff hints and Pack Mode skip-already-ready without false skips', async () => {
    const generated = [];
    const handleGenerate = vi.fn(async (type, _l, _k, _t, cfg) => { generated.push({ type, cfg }); });
    const builtVenn = {
      id: 'out-venn',
      type: 'outline',
      title: 'Visual Organizer',
      gradeLevel: '5th Grade',
      language: 'English',
      config: { outlineType: 'Venn Diagram' },
    };

    mount(Mod.LessonMapView, {
      inputText: 'Plants use photosynthesis while animals rely on cellular respiration to release energy.',
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'English',
      history: [builtVenn],
      handleGenerate,
      aiTextAvailable: true,
    });

    // Built extra outline card is auto-pinned in Step 3 even in default Recommended view
    const newBtn = host.querySelector('[data-lesson-map-new-version="outline"]');
    expect(newBtn).toBeTruthy();
    expect(newBtn.textContent.trim()).toBe('+ New');

    // Switch Visual Organizer subtype to KWL Chart -> + New immediately reflects "(KWL Chart)"
    const outlineSel = host.querySelector('[data-lesson-map-subtype="outline"]');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(outlineSel, 'KWL Chart');
      outlineSel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(host.querySelector('[data-lesson-map-new-version="outline"]').textContent).toContain('KWL Chart');

    // In Pack Mode with Skip already ready ON, selecting outline with KWL Chart MUST NOT skip it!
    act(() => host.querySelector('[data-lesson-map-mode="pack"]').click());
    act(() => host.querySelector('[data-lesson-map-pack-clear]').click());
    // Add outline to pack
    const outlinePackBtn = host.querySelector('[data-lesson-map-box="outline"] button[aria-pressed]');
    act(() => outlinePackBtn.click());
    expect(host.querySelector('[data-lesson-map-pack-skip-built]')).toBeNull();

    await act(async () => { host.querySelector('[data-lesson-map-build-pack]').click(); });
    expect(generated).toHaveLength(1);
    expect(generated[0].type).toBe('outline');
    expect(generated[0].cfg).toMatchObject({ outlineType: 'KWL Chart' });

    // Switching back to Venn Diagram recognizes the matching version and offers Skip 1 already ready
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(outlineSel, 'Venn Diagram');
      outlineSel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(host.querySelector('[data-lesson-map-pack-skip-built]')).toBeTruthy();
  });

  it('finds and pre-selects exact tool subtypes from the top / Tool Finder and Step 3 filter', () => {
    mount(Mod.LessonMapView, {
      inputText: 'Plate tectonics explains how Earth crust plates move and reshape continents over time.',
      gradeLevel: '7th Grade',
      aiTextAvailable: true,
    });

    const inputVal = (el, v) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };

    // 1. Typing "frayer" in top Tool Finder puts Frayer Model first & clicking it jumps to outline + pre-selects Frayer Model
    const finder = host.querySelector('[data-lesson-map-tool-finder-input]');
    act(() => inputVal(finder, 'frayer'));
    const firstOpt = host.querySelector('#lm-finder-opt-0');
    expect(firstOpt).toBeTruthy();
    expect(firstOpt.textContent).toContain('Frayer Model');
    act(() => firstOpt.click());

    expect(host.querySelector('[data-lesson-map-box="outline"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-subtype="outline"]').value).toBe('Frayer Model');

    // 2. Typing "socratic" pre-selects Activities -> Discussion Kit -> Socratic Seminar
    act(() => inputVal(finder, 'socratic'));
    const socraticOpt = host.querySelector('#lm-finder-opt-0');
    expect(socraticOpt.textContent).toContain('Socratic Seminar');
    act(() => socraticOpt.click());
    expect(host.querySelector('[data-lesson-map-subtype="brainstorm"]').value).toBe('discussion');
    expect(host.querySelector('[data-lesson-map-suboption="brainstorm-protocol"]').value).toBe('socratic-seminar');

    // 3. Step 3 activity filter also matches subtype keywords ("pre-check" -> quiz)
    const step3Search = host.querySelector('[data-lesson-map-activity-search]');
    act(() => inputVal(step3Search, 'pre-check'));
    expect(host.querySelector('[data-lesson-map-box="quiz"]')).toBeTruthy();
  });

  it('exposes inline subtype pickers inside Grab & Go and forwards them to handleGenerate', async () => {
    const handleGenerate = vi.fn(async () => {});
    const onOpenViewer = vi.fn();
    mount(Mod.LessonMapView, {
      inputText: '',
      handleGenerate,
      onOpenViewer,
      aiTextAvailable: true,
    });

    act(() => host.querySelector('[data-lesson-map-branch="grab"]').click());
    act(() => host.querySelector('[data-lesson-map-grab-tool="quiz"]').click());

    expect(host.querySelector('[data-lesson-map-grab-options="quiz"]')).toBeTruthy();
    const quizSel = host.querySelector('[data-lesson-map-grab-options="quiz"] [data-lesson-map-subtype="quiz"]');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(quizSel, 'pre-check');
      quizSel.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const textarea = host.querySelector('#lesson-map-grab-input');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(textarea, 'Equivalent fractions and common denominators');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => { host.querySelector('[data-lesson-map-grab-run]').click(); });

    expect(handleGenerate).toHaveBeenCalledWith(
      'quiz',
      null,
      false,
      expect.stringContaining('Equivalent fractions'),
      expect.objectContaining({ rethrowErrors: true, quizMode: 'pre-check' })
    );
  });

  it('renders real icons, subtype/score badges, and rich snippets in Built Shelf & Preview Drawer for extra tools', () => {
    const outlineItem = {
      id: 'out-1',
      type: 'outline',
      title: 'Vocabulary Organizer',
      gradeLevel: '6th Grade',
      config: { outlineType: 'Frayer Model' },
      data: { sections: [{ heading: 'Definition' }, { heading: 'Examples' }, { heading: 'Non-Examples' }] },
    };
    const auditItem = {
      id: 'aud-1',
      type: 'alignment-report',
      title: 'Curriculum Audit',
      data: { comprehensive: { overall: { score: 88, label: 'Strong Alignment' }, dimensions: [{}, {}, {}] } },
    };

    mount(Mod.LessonMapView, {
      inputText: 'Cells are the basic structural and functional units of all living organisms.',
      history: [outlineItem, auditItem],
      aiTextAvailable: true,
    });

    // Shelf chips show real icons instead of generic checkmarks
    expect(host.querySelector('[data-lesson-map-shelf-open="outline"]').textContent).toContain('🗺️');
    expect(host.querySelector('[data-lesson-map-shelf-open="alignment-report"]').textContent).toContain('🎯');

    // Preview & manage drawer displays subtype badge, score badge, and rich snippets
    act(() => host.querySelector('[data-lesson-map-manage-built]').click());
    expect(host.querySelector('[data-lesson-map-drawer-subtype="out-1"]').textContent).toContain('Frayer Model');
    expect(host.querySelector('[data-lesson-map-drawer-score="aud-1"]').textContent).toContain('88/100');
    const auditRow = host.querySelector('[data-lesson-map-drawer-item="aud-1"]');
    expect(auditRow.textContent).toContain('Score 88/100');
    expect(auditRow.textContent).toContain('Strong Alignment');
    expect(auditRow.textContent).toContain('3 dimensions evaluated');
  });

  it('adds Teacher Target Standards to Step 2 More options, offers Audit CTA in Step 3 complete banner, and wires LessonMapRail extra version switcher + Audit menu item', async () => {
    const handleGenerate = vi.fn(async () => {});
    const setStandardsInput = vi.fn();
    const allRoleBuilt = [
      { id: 'r1', type: 'simplified', title: 'Reading' },
      { id: 'r2', type: 'glossary', title: 'Glossary' },
      { id: 'r3', type: 'quiz', title: 'Quiz' },
      { id: 'r4', type: 'sentence-frames', title: 'Frames' },
      { id: 'r5', type: 'faq', title: 'FAQ' },
      { id: 'r6', type: 'lesson-plan', title: 'Plan' },
    ];

    mount(Mod.LessonMapView, {
      inputText: 'Ecosystems transfer energy from sunlight through producers to consumers.',
      history: allRoleBuilt,
      handleGenerate,
      toolOptions: { standardsInput: 'NGSS 5-LS1-1', setStandardsInput },
      aiTextAvailable: true,
    });

    // 1. Step 2 collapsed More options counts active Teacher Target Standards
    expect(host.querySelector('[data-lesson-map-extra-active]').textContent).toContain('1 active');
    act(() => host.querySelector('[data-lesson-map-more-tune]').click());
    const stdInput = host.querySelector('[data-lesson-map-step2-standards]');
    expect(stdInput).toBeTruthy();
    expect(stdInput.value).toBe('NGSS 5-LS1-1');

    // 2. Step 3 completion banner offers direct Audit this lesson CTA forwarding standards
    const coachAuditBtn = host.querySelector('[data-lesson-map-coach-audit]');
    expect(coachAuditBtn).toBeTruthy();
    await act(async () => { coachAuditBtn.click(); });
    expect(handleGenerate).toHaveBeenCalledWith('alignment-report', null, false, null, expect.objectContaining({
      rethrowErrors: true,
      standardsInput: 'NGSS 5-LS1-1',
    }));

    // Reset extras clears standards too
    act(() => host.querySelector('[data-lesson-map-reset-extras]').click());
    expect(setStandardsInput).toHaveBeenCalledWith('');

    // 3. LessonMapRail renders multi-version switcher for extra tools + Audit item inside + More
    act(() => root.unmount());
    host.remove();
    const onOpenResource = vi.fn();
    const onGenerateNext = vi.fn();
    const outVenn = { id: 'o-venn', type: 'outline', title: 'Organizer', gradeLevel: '5th Grade', config: { outlineType: 'Venn Diagram' } };
    const outKwl = { id: 'o-kwl', type: 'outline', title: 'Organizer', gradeLevel: '5th Grade', config: { outlineType: 'KWL Chart' } };

    mount(Mod.LessonMapRail, {
      history: [{ id: 's1', type: 'simplified', title: 'Reading' }, outVenn, outKwl],
      activeResourceId: 'o-venn',
      onOpenResource,
      onGenerateNext,
      aiTextAvailable: true,
    });

    const extraChip = host.querySelector('[data-lesson-map-rail-item="outline"]');
    expect(extraChip.getAttribute('aria-current')).toBe('page');
    expect(extraChip.textContent).toContain('Venn Diagram');
    expect(extraChip.textContent).toContain('(2)');

    act(() => host.querySelector('[data-lesson-map-rail-versions-toggle="outline"]').click());
    expect(host.querySelector('[data-lesson-map-rail-versions-menu="outline"]')).toBeTruthy();
    act(() => host.querySelector('[data-lesson-map-rail-version-pick="o-kwl"]').click());
    expect(onOpenResource).toHaveBeenCalledWith(outKwl);

    act(() => host.querySelector('[data-lesson-map-rail-more]').click());
    const auditMenuPick = host.querySelector('[data-lesson-map-rail-pick="alignment-report"]');
    expect(auditMenuPick).toBeTruthy();
    act(() => auditMenuPick.click());
    expect(onGenerateNext).toHaveBeenCalledWith('alignment-report');
  });

  it('wires onOpenDirectionsComposer in host and quizMode fallback in generate_dispatcher_source.jsx', () => {
    const fs = require('node:fs');
    const hostSrc = fs.readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8');
    const dispSrc = fs.readFileSync(resolve(process.cwd(), 'generate_dispatcher_source.jsx'), 'utf8');
    expect(hostSrc).toContain('onOpenDirectionsComposer:');
    expect(hostSrc).toContain('socialStoryFocus,');
    expect(hostSrc).toContain('adventureDifficulty,');
    expect(dispSrc).toContain('(deps && deps.quizMode)');
    expect(dispSrc).toContain('(deps && deps.mcqVisualMode)');
    expect(dispSrc).toContain('TONE: Social Story Mode');
    expect(dispSrc).toContain("Object.prototype.hasOwnProperty.call(configOverride, 'standardsInput')");
  });

  it('guards empty-lesson Curriculum Audit, orders alignment-report last in Pack Mode, and launches offline Math Fluency in packs', async () => {
    const order = [];
    const handleGenerate = vi.fn(async (type) => { order.push(type); });
    const onLaunchMathFluency = vi.fn();

    mount(Mod.LessonMapView, {
      inputText: 'Ecosystems recycle matter through producers, consumers, and decomposers.',
      history: [],
      handleGenerate,
      onLaunchMathFluency,
      aiTextAvailable: true,
    });

    // Expand all 22 tools -> alignment-report card disables cleanly when 0 resources exist
    act(() => host.querySelector('[data-lesson-map-more-activities-toggle]').click());
    const auditBtn = host.querySelector('[data-lesson-map-generate="alignment-report"]');
    expect(auditBtn).toBeTruthy();
    expect(auditBtn.disabled).toBe(true);
    expect(auditBtn.textContent).toContain('Build a resource first');

    // Switch Math to Fluency Probes, enter Pack Mode, select alignment-report FIRST, then simplified & math
    const selectVal = (el, v) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(el, v);
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    act(() => selectVal(host.querySelector('[data-lesson-map-subtype="math"]'), 'Fluency Probes'));

    act(() => host.querySelector('[data-lesson-map-mode="pack"]').click());
    act(() => host.querySelector('[data-lesson-map-pack-clear]').click());
    act(() => host.querySelector('[data-lesson-map-box="alignment-report"] button[aria-pressed]').click());
    act(() => host.querySelector('[data-lesson-map-box="simplified"] button[aria-pressed]').click());
    act(() => host.querySelector('[data-lesson-map-box="math"] button[aria-pressed]').click());

    await act(async () => { host.querySelector('[data-lesson-map-build-pack]').click(); });
    // simplified ran first, math launched offline (NOT sent to AI), alignment-report ran LAST!
    expect(order).toEqual(['simplified', 'alignment-report']);
    expect(onLaunchMathFluency).toHaveBeenCalledOnce();
  });

  it('supports Escape & aria-controls on options drawers, Step 1 Preview Read-Along handoff, Social Story forwarding, and richer offline subtype parsing', async () => {
    const handleGenerate = vi.fn(async () => {});
    const onSendToReadAlongPacket = vi.fn();

    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis converts sunlight, water, and carbon dioxide into glucose and oxygen in chloroplasts.',
      handleGenerate,
      onSendToReadAlongPacket,
      aiTextAvailable: true,
    });

    // 1. Step 1 Preview drawer exposes 1-click Read-Along Packet handoff
    act(() => host.querySelector('[data-lesson-map-peek-source]').click());
    const readAlongBtn = host.querySelector('[data-lesson-map-peek-read-along]');
    expect(readAlongBtn).toBeTruthy();
    act(() => readAlongBtn.click());
    expect(onSendToReadAlongPacket).toHaveBeenCalledOnce();

    // 2. Options drawer links aria-controls and closes on Escape
    act(() => host.querySelector('[data-lesson-map-more-activities-toggle]').click());
    const toggle = host.querySelector('[data-lesson-map-options-toggle="outline"]');
    expect(toggle.getAttribute('aria-controls')).toBe('lm-opt-panel-outline');
    act(() => toggle.click());
    expect(host.querySelector('#lm-opt-panel-outline')).toBeTruthy();
    act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    expect(host.querySelector('#lm-opt-panel-outline')).toBeNull();

    // 3. Social Story Mode forwards isSocialStoryMode, socialStoryFocus, and adventureDifficulty
    const selectVal = (el, v) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(el, v);
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const inputVal = (el, v) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };
    act(() => selectVal(host.querySelector('[data-lesson-map-subtype="adventure"]'), 'social'));
    act(() => host.querySelector('[data-lesson-map-options-toggle="adventure"]').click());
    act(() => inputVal(host.querySelector('[data-lesson-map-opt-input="adventure-social-focus"]'), 'asking for help calmly'));
    act(() => selectVal(host.querySelector('[data-lesson-map-opt-input="adventure-difficulty"]'), 'Story'));
    await act(async () => { host.querySelector('[data-lesson-map-generate="adventure"]').click(); });
    expect(handleGenerate).toHaveBeenCalledWith('adventure', null, false, null, expect.objectContaining({
      rethrowErrors: true,
      isSocialStoryMode: true,
      isAdventureStoryMode: false,
      socialStoryFocus: 'asking for help calmly',
      adventureDifficulty: 'Story',
    }));

    // 4. Offline goal parser (via AlloBot fallback) detects new subtypes and auto-selects their parent boxes
    act(() => root.unmount());
    host.remove();
    const callGemini = vi.fn(async () => { throw new Error('offline'); });
    const botHandleGen = vi.fn(async () => {});
    mount(Mod.LessonMapView, {
      inputText: 'Electric circuits carry current from a battery through wires to a light bulb.',
      callGemini,
      handleGenerate: botHandleGen,
      aiTextAvailable: true,
    });
    const botInput = host.querySelector('#lesson-map-bot-input');
    act(() => inputVal(botInput, 'Build a worked example anchor chart, acronym mnemonic, isometric labeled diagram, design challenge, and interactive simulation on circuits'));
    await act(async () => { host.querySelector('[data-lesson-map-bot-submit]').click(); });

    expect(host.querySelector('[data-lesson-map-bot-subtype-pill="anchorChartType"]').textContent).toContain('worked example');
    expect(host.querySelector('[data-lesson-map-bot-subtype-pill="memoryAidStrategy"]').textContent).toContain('acronym acrostic');
    expect(host.querySelector('[data-lesson-map-bot-subtype-pill="visualLayoutMode"]').textContent).toContain('labeled diagram');
    expect(host.querySelector('[data-lesson-map-bot-subtype-pill="visualStyle"]').textContent).toContain('Isometric Diagram');
    expect(host.querySelector('[data-lesson-map-bot-subtype-pill="appliedChallenge"]').textContent).toContain('design');
    expect(host.querySelector('[data-lesson-map-bot-subtype-pill="activityMode"]').textContent).toContain('simulation');

    await act(async () => { host.querySelector('[data-lesson-map-bot-apply-build]').click(); });
    const builtTypes = botHandleGen.mock.calls.map(c => c[0]);
    expect(builtTypes).toEqual(expect.arrayContaining(['anchor-chart', 'memory-aid', 'image', 'applied-challenge', 'gemini-bridge']));
  });

  it('suggests unbuilt complementary subtypes in Quick Differentiate, allows inline Write-with-AI grade choice, surfaces Built Shelf & Rail overflow, and includes standards + audit score in Copy Summary', async () => {
    const handleGenerate = vi.fn(async () => {});
    const setGradeLevel = vi.fn();
    let copiedText = '';
    const origClipboard = navigator.clipboard;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn(async (txt) => { copiedText = txt; }) }
    });

    try {
      // 1. Step 1 Write with AI exposes interactive grade picker even before Step 2 appears
      mount(Mod.LessonMapView, {
        inputText: '',
        gradeLevel: '5th Grade',
        setGradeLevel,
        aiTextAvailable: true,
      });
      act(() => host.querySelector('[data-lesson-map-branch="lesson"]').click());
      act(() => host.querySelector('[data-lesson-map-source="write_ai"]').click());
      const writeGradeSel = host.querySelector('[data-lesson-map-write-ai-grade-select]');
      expect(writeGradeSel).toBeTruthy();
      expect(writeGradeSel.value).toBe('5th Grade');
      act(() => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
        setter.call(writeGradeSel, '8th Grade');
        writeGradeSel.dispatchEvent(new Event('change', { bubbles: true }));
      });
      expect(setGradeLevel).toHaveBeenCalledWith('8th Grade');

      // 2. Built outline (Venn Diagram) Quick Differentiate menu offers unbuilt complementary subtypes + Step 4 Copy Summary includes standards & audit score
      act(() => root.unmount());
      host.remove();
      const tenBuilt = [
        { id: 'b1', type: 'simplified', title: 'Reading', gradeLevel: '6th Grade' },
        { id: 'b2', type: 'glossary', title: 'Glossary', gradeLevel: '6th Grade' },
        { id: 'b3', type: 'quiz', title: 'Quiz', gradeLevel: '6th Grade' },
        { id: 'b4', type: 'sentence-frames', title: 'Frames', gradeLevel: '6th Grade' },
        { id: 'b5', type: 'faq', title: 'FAQ', gradeLevel: '6th Grade' },
        { id: 'b6', type: 'lesson-plan', title: 'Plan', gradeLevel: '6th Grade' },
        { id: 'b7', type: 'outline', title: 'Visual Organizer', gradeLevel: '6th Grade', config: { outlineType: 'Venn Diagram' } },
        { id: 'b8', type: 'note-taking', title: 'Cornell Notes', gradeLevel: '6th Grade', config: { templateType: 'cornell-notes' } },
        { id: 'b9', type: 'timeline', title: 'Timeline', gradeLevel: '6th Grade' },
        { id: 'b10', type: 'alignment-report', title: 'Curriculum Audit', data: { comprehensive: { overall: { score: 91, label: 'Ready to Teach' } } } },
      ];
      mount(Mod.LessonMapView, {
        inputText: 'Cell membranes regulate transport through diffusion, osmosis, and active transport.',
        sourceTopic: 'Cell Transport',
        gradeLevel: '6th Grade',
        history: tenBuilt,
        handleGenerate,
        toolOptions: { standardsInput: 'NGSS MS-LS1-2' },
        aiTextAvailable: true,
      });

      // Built Shelf shows +2 more pill (10 unique types > 8 visible chips) -> opens Preview & manage drawer
      const moreShelfBtn = host.querySelector('[data-lesson-map-shelf-more]');
      expect(moreShelfBtn).toBeTruthy();
      expect(moreShelfBtn.textContent).toContain('+2 more');
      act(() => moreShelfBtn.click());
      expect(host.querySelector('[data-lesson-map-built-drawer]')).toBeTruthy();

      // Quick Differentiate on outline skips already-built Venn Diagram and offers Frayer Model in 1 click
      act(() => host.querySelector('[data-lesson-map-diff-toggle="outline"]').click());
      expect(host.querySelector('[data-lesson-map-diff-subtype="Venn Diagram"]')).toBeNull();
      const frayerAlt = host.querySelector('[data-lesson-map-diff-subtype="Frayer Model"]');
      expect(frayerAlt).toBeTruthy();
      await act(async () => { frayerAlt.click(); });
      expect(handleGenerate).toHaveBeenCalledWith('outline', null, false, null, expect.objectContaining({
        rethrowErrors: true,
        outlineType: 'Frayer Model',
      }));

      // Step 4 Copy Summary includes Target Standards & Curriculum Audit score
      await act(async () => { host.querySelector('[data-lesson-map-copy-summary]').click(); });
      expect(copiedText).toContain('Target Standards: NGSS MS-LS1-2');
      expect(copiedText).toContain('Lesson Audit: 91/100 (Ready to Teach)');

      // 3. LessonMapRail surfaces 4th+ extra built resources inside + More menu
      act(() => root.unmount());
      host.remove();
      const onOpenResource = vi.fn();
      const extra4 = [
        { id: 'e1', type: 'outline', title: 'Organizer' },
        { id: 'e2', type: 'note-taking', title: 'Notes' },
        { id: 'e3', type: 'timeline', title: 'Timeline' },
        { id: 'e4', type: 'dbq', title: 'DBQ Inquiry' },
      ];
      mount(Mod.LessonMapRail, {
        history: extra4,
        activeResourceId: 'e4',
        onOpenResource,
        aiTextAvailable: true,
      });
      const railPicker = host.querySelector('[data-lesson-map-rail-picker="dbq"]');
      expect(railPicker).toBeTruthy();
      act(() => railPicker.click());
      const switcherPick = host.querySelector('[data-lesson-map-rail-switcher-menu] [data-lesson-map-rail-item="outline"]');
      expect(switcherPick).toBeTruthy();
      act(() => switcherPick.click());
      expect(onOpenResource).toHaveBeenCalledWith(extra4[0]);
    } finally {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: origClipboard });
    }
  });

  it('integrates Open Saved Lesson, Unit Scoping, Step 4 Student Directions, Audit 1-Click Fix Gap, Step 2 AI Standards Suggest, and direct / Tool Finder studio bridges', async () => {
    const onOpenSavedLesson = vi.fn();
    const onOpenDirectionsComposer = vi.fn();
    const setActiveUnitId = vi.fn();
    const onFindStandards = vi.fn();
    const setStandardsInput = vi.fn();
    const handleGenerate = vi.fn(async () => {});
    const stemLab = vi.fn();
    const litLab = vi.fn();

    // 1. Empty 3-door chooser exposes quiet Open saved lesson button + Tool Finder opens studios directly
    mount(Mod.LessonMapView, {
      inputText: '',
      onOpenSavedLesson,
      onOpenDirectionsComposer,
      onOpenStudio: { stemLab, litLab },
      aiTextAvailable: true,
    });
    const openSavedBtn = host.querySelector('[data-lesson-map-open-saved-lesson]');
    expect(openSavedBtn).toBeTruthy();
    expect(openSavedBtn.textContent).toMatch(/Open saved lesson\s+\.json, \.html, \.htm$/);
    expect(openSavedBtn.querySelector('bdi')?.dir).toBe('ltr');
    act(() => openSavedBtn.click());
    expect(onOpenSavedLesson).toHaveBeenCalledOnce();

    const inputVal = (el, v) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const finder = host.querySelector('[data-lesson-map-tool-finder-input]');
    act(() => inputVal(finder, 'steam'));
    act(() => host.querySelector('#lm-finder-opt-0').click());
    expect(stemLab).toHaveBeenCalledOnce();

    act(() => inputVal(finder, 'directions'));
    act(() => host.querySelector('#lm-finder-opt-0').click());
    expect(onOpenDirectionsComposer).toHaveBeenCalledOnce();

    // 2. Unit scoping filters history cleanly, Step 2 suggests & appends standards, and Step 4 surfaces Directions + Audit 1-Click Fix Gap
    act(() => root.unmount());
    host.remove();
    const units = [{ id: 'u-eco', name: 'Ecosystems' }, { id: 'u-civ', name: 'Civics' }];
    const mixedHistory = [
      { id: 'eco-1', type: 'simplified', title: 'Eco Reading', unitId: 'u-eco' },
      {
        id: 'eco-aud',
        type: 'alignment-report',
        title: 'Curriculum Audit',
        unitId: 'u-eco',
        data: {
          comprehensive: {
            overall: { score: 68, label: 'Revise', perDimensionPercent: { vocabulary: 45, differentiation: 85, engagement: 80 } },
          },
        },
      },
      { id: 'civ-1', type: 'quiz', title: 'Civics Quiz', unitId: 'u-civ' },
    ];
    mount(Mod.LessonMapView, {
      inputText: 'Ecosystems cycle energy through producers, consumers, and decomposers.',
      sourceTopic: 'Ecosystems',
      gradeLevel: '5th Grade',
      history: mixedHistory,
      units,
      activeUnitId: 'u-eco',
      setActiveUnitId,
      onOpenDirectionsComposer,
      onFindStandards,
      suggestedStandards: [{ code: 'NGSS 5-LS2-1', description: 'Develop a model to describe the movement of matter among plants, animals, decomposers.' }],
      toolOptions: { standardsInput: '', setStandardsInput },
      handleGenerate,
      aiTextAvailable: true,
    });

    // Unit selector appears when units exist & filters out u-civ quiz from Built Shelf
    const unitSel = host.querySelector('[data-lesson-map-unit-select]');
    expect(unitSel).toBeTruthy();
    expect(unitSel.value).toBe('u-eco');
    expect(host.querySelector('[data-lesson-map-shelf-open="simplified"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-shelf-open="quiz"]')).toBeNull();

    // Step 2 collapsed More options -> Suggest standards + 1-tap standard chip appends cleanly
    act(() => host.querySelector('[data-lesson-map-more-tune]').click());
    act(() => host.querySelector('[data-lesson-map-find-standards]').click());
    expect(onFindStandards).toHaveBeenCalledWith('Ecosystems', '5th Grade');
    act(() => host.querySelector('[data-lesson-map-suggested-standard="NGSS 5-LS2-1"]').click());
    expect(setStandardsInput).toHaveBeenCalledWith('NGSS 5-LS2-1');

    // Step 4 surfaces Student Directions (>= 2 resources) AND 1-click Audit Fix Gap (vocabulary -> glossary)
    expect(host.querySelector('[data-lesson-map-step4-summary]').textContent).toBe('2 resources in this lesson.');
    const dirBtn = host.querySelector('[data-lesson-map-step4-directions]');
    expect(dirBtn).toBeTruthy();
    act(() => dirBtn.click());
    expect(onOpenDirectionsComposer).toHaveBeenCalledTimes(2);

    const fixGapBtn = host.querySelector('[data-lesson-map-audit-fix-gap="glossary"]');
    expect(fixGapBtn).toBeTruthy();
    expect(fixGapBtn.textContent).toContain('Vocabulary');
    await act(async () => { fixGapBtn.click(); });
    expect(handleGenerate).toHaveBeenCalledWith('glossary', null, false, null, { rethrowErrors: true, inlineFailure: true });

    // LessonMapRail also respects activeUnitId filtering
    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapRail, {
      history: mixedHistory,
      units,
      activeUnitId: 'u-eco',
      activeResourceId: 'eco-1',
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-rail-item="simplified"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-rail-item="quiz"]')).toBeNull();
  });

  it('surfaces Audit improvement deltas, Lesson Resumed landing strip, and Offline Take-Home Packet handoff', async () => {
    const openExportPreview = vi.fn();
    const setShowSessionStartOptions = vi.fn();
    const onOpenSavedLesson = vi.fn();
    const writes = new Map();
    const popup = { sessionStorage: { setItem: (key, data) => writes.set(key, JSON.parse(data)) } };
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => popup);
    const oldChannel = window.BroadcastChannel;
    window.BroadcastChannel = class { close() {} };
    try {
      localStorage.removeItem('alloflow-packets-maker/1');
      const baseProps = {
        inputText: '',
        sourceTopic: '',
        gradeLevel: '5th Grade',
        leveledTextLanguage: 'Spanish',
        history: [],
        aiTextAvailable: true,
        onOpenSavedLesson,
        openExportPreview,
        setShowSessionStartOptions,
        resolvePacketsPageUrl: (p) => `${window.location.origin}/${p}`,
      };
      mount(Mod.LessonMapView, baseProps);
      expect(host.querySelector('[data-lesson-map-resumed-banner]')).toBeNull();

      // Click Open saved lesson -> then host loads a saved multi-resource lesson
      act(() => host.querySelector('[data-lesson-map-open-saved-lesson]').click());
      expect(onOpenSavedLesson).toHaveBeenCalledOnce();

      const resumedHistory = [
        { id: 'r-1', type: 'simplified', title: 'Photosynthesis Reading', timestamp: 1000, data: 'Plants use chlorophyll.' },
        {
          id: 'a-1',
          type: 'alignment-report',
          title: 'First Audit',
          timestamp: 2000,
          data: { comprehensive: { overall: { score: 74 }, dimensions: { vocabulary: { score: 52 }, udl: { score: 82 } } } },
        },
        {
          id: 'g-1',
          type: 'glossary',
          title: 'Key Vocabulary',
          timestamp: 3000,
          data: [
            { term: 'photosynthesis', definition: 'Making food from light' },
            { term: 'chlorophyll', definition: 'Green pigment' },
            { term: 'stomata', definition: 'Tiny leaf openings' },
            { term: 'glucose', definition: 'Plant sugar' },
          ],
        },
      ];
      act(() => {
        root.render(React.createElement(Mod.LessonMapView, {
          ...baseProps,
          inputText: 'Plants make food using photosynthesis, chlorophyll, stomata, and sunlight inside leaves.',
          sourceTopic: 'Photosynthesis',
          history: resumedHistory,
        }));
      });

      // 1. Calm Lesson Resumed strip appears with topic, count, audit score, and 1-click actions
      const banner = host.querySelector('[data-lesson-map-resumed-banner]');
      expect(banner).toBeTruthy();
      expect(banner.textContent).toContain('Photosynthesis');
      expect(banner.textContent).toContain('Lesson history (3)');
      expect(banner.textContent).toContain('Audit 74/100');
      act(() => host.querySelector('[data-lesson-map-resumed-print]').click());
      expect(openExportPreview).toHaveBeenCalledWith('print');
      act(() => host.querySelector('[data-lesson-map-resumed-live]').click());
      expect(setShowSessionStartOptions).toHaveBeenCalledWith(true);

      // 2. Newer resource after audit highlights encouraging Re-audit CTA
      const reauditBtn = host.querySelector('[data-lesson-map-step4-reaudit]');
      expect(reauditBtn).toBeTruthy();
      expect(reauditBtn.getAttribute('data-lesson-map-audit-updated-hint')).toBe('true');
      expect(reauditBtn.textContent).toContain('Lesson updated');

      // 3. After re-audit completes with higher score (74 -> 89), Step 4 displays +15 improvement delta
      const afterReaudit = [
        ...resumedHistory,
        {
          id: 'a-2',
          type: 'alignment-report',
          title: 'Updated Audit',
          timestamp: 4000,
          data: { comprehensive: { overall: { score: 89 }, dimensions: { vocabulary: { score: 90 }, udl: { score: 88 } } } },
        },
      ];
      act(() => {
        root.render(React.createElement(Mod.LessonMapView, {
          ...baseProps,
          inputText: 'Plants make food using photosynthesis, chlorophyll, stomata, and sunlight inside leaves.',
          sourceTopic: 'Photosynthesis',
          history: afterReaudit,
        }));
      });
      const deltaBadge = host.querySelector('[data-lesson-map-audit-delta="15"]');
      expect(deltaBadge).toBeTruthy();
      expect(deltaBadge.textContent).toContain('+15');

      // The invitation goes to this maker tab only, leaving the previous draft alone.
      const offlineTile = host.querySelector('[data-lesson-map-step4-offline-packet]');
      expect(offlineTile).toBeTruthy();
      expect(offlineTile.textContent).toContain('4 terms');
      act(() => offlineTile.click());
      const stored = writes.get('alloflow-lesson-tab/1/maker');
      expect(stored.languages).toEqual(['es']);
      for (const word of ['photosynthesis', 'chlorophyll', 'stomata', 'glucose']) expect(stored.words).toContain(word);
      expect(localStorage.getItem('alloflow-packets-maker/1')).toBeNull();
      expect(openSpy).toHaveBeenCalledWith(window.location.origin + '/packets-make.html', '_blank');

      // Dismissing Resumed banner hides it cleanly
      act(() => host.querySelector('[data-lesson-map-resumed-dismiss]').click());
      expect(host.querySelector('[data-lesson-map-resumed-banner]')).toBeNull();
    } finally {
      openSpy.mockRestore();
      window.BroadcastChannel = oldChannel;
      localStorage.removeItem('alloflow-packets-maker/1');
    }
  });

  it('supports Ready-Made Lessons & Reading Library entry, custom Pack routines, stale-source badges, Live pill, and faster LessonMapRail', async () => {
    localStorage.removeItem('alloflow_lesson_map_custom_recipes');
    const onOpenCommunityCatalog = vi.fn();
    const onOpenReadingLibrary = vi.fn();
    const setShowSessionStartOptions = vi.fn();
    const handleGenerate = vi.fn().mockResolvedValue(undefined);
    const onOpenResource = vi.fn();
    const onSaveLessonFile = vi.fn();
    const onOpenDeliver = vi.fn();
    const onOpenTeachLive = vi.fn();
    const onPushResourceToLive = vi.fn();

    try {
      // 1. 3-Door Chooser exposes Ready-made lessons button
      mount(Mod.LessonMapView, {
        inputText: '',
        history: [],
        aiTextAvailable: true,
        onOpenCommunityCatalog,
        onOpenReadingLibrary,
      });
      act(() => host.querySelector('[data-lesson-map-open-catalog]').click());
      expect(onOpenCommunityCatalog).toHaveBeenCalledOnce();

      // 2. Connected Lesson with active live session, stale source version, and custom pack routine
      act(() => root.unmount());
      host.remove();
      const history = [
        { id: 's-1', type: 'simplified', title: 'Solar System Reading', sourceVersion: 1, data: 'Planets orbit.' },
        { id: 'q-1', type: 'quiz', title: 'Solar Quiz', sourceVersion: 2, data: [] },
      ];
      mount(Mod.LessonMapView, {
        inputText: 'The solar system has eight planets orbiting the sun in elliptical paths across space.',
        gradeLevel: '5th Grade',
        history,
        currentSourceVersion: 2,
        activeSessionCode: 'AB12C',
        aiTextAvailable: true,
        handleGenerate,
        onOpenCommunityCatalog,
        onOpenReadingLibrary,
        setShowSessionStartOptions,
      });

      // Quiet Live session pill in header
      const livePill = host.querySelector('[data-lesson-map-live-pill]');
      expect(livePill).toBeTruthy();
      expect(livePill.textContent).toContain('AB12C');
      act(() => livePill.click());
      expect(setShowSessionStartOptions).toHaveBeenCalledWith(true);

      // Stale badge appears ONLY on simplified (sourceVersion 1 < 2), not quiz (sourceVersion 2)
      const staleBtn = host.querySelector('[data-lesson-map-stale-badge="simplified"]');
      expect(staleBtn).toBeTruthy();
      expect(host.querySelector('[data-lesson-map-stale-badge="quiz"]')).toBeNull();
      await act(async () => { staleBtn.click(); });
      expect(handleGenerate).toHaveBeenCalledWith('simplified', null, false, null, { rethrowErrors: true, inlineFailure: true });

      // Save custom Pack routine & apply it
      act(() => host.querySelector('[data-lesson-map-mode="pack"]').click());
      act(() => host.querySelector('[data-lesson-map-save-routine]').click());
      const nameInput = host.querySelector('[data-lesson-map-save-routine-input]');
      expect(nameInput).toBeTruthy();
      act(() => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(nameInput, 'ELL Daily Pack');
        nameInput.dispatchEvent(new Event('input', { bubbles: true }));
      });
      act(() => host.querySelector('[data-lesson-map-save-routine-confirm]').click());
      const customBtn = host.querySelector('[data-lesson-map-custom-recipe]');
      expect(customBtn).toBeTruthy();
      expect(customBtn.textContent).toContain('ELL Daily Pack');

      // 3. LessonMapRail: prev/next cycling, Live pill + Push ↗, and Deliver shortcuts in + More
      act(() => root.unmount());
      host.remove();
      mount(Mod.LessonMapRail, {
        history,
        activeResourceId: 's-1',
        activeSessionCode: 'AB12C',
        aiTextAvailable: true,
        onOpenResource,
        onSaveLessonFile,
        onOpenDeliver,
        onOpenTeachLive,
        onPushResourceToLive,
      });
      act(() => host.querySelector('[data-lesson-map-rail-next]').click());
      expect(onOpenResource).toHaveBeenCalledWith(history[1]);
      act(() => host.querySelector('[data-lesson-map-rail-push-live]').click());
      expect(onPushResourceToLive).toHaveBeenCalledWith(history[0]);
      act(() => host.querySelector('[data-lesson-map-rail-more]').click());
      act(() => host.querySelector('[data-lesson-map-rail-save]').click());
      expect(onSaveLessonFile).toHaveBeenCalledOnce();
      act(() => host.querySelector('[data-lesson-map-rail-more]').click());
      act(() => host.querySelector('[data-lesson-map-rail-print]').click());
      expect(onOpenDeliver).toHaveBeenCalledOnce();
    } finally {
      localStorage.removeItem('alloflow_lesson_map_custom_recipes');
    }
  });

  it('gives AlloBot live workspace awareness, context-aware prompt chips, iterative plan refinement, and agentic actions', async () => {
    const setStandardsInput = vi.fn();
    const onOpenDirectionsComposer = vi.fn();
    const handleGenerate = vi.fn().mockResolvedValue(undefined);
    const callGemini = vi.fn()
      .mockResolvedValueOnce(JSON.stringify({
        branch: 'lesson',
        sourceMode: 'keep',
        gradeLevel: '5th Grade',
        language: 'Spanish',
        standardsInput: 'NGSS 5-LS2-1',
        buildMode: 'pack',
        boxes: ['outline', 'alignment-report'],
        subtypes: { outlineType: 'Frayer Model' },
        followUpAction: 'open-directions',
        summary: 'Align to NGSS 5-LS2-1, build a Frayer Model and Curriculum Audit, then open Student Directions.'
      }))
      .mockResolvedValueOnce(JSON.stringify({
        branch: 'lesson',
        sourceMode: 'keep',
        gradeLevel: '5th Grade',
        language: 'Spanish',
        standardsInput: 'NGSS 5-LS2-1',
        buildMode: 'step',
        boxes: ['outline'],
        subtypes: { outlineType: 'KWL Chart' },
        followUpAction: 'open-directions',
        summary: 'Refined plan: use KWL Chart and then open Student Directions.'
      }));

    const history = [
      { id: 'r-1', type: 'simplified', title: 'Ecosystems Reading', timestamp: 1000, data: 'Energy flows through food webs.' },
      {
        id: 'a-1',
        type: 'alignment-report',
        title: 'First Audit',
        timestamp: 2000,
        data: { comprehensive: { overall: { score: 72 }, dimensions: { vocabulary: { score: 45 }, udl: { score: 84 } } } },
      },
    ];

    mount(Mod.LessonMapView, {
      inputText: 'Ecosystems cycle energy from sunlight through producers, consumers, and decomposers in food webs.',
      sourceTopic: 'Ecosystems',
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'English',
      history,
      aiTextAvailable: true,
      callGemini,
      handleGenerate,
      onOpenDirectionsComposer,
      toolOptions: { standardsInput: '', setStandardsInput },
    });

    // 1. Dynamic context-aware suggestion chips reflect the active audit gap
    const chip0 = host.querySelector('[data-lesson-map-bot-prompt-chip="0"]');
    expect(chip0).toBeTruthy();
    expect(chip0.textContent).toContain('Fix top audit gap (Vocabulary)');

    // 2. Ask AlloBot -> prompt includes <WORKSPACE_STATE> with built resources & audit gap
    const botInput = host.querySelector('#lesson-map-bot-input');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(botInput, 'Align to NGSS 5-LS2-1, add a Frayer Model, audit, and open student directions');
      botInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => { host.querySelector('[data-lesson-map-bot-submit]').click(); });

    expect(callGemini).toHaveBeenCalledTimes(1);
    const firstPrompt = callGemini.mock.calls[0][0];
    expect(firstPrompt).toContain('<WORKSPACE_STATE>');
    expect(firstPrompt).toContain('"topic":"Ecosystems"');
    expect(firstPrompt).toContain('"recommendedBox":"glossary"');

    // Preview shows standard pill, follow-up pill, AND extra selected boxes (outline & alignment-report) toggleable
    expect(host.querySelector('[data-lesson-map-bot-standard-pill]').textContent).toContain('NGSS 5-LS2-1');
    expect(host.querySelector('[data-lesson-map-bot-followup-pill="open-directions"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-bot-box-toggle="outline"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-bot-box-toggle="alignment-report"]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-bot-submit]').textContent).toContain('Refine plan');

    // 3. Iterative refinement sends currentDraftPlan in <WORKSPACE_STATE>
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(botInput, 'Switch to KWL Chart and skip re-audit');
      botInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => { host.querySelector('[data-lesson-map-bot-submit]').click(); });
    expect(callGemini).toHaveBeenCalledTimes(2);
    expect(callGemini.mock.calls[1][0]).toContain('"currentDraftPlan"');
    expect(callGemini.mock.calls[1][0]).toContain('"outlineType":"Frayer Model"');

    // 4. Apply & Build sets target standards, builds KWL Chart, AND invokes followUpAction (Student Directions)
    await act(async () => { host.querySelector('[data-lesson-map-bot-apply-build]').click(); });
    expect(setStandardsInput).toHaveBeenCalledWith('NGSS 5-LS2-1');
    expect(handleGenerate).toHaveBeenCalledWith(
      'outline',
      'Spanish',
      false,
      null,
      expect.objectContaining({ outlineType: 'KWL Chart', grade: '5th Grade' })
    );
    expect(onOpenDirectionsComposer).toHaveBeenCalledOnce();

    // 5. Offline local fallback also understands context-aware "Fix top audit gap and re-audit"
    callGemini.mockRejectedValueOnce(new Error('offline'));
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(botInput, 'Fix top audit gap and re-audit');
      botInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => { host.querySelector('[data-lesson-map-bot-submit]').click(); });
    expect(host.querySelector('[data-lesson-map-bot-box-toggle="glossary"]')?.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-lesson-map-bot-box-toggle="alignment-report"]')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('aligns Step 1 Write with AI Tone, custom Length (+ 5 main-workflow presets), and Research label with the main workflow, and supports custom word count in Step 3 Leveled Reading', async () => {
    const setSourceLength = vi.fn();
    const setSourceTone = vi.fn();
    const setIncludeSourceCitations = vi.fn();
    const handleGenerateSource = vi.fn(async () => {});
    const setLeveledTextLength = vi.fn();

    mount(Mod.LessonMapView, {
      inputText: '',
      sourceTopic: 'Masterpieces of Renaissance Art',
      sourceTone: 'Informative',
      setSourceTone,
      sourceLength: '750',
      setSourceLength,
      includeSourceCitations: false,
      setIncludeSourceCitations,
      gradeLevel: '5th Grade',
      leveledTextLength: 'Same as Source',
      setLeveledTextLength,
      aiTextAvailable: true,
      handleGenerateSource,
    });

    // Enter Connected Lesson branch from 3-door chooser, then open Step 1 Write with AI
    const lessonDoor = host.querySelector('[data-lesson-map-branch="lesson"]');
    if (lessonDoor) act(() => lessonDoor.click());
    act(() => host.querySelector('[data-lesson-map-source="write_ai"]').click());

    // 1. Tone dropdown matches the main workflow's exact 6 options
    const toneSel = host.querySelector('[data-lesson-map-source-tone]');
    expect(toneSel).toBeTruthy();
    const toneValues = Array.from(toneSel.options).map(o => o.value);
    expect(toneValues).toEqual(['Informative', 'Narrative', 'Dialogue', 'Persuasive', 'Humorous', 'Step-by-Step']);

    // 2. Numeric Length input accepts custom values (750) + renders all 5 main-workflow preset chips (200, 500, 800, 1200, 2000)
    const lenInput = host.querySelector('[data-lesson-map-source-length-input]');
    expect(lenInput).toBeTruthy();
    expect(lenInput.type).toBe('number');
    expect(lenInput.value).toBe('750');
    const presets = Array.from(host.querySelectorAll('[data-lesson-map-source-length-preset]')).map(b => b.getAttribute('data-lesson-map-source-length-preset'));
    expect(presets).toEqual(['200', '500', '800', '1200', '2000']);

    // Clicking a preset chip calls setSourceLength
    act(() => host.querySelector('[data-lesson-map-source-length-preset="1200"]').click());
    expect(setSourceLength).toHaveBeenCalledWith('1200');

    // Typing a custom value calls setSourceLength
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(lenInput, '625');
      lenInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(setSourceLength).toHaveBeenCalledWith('625');

    // 3. Research toggle matches main workflow terminology ("Research" + "Off" / "Web search")
    const researchLabel = host.querySelector('[data-lesson-map-research-toggle]');
    expect(researchLabel).toBeTruthy();
    expect(researchLabel.textContent).toContain('Research');
    expect(researchLabel.textContent).toContain('Off');
    expect(researchLabel.textContent).not.toContain('Include citations');

    // 4. Write passage submits the custom normalized length
    await act(async () => { host.querySelector('[data-lesson-map-write-ai-go]').click(); });
    expect(handleGenerateSource).toHaveBeenCalledWith(expect.objectContaining({
      topic: 'Masterpieces of Renaissance Art',
      tone: 'Informative',
      length: '750',
      includeCitations: false,
    }), false);

    // 5. Step 3 Leveled Reading drawer supports Custom word count
    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapView, {
      inputText: 'Renaissance artists invented linear perspective to create realistic depth in paintings.',
      sourceTopic: 'Masterpieces',
      gradeLevel: '5th Grade',
      toolOptions: { leveledTextLength: 'Same as Source', setLeveledTextLength },
      aiTextAvailable: true,
    });
    act(() => host.querySelector('[data-lesson-map-options-toggle="simplified"]').click());
    const readLenSel = host.querySelector('[data-lesson-map-opt-input="simplified-length"]');
    expect(Array.from(readLenSel.options).map(o => o.value)).toContain('__custom__');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(readLenSel, '__custom__');
      readLenSel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(setLeveledTextLength).toHaveBeenCalledWith('300 words');

    // When custom word count is active, custom numeric input + 5 preset chips appear
    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapView, {
      inputText: 'Renaissance artists invented linear perspective to create realistic depth in paintings.',
      sourceTopic: 'Masterpieces',
      gradeLevel: '5th Grade',
      toolOptions: { leveledTextLength: '650 words', setLeveledTextLength },
      aiTextAvailable: true,
    });
    act(() => host.querySelector('[data-lesson-map-options-toggle="simplified"]').click());
    const customReadInput = host.querySelector('[data-lesson-map-opt-input="simplified-length-custom"]');
    expect(customReadInput).toBeTruthy();
    expect(customReadInput.value).toBe('650');
    act(() => host.querySelector('[data-lesson-map-simplified-length-preset="800"]').click());
    expect(setLeveledTextLength).toHaveBeenCalledWith('800 words');

    // 6. AlloBot plan parser accepts custom sourceLength and sourceTone
    const parsed = Mod.parseLessonMapIntent(JSON.stringify({
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'Volcanoes',
      sourceLength: '900',
      sourceTone: 'Dialogue',
      boxes: ['simplified'],
      summary: 'Writing a 900-word Dialogue passage about Volcanoes.',
    }));
    expect(parsed.sourceLength).toBe('900');
    expect(parsed.sourceTone).toBe('Dialogue');
  });

  it('surfaces direct Read original with supports in Step 1, Step 3 Reading card, Tool Finder, and AlloBot follow-ups', () => {
    const onReadOriginal = vi.fn();
    mount(Mod.LessonMapView, {
      inputText: 'Renaissance masters studied anatomy and linear perspective to create lifelike paintings.',
      sourceTopic: 'Masterpieces',
      gradeLevel: '5th Grade',
      aiTextAvailable: false, // works even without AI!
      onReadOriginal,
    });

    // 1. Step 1 material-ready strip button
    const step1Btn = host.querySelector('[data-lesson-map-read-original]');
    expect(step1Btn).toBeTruthy();
    expect(step1Btn.textContent).toContain('Read original with supports');
    act(() => step1Btn.click());
    expect(onReadOriginal).toHaveBeenCalledTimes(1);

    // 2. Step 3 Leveled Reading card secondary action
    const cardBtn = host.querySelector('[data-lesson-map-card-read-original]');
    expect(cardBtn).toBeTruthy();
    expect(cardBtn.textContent).toContain('Read original with supports');
    act(() => cardBtn.click());
    expect(onReadOriginal).toHaveBeenCalledTimes(2);

    // 3. Tool Finder finds Read original with supports
    const finder = host.querySelector('[data-lesson-map-tool-finder-input]');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(finder, 'read original');
      finder.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const hit = host.querySelector('[data-lesson-map-finder-pick="act:read-original"]');
    expect(hit).toBeTruthy();
    act(() => hit.click());
    expect(onReadOriginal).toHaveBeenCalledTimes(3);

    // 4. AlloBot followUpAction recognizes read-original
    const parsed = Mod.parseLessonMapIntent(JSON.stringify({
      branch: 'lesson',
      sourceMode: 'keep',
      boxes: [],
      followUpAction: 'read-original',
      summary: 'Opening original passage with reading supports.',
    }));
    expect(parsed.followUpAction).toBe('read-original');
  });

  it('keeps Step 2 More options strictly lesson-wide (DOK depth + Universal image style, no Reading format) and scopes AlloBot format picker to Adapted Reading', async () => {
    const passage = 'Plate tectonics explain how Earth’s rigid lithosphere moves across the slower-flowing asthenosphere below.';
    const setDokLevel = vi.fn();
    const setUniversalImageStyle = vi.fn();
    const setTextFormat = vi.fn();
    const handleGenerate = vi.fn(async () => {});
    const callGemini = vi.fn(async () => JSON.stringify({
      branch: 'lesson',
      sourceMode: 'keep',
      gradeLevel: '6th Grade',
      language: 'English',
      boxes: ['glossary', 'quiz'],
      summary: 'Ready to build vocabulary and comprehension check.',
    }));

    mount(Mod.LessonMapView, {
      inputText: passage,
      gradeLevel: '6th Grade',
      textFormat: 'Standard Text',
      setTextFormat,
      handleGenerate,
      callGemini,
      toolOptions: {
        dokLevel: 'DOK 3', // legacy shorthand should normalize to canonical UniversalSettingsPanel value
        setDokLevel,
        universalImageStyle: '',
        setUniversalImageStyle,
      },
      aiTextAvailable: true,
    });

    // 1. Step 2 More options contains canonical DOK + Universal image style, and NO Reading format dropdown
    act(() => host.querySelector('[data-lesson-map-more-tune]').click());
    const morePanel = host.querySelector('[data-lesson-map-more-tune-panel]');
    expect(morePanel).toBeTruthy();
    expect(morePanel.textContent).not.toMatch(/reading format/i);
    const dokSel = morePanel.querySelector('[data-lesson-map-step2-dok]');
    expect(dokSel).toBeTruthy();
    expect(dokSel.value).toBe('Level 3: Strategic Thinking');
    const styleInput = morePanel.querySelector('[data-lesson-map-step2-image-style]');
    expect(styleInput).toBeTruthy();

    act(() => {
      const selSet = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      selSet.call(dokSel, 'Level 4: Extended Thinking');
      dokSel.dispatchEvent(new Event('change', { bubbles: true }));
      const inpSet = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      inpSet.call(styleInput, 'Watercolor botanical');
      styleInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(setDokLevel).toHaveBeenCalledWith('Level 4: Extended Thinking');
    expect(setUniversalImageStyle).toHaveBeenCalledWith('Watercolor botanical');

    // 2. Reading format lives directly on Step 3 Adapted Reading card
    const readingFmtSel = host.querySelector('[data-lesson-map-box="simplified"] [data-lesson-map-subtype="simplified"]');
    expect(readingFmtSel).toBeTruthy();
    act(() => {
      const selSet = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      selSet.call(readingFmtSel, 'Podcast Script');
      readingFmtSel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(setTextFormat).toHaveBeenCalledWith('Podcast Script');

    // 3. AlloBot plan tweak bar hides Adjust reading format when simplified is NOT in boxes
    const botInput = host.querySelector('#lesson-map-bot-input');
    act(() => {
      const inpSet = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      inpSet.call(botInput, 'Build vocab and quiz');
      botInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => { host.querySelector('[data-lesson-map-bot-submit]').click(); });
    expect(host.querySelector('[data-lesson-map-bot-format-select]')).toBeNull();

    // 4. Step 3 Customize expands card full-width (col-span-full) and Pack selection keeps cards calm until Customize is clicked
    const quizBox = host.querySelector('[data-lesson-map-box="quiz"]');
    const quizToggle = host.querySelector('[data-lesson-map-options-toggle="quiz"]');
    expect(quizToggle.textContent).toContain('Customize');
    expect(quizBox.getAttribute('data-lesson-map-box-expanded')).toBeNull();
    act(() => quizToggle.click());
    expect(quizBox.getAttribute('data-lesson-map-box-expanded')).toBe('true');
    expect(quizBox.className).toContain('lg:col-span-3');
    expect(quizToggle.textContent).toContain('Done');
    act(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    expect(quizBox.getAttribute('data-lesson-map-box-expanded')).toBeNull();

    // Switch to Pack mode: boxes remain collapsed at rest (no auto-expanding wall)
    act(() => host.querySelector('[data-lesson-map-mode="pack"]').click());
    expect(host.querySelector('[data-lesson-map-box-expanded="true"]')).toBeNull();
  });
});

describe('LessonMapView full left-panel customization integration (zero drift & scoped IDs)', () => {
  const savedModules = {};
  const loadedKeys = [
    'QuizModeStrategies', 'ViewSidebarPanelsModule', 'SidebarPanels', 'SidebarActivities', 'SidebarPractice',
    'AdventurePanel', 'SimplifiedPanel', 'ReadingSourceChoice', 'UniversalSettingsPanel',
    'MathPanel', 'DbqPanel', 'SourceInputPanel', 'GlossaryPanel', 'QuizPanel',
    'TimelinePanel', 'ConceptSortPanel', 'BrainstormPanel', 'ImagePanel', 'PersonaPanel',
    'OutlinePanel', 'NoteTakingPanel', 'AnchorChartPanel', 'FaqPanel',
    'SentenceFramesPanel', 'LessonPlanPanel', 'AnalysisPanel', 'UiToolWordsoundsPanel',
    'ToolCatalogControls', 'SurpriseMeEngine', 'SurpriseMeCompare',
    'MemoryAidModule', 'MemoryAidPanel', 'AppliedChallengeModule', 'AppliedChallengePanel',
  ];

  beforeAll(() => {
    window.AlloModules = window.AlloModules || {};
    loadedKeys.forEach((k) => { savedModules[k] = window.AlloModules[k]; });
    loadAlloModule('quiz_mode_strategies.js');
    loadAlloModule('view_sidebar_panels_module.js');
    loadAlloModule('view_sidebar_practice_module.js');
    loadAlloModule('view_sidebar_activities_module.js');
    loadAlloModule('memory_aid_module.js');
    loadAlloModule('applied_challenge_module.js');
  });

  afterAll(() => {
    loadedKeys.forEach((k) => {
      if (savedModules[k] === undefined) delete window.AlloModules[k];
      else window.AlloModules[k] = savedModules[k];
    });
  });

  const setNativeSelect = (el, val) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
    setter.call(el, val);
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const setNativeInput = (el, val) => {
    const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
    setter.call(el, val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };

  it('embeds real QuizPanel inside expanded full-width Step 3 card, syncs Scoring Policy & Item Mix into single-box and Pack generation, and avoids duplicate IDs with hidden sidebar', async () => {
    const passage = 'Cellular respiration converts glucose and oxygen into ATP, water, and carbon dioxide inside mitochondria.';
    const handleGenerate = vi.fn(async () => {});
    const onOpenViewer = vi.fn();

    // Also mount a hidden Full Workspace QuizPanel & SimplifiedPanel simultaneously to assert zero DOM id collisions
    const hiddenSidebarHost = document.createElement('div');
    hiddenSidebarHost.style.display = 'none';
    document.body.append(hiddenSidebarHost);
    const hiddenRoot = createRoot(hiddenSidebarHost);
    act(() => {
      hiddenRoot.render(React.createElement(React.Fragment, null,
        React.createElement(window.AlloModules.QuizPanel, {
          expandedTools: ['quiz'], quizMode: 'exit-ticket', quizMcqCount: 3, quizReflectionCount: 1,
          mcqVisualMode: 'none', quizCustomInstructions: '', dokLevel: '', imageStyle: '',
          history: [], hasSourceOrAnalysis: true, isProcessing: false,
          setQuizMode: vi.fn(), setQuizMcqCount: vi.fn(), setQuizReflectionCount: vi.fn(),
          setQuizItemTypeMix: vi.fn(), setMcqVisualMode: vi.fn(), setQuizCustomInstructions: vi.fn(),
          setDokLevel: vi.fn(), setImageStyle: vi.fn(), handleGenerate: vi.fn(), t: (k) => k,
        }),
        React.createElement(window.AlloModules.SimplifiedPanel, {
          expandedTools: ['simplified'], textFormat: 'Standard Text', leveledTextLength: 'Same as Source',
          keepCitations: true, includeCharts: false, leveledTextCustomInstructions: '',
          hasSourceOrAnalysis: true, isProcessing: false,
          setTextFormat: vi.fn(), setLeveledTextLength: vi.fn(), setKeepCitations: vi.fn(),
          setIncludeCharts: vi.fn(), setLeveledTextCustomInstructions: vi.fn(), handleGenerate: vi.fn(), t: (k) => k,
        })
      ));
    });

    try {
      mount(Mod.LessonMapView, {
        inputText: passage,
        gradeLevel: '7th Grade',
        handleGenerate,
        onOpenViewer,
        aiTextAvailable: true,
      });

      // Expand Quiz card -> renders real QuizPanel inside full-width box without duplicate Generate CTA
      act(() => host.querySelector('[data-lesson-map-options-toggle="quiz"]').click());
      const quizPanel = host.querySelector('[data-lesson-map-full-panel="quiz"]');
      expect(quizPanel).toBeTruthy();
      expect(host.querySelector('[data-lesson-map-box="quiz"]').getAttribute('data-lesson-map-box-expanded')).toBe('true');
      expect(quizPanel.querySelector('[data-help-key="quiz_generate_button"]')).toBeNull();
      expect(quizPanel.querySelector('#lm-quiz-mode-select')).toBeTruthy();

      // Open Scoring & Feedback section inside embedded QuizPanel and tweak policy
      act(() => quizPanel.querySelector('[data-help-key="quiz_scoring_section"]').click());
      act(() => setNativeSelect(quizPanel.querySelector('#lm-quiz-live-response-policy'), 'confidence'));
      act(() => setNativeSelect(quizPanel.querySelector('#lm-quiz-conventions-policy'), 'strict_35'));

      // Verify zero duplicate DOM IDs across hidden sidebar + expanded Lesson Map panel
      const allIds = Array.from(document.querySelectorAll('[id]')).map(el => el.id).filter(Boolean);
      expect(new Set(allIds).size).toBe(allIds.length);

      // Collapse via Done button and build single box -> forwards scoringPolicy & itemTypes!
      act(() => host.querySelector('[data-lesson-map-options-done="quiz"]').click());
      expect(host.querySelector('[data-lesson-map-box="quiz"]').getAttribute('data-lesson-map-box-expanded')).toBeNull();

      await act(async () => {
        host.querySelector('[data-lesson-map-generate="quiz"]').click();
      });
      expect(handleGenerate).toHaveBeenCalled();
      const quizCall = handleGenerate.mock.calls.find(c => c[0] === 'quiz');
      expect(quizCall).toBeTruthy();
      expect(quizCall[4].scoringPolicy).toMatchObject({
        confidence: true,
        conventionsPolicy: 'strict_35',
      });
      expect(quizCall[4].itemTypes).toBeTruthy();

      // Switch to Pack mode and build pack -> Quiz still forwards the exact customized scoringPolicy!
      handleGenerate.mockClear();
      act(() => host.querySelector('[data-lesson-map-mode="pack"]').click());
      await act(async () => {
        host.querySelector('[data-lesson-map-build-pack]').click();
      });
      const packQuizCall = handleGenerate.mock.calls.find(c => c[0] === 'quiz');
      expect(packQuizCall).toBeTruthy();
      expect(packQuizCall[4].scoringPolicy).toMatchObject({
        confidence: true,
        conventionsPolicy: 'strict_35',
      });
    } finally {
      act(() => hiddenRoot.unmount());
      hiddenSidebarHost.remove();
    }
  });

  it('embeds real full left-panel customization across Simplified, Math, Glossary, DBQ, Memory Aid, Applied Challenge, and Adventure cards and forwards rich options', async () => {
    const passage = 'Photosynthesis transforms sunlight, water, and carbon dioxide into glucose and oxygen in plant chloroplasts.';
    const handleGenerate = vi.fn(async () => {});
    const onReadOriginal = vi.fn();
    const openMathCreate = vi.fn();

    mount(Mod.LessonMapView, {
      inputText: passage,
      gradeLevel: '6th Grade',
      handleGenerate,
      onReadOriginal,
      toolOptions: { openMathCreate },
      aiTextAvailable: true,
    });

    // Show all tools so math, dbq, memory-aid, applied-challenge, adventure are all visible in Step 3
    act(() => host.querySelector('[data-lesson-map-more-activities-toggle]').click());
    act(() => host.querySelector('[data-lesson-map-purpose-filter="all"]').click());

    // 1. Simplified: full panel renders Read Original shortcut, hides duplicate Create CTA, supports custom 800-word preset
    act(() => host.querySelector('[data-lesson-map-options-toggle="simplified"]').click());
    const simpPanel = host.querySelector('[data-lesson-map-full-panel="simplified"]');
    expect(simpPanel).toBeTruthy();
    expect(simpPanel.querySelector('[data-create-adapted]')).toBeNull();
    expect(simpPanel.querySelector('[data-read-original]')).toBeTruthy();
    act(() => simpPanel.querySelector('[data-read-original]').click());
    expect(onReadOriginal).toHaveBeenCalledOnce();
    act(() => setNativeSelect(simpPanel.querySelector('[data-lesson-map-opt-input="simplified-length"]'), '__custom__'));
    act(() => simpPanel.querySelector('[data-lesson-map-simplified-length-preset="800"]').click());

    // 2. Math: renders Quantity, Graph, Manipulatives, Math Studio button, and forwards mathQuantity + isMathGraphEnabled
    act(() => host.querySelector('[data-lesson-map-options-toggle="math"]').click());
    const mathPanel = host.querySelector('[data-lesson-map-full-panel="math"]');
    expect(mathPanel).toBeTruthy();
    expect(mathPanel.querySelector('[data-help-key="math_generate_button"]')).toBeNull();
    expect(mathPanel.querySelector('[data-help-key="math_open_studio"]')).toBeTruthy();
    act(() => mathPanel.querySelector('[data-help-key="math_open_studio"]').click());
    expect(openMathCreate).toHaveBeenCalledOnce();
    act(() => setNativeInput(mathPanel.querySelector('#lm-math-quantity-input'), '7'));
    act(() => mathPanel.querySelector('#lm-mathGraph').click());
    await act(async () => { host.querySelector('[data-lesson-map-generate="math"]').click(); });
    const mathCall = handleGenerate.mock.calls.find(c => c[0] === 'math');
    expect(mathCall[4]).toMatchObject({ mathQuantity: 7, isMathGraphEnabled: true });

    // 3. Glossary: renders Auto-remove toggle and forwards autoRemoveWords
    act(() => host.querySelector('[data-lesson-map-options-toggle="glossary"]').click());
    const glossPanel = host.querySelector('[data-lesson-map-full-panel="glossary"]');
    expect(glossPanel).toBeTruthy();
    const autoRemoveChk = glossPanel.querySelector('[data-help-key="glossary_auto_remove"] input[type="checkbox"]');
    expect(autoRemoveChk).toBeTruthy();
    act(() => autoRemoveChk.click());
    await act(async () => { host.querySelector('[data-lesson-map-generate="glossary"]').click(); });
    const glossCall = handleGenerate.mock.calls.find(c => c[0] === 'glossary');
    expect(glossCall[4]).toMatchObject({ autoRemoveWords: true });

    // 4. DBQ: renders mode buttons, Teacher Docs OCR/URL import + essay focus, scoped IDs, and forwards dbqCustomEssayFocus
    act(() => host.querySelector('[data-lesson-map-options-toggle="dbq"]').click());
    const dbqPanel = host.querySelector('[data-lesson-map-full-panel="dbq"]');
    expect(dbqPanel).toBeTruthy();
    expect(dbqPanel.querySelector('[data-help-key="dbq_generate_button"]')).toBeNull();
    act(() => dbqPanel.querySelector('[data-help-key="dbq_mode_custom"]').click());
    expect(dbqPanel.querySelector('#lm-dbq-custom-docs')).toBeTruthy();
    act(() => setNativeInput(dbqPanel.querySelector('#lm-dbq-custom-essay-focus'), 'How do plants sustain ecosystems?'));
    await act(async () => { host.querySelector('[data-lesson-map-generate="dbq"]').click(); });
    const dbqCall = handleGenerate.mock.calls.find(c => c[0] === 'dbq');
    expect(dbqCall[4]).toMatchObject({ dbqMode: 'custom', dbqCustomEssayFocus: 'How do plants sustain ecosystems?' });

    // 5. Applied Challenge: renders full planner (Lesson idea to apply + Available time) and forwards appliedChallengePlan
    act(() => host.querySelector('[data-lesson-map-options-toggle="applied-challenge"]').click());
    const acPanel = host.querySelector('[data-lesson-map-full-panel="applied-challenge"]');
    expect(acPanel).toBeTruthy();
    const targetTa = acPanel.querySelector('textarea');
    expect(targetTa).toBeTruthy();
    act(() => setNativeInput(targetTa, 'Design a greenhouse light optimization test'));
    await act(async () => { host.querySelector('[data-lesson-map-generate="applied-challenge"]').click(); });
    const acCall = handleGenerate.mock.calls.find(c => c[0] === 'applied-challenge');
    expect(acCall[4].appliedChallengePlan?.learningTarget).toBe('Design a greenhouse light optimization test');

    // 6. Memory Aid & Adventure: mount cleanly without throwing and hide duplicate Generate CTAs
    act(() => host.querySelector('[data-lesson-map-options-toggle="memory-aid"]').click());
    const maPanel = host.querySelector('[data-lesson-map-full-panel="memory-aid"]');
    expect(maPanel).toBeTruthy();
    expect(maPanel.querySelector('[data-help-key="memory_aid_generate_button"]')).toBeNull();

    act(() => host.querySelector('[data-lesson-map-options-toggle="adventure"]').click());
    const advPanel = host.querySelector('[data-lesson-map-full-panel="adventure"]');
    expect(advPanel).toBeTruthy();
    expect(advPanel.querySelector('[data-help-key="adventure_start_btn"]')).toBeNull();
  });
});

describe('Track A — Lesson Map dispatch parity, pack hardening, Step 2 controls & collapsed summary pills', () => {
  let host;
  let root;

  function mountView(props = {}) {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root.render(React.createElement(Mod.LessonMapView, {
        t: (k) => k,
        addToast: vi.fn(),
        isTeacherMode: true,
        inputText: 'Photosynthesis converts sunlight, water, and carbon dioxide into glucose and oxygen inside plant chloroplasts.',
        setInputText: vi.fn(),
        sourceTopic: 'Photosynthesis',
        setSourceTopic: vi.fn(),
        gradeLevel: '5th Grade',
        setGradeLevel: vi.fn(),
        leveledTextLanguage: 'English',
        setLeveledTextLanguage: vi.fn(),
        selectedLanguages: ['English'],
        setSelectedLanguages: vi.fn(),
        textFormat: 'Keep Source Format and Tone',
        setTextFormat: vi.fn(),
        studentInterests: [],
        setStudentInterests: vi.fn(),
        history: [],
        handleGenerate: vi.fn(async () => {}),
        handleRestoreView: vi.fn(),
        onOpenViewer: vi.fn(),
        aiTextAvailable: true,
        ...props,
      }));
    });
  }

  function setSelect(el, val) {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
    setter.call(el, val);
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function setInput(el, val) {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(el, val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  afterEach(() => {
    if (root) act(() => root.unmount());
    if (host && host.parentNode) host.remove();
    root = null;
    host = null;
    try { localStorage.clear(); } catch (_) {}
  });

  it('delegates single-box Adventure and Persona to canonical host launchers, while forwarding full rigor & language settings in Pack mode', async () => {
    const handleGenerate = vi.fn(async () => {});
    const handleStartAdventure = vi.fn(async () => {});
    const handleGeneratePersonas = vi.fn(async () => {});
    const onOpenViewer = vi.fn();

    mountView({
      handleGenerate,
      onOpenViewer,
      toolOptions: {
        handleStartAdventure,
        handleGeneratePersonas,
        personaRigorLevel: 'honors',
        personaConventionsPolicy: 'rubric_10',
        personaChoiceCoachingMode: 'inline',
        isPersonaFreeResponse: false,
        adventureLanguageMode: 'Spanish',
        adventureInputMode: 'debate',
        adventureFreeResponseEnabled: true,
        adventureChanceMode: true,
        adventureConsistentCharacters: true,
      },
    });

    act(() => host.querySelector('[data-lesson-map-more-activities-toggle]').click());
    act(() => host.querySelector('[data-lesson-map-purpose-filter="all"]').click());

    // Collapsed summary pills display customized settings at a glance
    expect(host.querySelector('[data-lesson-map-card-summary="persona"]')?.textContent).toContain('Rigor: honors');
    expect(host.querySelector('[data-lesson-map-card-summary="adventure"]')?.textContent).toContain('debate');

    // Single-box Adventure delegates to handleStartAdventure
    await act(async () => { host.querySelector('[data-lesson-map-generate="adventure"]').click(); });
    expect(handleStartAdventure).toHaveBeenCalledOnce();
    expect(handleGenerate).not.toHaveBeenCalled();

    // Single-box Persona delegates to handleGeneratePersonas
    await act(async () => { host.querySelector('[data-lesson-map-generate="persona"]').click(); });
    expect(handleGeneratePersonas).toHaveBeenCalledOnce();
    expect(handleGenerate).not.toHaveBeenCalled();

    // In Pack mode, both run via handleGenerate with complete rigor & adventure config forwarded
    act(() => host.querySelector('[data-lesson-map-mode="pack"]').click());
    act(() => host.querySelector('[data-lesson-map-pack-clear]').click());
    act(() => host.querySelector('[data-lesson-map-box="persona"] button[aria-pressed]').click());
    act(() => host.querySelector('[data-lesson-map-box="adventure"] button[aria-pressed]').click());
    await act(async () => { host.querySelector('[data-lesson-map-build-pack]').click(); });

    const personaCall = handleGenerate.mock.calls.find(c => c[0] === 'persona');
    expect(personaCall).toBeTruthy();
    expect(personaCall[4]).toMatchObject({
      isPersonaFreeResponse: false,
      personaRigorLevel: 'honors',
      personaConventionsPolicy: 'rubric_10',
      personaChoiceCoachingMode: 'inline',
    });

    const advCall = handleGenerate.mock.calls.find(c => c[0] === 'adventure');
    expect(advCall).toBeTruthy();
    expect(advCall[4]).toMatchObject({
      adventureInputMode: 'debate',
      adventureFreeResponseEnabled: true,
      adventureChanceMode: true,
      adventureConsistentCharacters: true,
      adventureLanguageMode: 'Spanish',
    });
  });

  it('forwards buildToolConfig(simplified) in Tiered & Bilingual packs, respects textFormat in skip checks, and retries failed tiers cleanly', async () => {
    let failOnce = true;
    const handleGenerate = vi.fn(async (_type, _lang, _keep, _text, cfg) => {
      if (failOnce && cfg?.grade === '7th Grade') {
        failOnce = false;
        throw new Error('transient');
      }
    });
    const addToast = vi.fn();

    mountView({
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'Spanish',
      selectedLanguages: ['English', 'Spanish'],
      textFormat: 'Podcast Script',
      handleGenerate,
      addToast,
      history: [
        // Existing readings are default format, NOT Podcast Script -> must NOT be falsely skipped!
        { id: 's1', type: 'simplified', gradeLevel: '3rd Grade', language: 'Spanish', config: { grade: '3rd Grade', language: 'Spanish', textFormat: 'Keep Source Format and Tone' } },
        { id: 's2', type: 'simplified', gradeLevel: '5th Grade', language: 'Spanish', config: { grade: '5th Grade', language: 'Spanish', textFormat: 'Keep Source Format and Tone' } },
        { id: 's3', type: 'simplified', gradeLevel: '7th Grade', language: 'Spanish', config: { grade: '7th Grade', language: 'Spanish', textFormat: 'Keep Source Format and Tone' } },
      ],
      toolOptions: {
        leveledTextLength: '50% Shorter',
        includeCharts: true,
        keepCitations: false,
        dokLevel: 'Level 3: Strategic Thinking',
        universalImageStyle: 'Botanical ink',
      },
    });

    // Collapsed Adapted Reading card renders summary pills
    const simpSummary = host.querySelector('[data-lesson-map-card-summary="simplified"]');
    expect(simpSummary?.textContent).toContain('50% Shorter');
    expect(simpSummary?.textContent).toContain('Charts');

    await act(async () => { host.querySelector('[data-lesson-map-tiered-reading]').click(); });
    // All 3 tiers attempted (not skipped) with full simplified config!
    expect(handleGenerate).toHaveBeenCalledTimes(3);
    handleGenerate.mock.calls.forEach(call => {
      expect(call[0]).toBe('simplified');
      expect(call[4]).toMatchObject({
        leveledTextLength: '50% Shorter',
        includeCharts: true,
        keepCitations: false,
        dokLevel: 'Level 3: Strategic Thinking',
        universalImageStyle: 'Botanical ink',
      });
    });

    // Failed tier (7th Grade) preserved in retry banner and retried individually!
    const retryBtn = Array.from(host.querySelectorAll('button')).find(b => /retry/i.test(b.textContent));
    expect(retryBtn).toBeTruthy();
    handleGenerate.mockClear();
    await act(async () => { retryBtn.click(); });
    expect(handleGenerate).toHaveBeenCalledTimes(1);
    expect(handleGenerate.mock.calls[0][4]).toMatchObject({ grade: '7th Grade', leveledTextLength: '50% Shorter', includeCharts: true });

    // Bilingual pair pack also forwards simplified config
    handleGenerate.mockClear();
    await act(async () => { host.querySelector('[data-lesson-map-bilingual-pair="Spanish"]').click(); });
    expect(handleGenerate).toHaveBeenCalledTimes(2);
    expect(handleGenerate.mock.calls[0][4]).toMatchObject({ leveledTextLength: '50% Shorter', includeCharts: true });
  });

  it('syncs Quiz mode defaults on collapsed dropdown change (Poll sets 0 MCQ / 3 open, includes Summative) and resets passage-scoped extras on passage switch', async () => {
    const handleGenerate = vi.fn(async () => {});
    const origQuizStrat = window.AlloModules?.QuizModeStrategies;
    window.AlloModules = window.AlloModules || {};
    window.AlloModules.QuizModeStrategies = {
      getStrategy: (mode) => mode === 'poll'
        ? { defaultMcqCount: 0, defaultReflectionCount: 3, scoringPolicy: { graded: false } }
        : { defaultMcqCount: 3, defaultReflectionCount: 1, scoringPolicy: { graded: true } },
    };

    try {
      const baseProps = {
        t: (k) => k,
        addToast: vi.fn(),
        isTeacherMode: true,
        inputText: 'Passage A explains photosynthesis in plant chloroplasts with sunlight and carbon dioxide.',
        setInputText: vi.fn(),
        sourceTopic: 'Photosynthesis',
        setSourceTopic: vi.fn(),
        gradeLevel: '6th Grade',
        setGradeLevel: vi.fn(),
        leveledTextLanguage: 'English',
        setLeveledTextLanguage: vi.fn(),
        selectedLanguages: ['English'],
        setSelectedLanguages: vi.fn(),
        textFormat: 'Keep Source Format and Tone',
        setTextFormat: vi.fn(),
        studentInterests: [],
        setStudentInterests: vi.fn(),
        history: [],
        handleGenerate,
        handleRestoreView: vi.fn(),
        onOpenViewer: vi.fn(),
        aiTextAvailable: true,
      };
      host = document.createElement('div');
      document.body.appendChild(host);
      root = createRoot(host);
      act(() => { root.render(React.createElement(Mod.LessonMapView, baseProps)); });

      const quizSel = host.querySelector('[data-lesson-map-subtype="quiz"]');
      expect(Array.from(quizSel.options).some(o => o.value === 'summative')).toBe(true);

      // Switching collapsed Quiz dropdown to Poll syncs counts to 0 MCQ / 3 reflection
      act(() => setSelect(quizSel, 'poll'));
      await act(async () => { host.querySelector('[data-lesson-map-generate="quiz"]').click(); });
      const pollCall = handleGenerate.mock.calls.find(c => c[0] === 'quiz');
      expect(pollCall[4]).toMatchObject({ quizMode: 'poll', quizMcqCount: 0, quizReflectionCount: 3 });

      // Simulate Passage A Memory Aid target selection via embedded panel mock, then switch to Passage B -> targets cleared!
      let capturedMaConfigCb = null;
      const origMaPanel = window.AlloModules.MemoryAidStudioPanel;
      window.AlloModules.MemoryAidStudioPanel = (p) => {
        capturedMaConfigCb = p.onConfigChange;
        return React.createElement('div', { 'data-mock-ma-panel': 'true' });
      };
      try {
        act(() => host.querySelector('[data-lesson-map-more-activities-toggle]').click());
        act(() => host.querySelector('[data-lesson-map-purpose-filter="all"]').click());
        act(() => host.querySelector('[data-lesson-map-options-toggle="memory-aid"]').click());
        act(() => { capturedMaConfigCb?.({ memoryAidTargets: ['Chloroplast', 'Stomata'] }); });
        expect(host.querySelector('[data-lesson-map-options-toggle="memory-aid"]')).toBeTruthy();

        // Re-render with Passage B -> clears stale Passage A targets
        act(() => {
          root.render(React.createElement(Mod.LessonMapView, {
            ...baseProps,
            inputText: 'Passage B discusses tectonic plates, earthquakes, and volcanic arcs along the Ring of Fire.',
          }));
        });
        handleGenerate.mockClear();
        await act(async () => { host.querySelector('[data-lesson-map-generate="memory-aid"]').click(); });
        const maCall = handleGenerate.mock.calls.find(c => c[0] === 'memory-aid');
        expect(maCall[4].memoryAidTargets).toBeUndefined();
      } finally {
        window.AlloModules.MemoryAidStudioPanel = origMaPanel;
      }
    } finally {
      window.AlloModules.QuizModeStrategies = origQuizStrat;
    }
  });

  it('wires lessonMapGenerateRef for LessonMapRail, renders Step 2 ReadingSourceChoice/diff guard/toggles, supports offline packs, saves full routine subtypes, and guards missing openExportPreview', async () => {
    const lessonMapGenerateRef = { current: null };
    const setUseEmojis = vi.fn();
    const setTranslationMode = vi.fn();
    const setDifferentiationRange = vi.fn();
    const onLaunchMathFluency = vi.fn();
    const addToast = vi.fn();
    const handleGenerate = vi.fn(async () => {});

    const origReadingChoice = window.AlloModules?.ReadingSourceChoice;
    window.AlloModules = window.AlloModules || {};
    window.AlloModules.ReadingSourceChoice = (p) => React.createElement(
      'select',
      { id: (p.idPrefix || '') + 'reading-activity-source', 'data-mock-reading-source': 'true' }
    );

    try {
      mountView({
        lessonMapGenerateRef,
        leveledTextLanguage: 'Spanish',
        selectedLanguages: ['English', 'Spanish'],
        useEmojis: true,
        setUseEmojis,
        translationMode: 'off',
        setTranslationMode,
        differentiationRange: 'Both',
        setDifferentiationRange,
        onLaunchMathFluency,
        addToast,
        handleGenerate,
        openExportPreview: null,
        history: [{ id: 'g1', type: 'glossary', title: 'Terms' }],
        aiTextAvailable: false,
      });

      // Top shelf Print / Share is safely disabled when openExportPreview is omitted
      const shelfDeliver = host.querySelector('[data-lesson-map-shelf-deliver]');
      expect(shelfDeliver.disabled).toBe(true);

      // Step 2 renders ReadingSourceChoice with scoped idPrefix and Differentiation guard pill
      expect(host.querySelector('#lm-reading-activity-source')).toBeTruthy();
      expect(host.querySelector('[data-lesson-map-diff-active]')).toBeTruthy();
      act(() => host.querySelector('[data-lesson-map-diff-reset]').click());
      expect(setDifferentiationRange).toHaveBeenCalledWith('None');

      // Step 2 More options shows Use emojis & Translation glosses and resets them cleanly
      act(() => host.querySelector('[data-lesson-map-more-tune]').click());
      expect(host.querySelector('[data-lesson-map-step2-emojis]').checked).toBe(true);
      expect(host.querySelector('[data-lesson-map-step2-translation-mode]').value).toBe('off');
      act(() => host.querySelector('[data-lesson-map-reset-extras]').click());
      expect(setUseEmojis).toHaveBeenCalledWith(false);
      expect(setTranslationMode).toHaveBeenCalledWith('auto');

      // Offline-capable pack (Built-in Dictionary + Math Fluency Probes) builds cleanly even when aiTextAvailable is false!
      act(() => host.querySelector('[data-lesson-map-more-activities-toggle]').click());
      act(() => host.querySelector('[data-lesson-map-purpose-filter="all"]').click());
      act(() => setSelect(host.querySelector('[data-lesson-map-subtype="glossary"]'), '__dict__'));
      act(() => setSelect(host.querySelector('[data-lesson-map-subtype="math"]'), 'Fluency Probes'));
      act(() => host.querySelector('[data-lesson-map-mode="pack"]').click());
      act(() => host.querySelector('[data-lesson-map-pack-clear]').click());
      act(() => host.querySelector('[data-lesson-map-box="glossary"] button[aria-pressed]').click());
      act(() => host.querySelector('[data-lesson-map-box="math"] button[aria-pressed]').click());

      // Save routine captures mathMode (not just outline/note-taking/quiz!)
      act(() => host.querySelector('[data-lesson-map-save-routine]').click());
      act(() => setInput(host.querySelector('[data-lesson-map-save-routine-input]'), 'Offline Kit'));
      act(() => host.querySelector('[data-lesson-map-save-routine-confirm]').click());
      const savedRaw = JSON.parse(localStorage.getItem('alloflow_lesson_map_custom_recipes') || '[]');
      expect(savedRaw[0]?.subtypes?.mathMode).toBe('Fluency Probes');

      const buildPackBtn = host.querySelector('[data-lesson-map-build-pack]');
      expect(buildPackBtn.disabled).toBe(false);
      await act(async () => { buildPackBtn.click(); });
      expect(handleGenerate).toHaveBeenCalledWith('glossary', null, false, null, expect.objectContaining({ builtInDictionary: true, inlineFailure: true }));
      expect(onLaunchMathFluency).toHaveBeenCalledOnce();

      // lessonMapGenerateRef invokes runSingleBox (preserving builtInDictionary even from LessonMapRail!)
      handleGenerate.mockClear();
      expect(typeof lessonMapGenerateRef.current).toBe('function');
      await act(async () => { await lessonMapGenerateRef.current('glossary'); });
      expect(handleGenerate).toHaveBeenCalledWith('glossary', null, false, null, expect.objectContaining({ builtInDictionary: true }));

      // Ambiguous reading source error surfaces actionable message instead of generic error
      const ambigErr = new Error('More than one reading is available.');
      ambigErr.code = 'allo/source-ambiguous';
      handleGenerate.mockRejectedValueOnce(ambigErr);
      addToast.mockClear();
      await act(async () => { await lessonMapGenerateRef.current('glossary'); });
      expect(addToast).toHaveBeenCalledWith('More than one reading is available.', 'info');
    } finally {
      window.AlloModules.ReadingSourceChoice = origReadingChoice;
    }
  });
});

describe('Lesson Map hardening pass — flow, batch, bilingual, intent, popup & host wiring', () => {
  it('keeps Step 1 Paste-or-Type open past word #5 until the user confirms Use this material', () => {
    const Wrapper = () => {
      const [txt, setTxt] = React.useState('');
      return React.createElement(Mod.LessonMapView, {
        inputText: txt,
        setInputText: setTxt,
        aiTextAvailable: true,
      });
    };
    mount(Wrapper, {});
    act(() => host.querySelector('[data-lesson-map-branch="lesson"]').click());
    act(() => host.querySelector('[data-lesson-map-source="paste"]').click());
    const ta = host.querySelector('[data-lesson-map-paste-textarea]');
    expect(ta).toBeTruthy();

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, 'One two three four five six seven words typed here');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    // Textarea MUST remain mounted while typing past word #5!
    expect(host.querySelector('[data-lesson-map-paste-textarea]')).toBeTruthy();
    const useBtn = host.querySelector('[data-lesson-map-use-material]');
    expect(useBtn).toBeTruthy();
    expect(useBtn.disabled).toBe(false);

    act(() => useBtn.click());
    expect(host.querySelector('[data-lesson-map-paste-textarea]')).toBeNull();
    expect(host.querySelector('[data-lesson-map-edit-source]')).toBeTruthy();
  });

  it('parses ordinal/hyphenated/word grades without Graduate Level false positives and expands box/grab aliases', () => {
    expect(Mod.parseLessonMapIntent({ branch: 'lesson', gradeLevel: '4th-grade', boxes: ['CER', 'cornell notes', 'math practice'] })).toMatchObject({
      gradeLevel: '4th Grade',
      boxes: ['outline', 'note-taking', 'math'],
    });
    expect(Mod.parseLessonMapIntent({ branch: 'lesson', gradeLevel: '3rd grader', boxes: ['character interview', 'formative'] })).toMatchObject({
      gradeLevel: '3rd Grade',
      boxes: ['persona', 'quiz'],
    });
    expect(Mod.parseLessonMapIntent({ branch: 'lesson', gradeLevel: 'Fifth Grade' }).gradeLevel).toBe('5th Grade');
    expect(Mod.parseLessonMapIntent({ branch: 'lesson', gradeLevel: 'middle school' }).gradeLevel).toBe('7th Grade');
    expect(Mod.parseLessonMapIntent({ branch: 'lesson', gradeLevel: 'high school' }).gradeLevel).toBe('10th Grade');
    expect(Mod.parseLessonMapIntent({ branch: 'lesson', gradeLevel: 'Graduate School' }).gradeLevel).toBe('Graduate Level');
    expect(Mod.parseLessonMapIntent({ branch: 'grab', grabTool: 'fluency maze' }).grabTool).toBe('math-fluency-maze');
  });

  it('hardens offline AlloBot planning (bilingual topic preservation, colon word lists, standards, and voice refinements)', async () => {
    const handleGenerate = vi.fn(async () => {});
    mount(Mod.LessonMapView, {
      inputText: '',
      handleGenerate,
      aiTextAvailable: false,
    });
    const setBot = (val) => {
      const inp = host.querySelector('#lesson-map-bot-input');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(inp, val);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    };

    // Bilingual offline prompt keeps topic & bilingual-pair pill instead of returning empty topic
    act(() => setBot('5th grade water cycle in Arabic and English'));
    await act(async () => { host.querySelector('[data-lesson-map-bot-submit]').click(); });
    expect(host.querySelector('[data-lesson-map-bot-pack-action-pill="bilingual-pair"]')).toBeTruthy();
    expect(host.textContent).toContain('Arabic');
    expect(host.textContent).toMatch(/water cycle/i);

    // Offline colon glossary routes to Grab & Go Glossary with builtInDictionary: true on Apply & Build
    act(() => setBot('offline glossary: habitat, shelter, predator'));
    await act(async () => { host.querySelector('[data-lesson-map-bot-submit]').click(); });
    await act(async () => { host.querySelector('[data-lesson-map-bot-apply-build]').click(); });
    expect(handleGenerate).toHaveBeenCalledWith(
      'glossary',
      null,
      false,
      'habitat, shelter, predator',
      expect.objectContaining({
        builtInDictionary: true,
        inlineFailure: true,
        seed: expect.objectContaining({ kind: 'word-list', dictionary: true }),
      })
    );

    // Voice refinement ignores 2-letter tokens ("in it"), handles combined add+remove, and clears packAction
    const refine = window.AlloModules.applyLessonMapPlanVoiceRefinement;
    const basePlan = { branch: 'lesson', gradeLevel: '5th Grade', language: 'Spanish', packAction: 'bilingual-pair', boxes: ['simplified', 'quiz'] };
    const noBogusLang = refine(basePlan, 'put it in it');
    expect(noBogusLang).toBeNull();
    const combined = refine(basePlan, 'add timeline and remove quiz');
    expect(combined.updatedPlan.boxes).toEqual(['simplified', 'timeline']);
    expect(combined.updatedPlan.packAction).toBeNull();
  });

  it('passes explicit English on Bilingual Pair and Quick Differentiate English copy and shows Stop feedback', async () => {
    const handleGenerate = vi.fn(async () => {});
    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis converts sunlight and water into glucose and oxygen inside leaves.',
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'Spanish',
      history: [{ id: 's5-es', type: 'simplified', title: 'Lectura (ES)', gradeLevel: '5th Grade', language: 'Spanish' }],
      handleGenerate,
      onOpenViewer: vi.fn(),
      aiTextAvailable: true,
    });

    // Bilingual Pair with Spanish already built MUST pass explicit 'English' (not null!)
    const biBtn = host.querySelector('[data-lesson-map-bilingual-pair="Spanish"]');
    expect(biBtn).toBeTruthy();
    await act(async () => { biBtn.click(); });
    expect(handleGenerate).toHaveBeenCalledWith('simplified', 'English', false, null, expect.objectContaining({
      rethrowErrors: true,
      inlineFailure: true,
      grade: '5th Grade',
    }));

    // Quick Differentiate "English copy" on built Spanish box MUST also pass explicit 'English'
    handleGenerate.mockClear();
    act(() => host.querySelector('[data-lesson-map-diff-toggle="simplified"]').click());
    await act(async () => { host.querySelector('[data-lesson-map-diff-lang="English"]').click(); });
    expect(handleGenerate).toHaveBeenCalledWith('simplified', 'English', false, null, expect.objectContaining({
      rethrowErrors: true,
      inlineFailure: true,
    }));
  });

  it('opens offline packet pages without false popup-blocked warnings, nulls opener, leaves the local maker draft alone for a separate site, and exposes Reading Maze card', () => {
    const addToast = vi.fn();
    const fakeWin = { opener: window };
    const origOpen = window.open;
    const openSpy = vi.fn(() => fakeWin);
    window.open = openSpy;
    try {
      localStorage.setItem('alloflow-packets-maker/1', JSON.stringify({ v: 1, homeLanguages: ['es'] }));
      mount(Mod.LessonMapView, {
        inputText: 'Photosynthesis allows plants to convert sunlight and water into glucose.',
        leveledTextLanguage: 'English',
        history: [{ id: 'g1', type: 'glossary', data: [{ term: 'chlorophyll', def: 'Green pigment' }] }],
        addToast,
        resolvePacketsPageUrl: (h) => `https://packets.test/${h}`,
        aiTextAvailable: true,
      });

      act(() => host.querySelector('[data-lesson-map-step4-offline-packet]').click());
      expect(openSpy).toHaveBeenCalledWith('https://packets.test/packets-make.html', '_blank');
      expect(fakeWin.opener).toBeNull();
      expect(addToast).toHaveBeenCalledWith(expect.stringContaining('opened separately'), 'info');
      expect(addToast).not.toHaveBeenCalledWith(expect.stringContaining('Pop-up was blocked'), 'warning');
      const stored = JSON.parse(localStorage.getItem('alloflow-packets-maker/1') || 'null');
      expect(stored.homeLanguages).toEqual(['es']);

      // Branch 3 exposes direct Reading Maze Packet Maker card targeting packets-maze.html
      act(() => host.querySelector('[data-lesson-map-branch="packets"]').click());
      const mazeCard = host.querySelector('[data-lesson-map-packet="maze-maker"]');
      expect(mazeCard).toBeTruthy();
      act(() => mazeCard.click());
      expect(openSpy).toHaveBeenCalledWith('https://packets.test/packets-maze.html', '_blank');

      // Real popup block (window.open returns null) surfaces warning toast cleanly
      openSpy.mockReturnValueOnce(null);
      addToast.mockClear();
      act(() => mazeCard.click());
      expect(addToast).toHaveBeenCalledWith(expect.stringContaining('Pop-up was blocked'), 'warning');
    } finally {
      window.open = origOpen;
      localStorage.removeItem('alloflow-packets-maker/1');
    }
  });

  it('guards hidden / shortcut, makes aria-controls conditional, enables zero-input Grab Math Fluency, and does not clobber existing built lessons with defaults', () => {
    const onLaunchMathFluency = vi.fn();
    const setGradeLevel = vi.fn();
    localStorage.setItem('alloflow_lesson_map_defaults', JSON.stringify({ gradeLevel: '3rd Grade', language: 'Spanish' }));
    try {
      // Saved defaults do NOT overwrite gradeLevel when an existing built lesson (history.length > 0) is open
      mount(Mod.LessonMapView, {
        inputText: 'Photosynthesis converts sunlight and water into glucose inside chloroplasts.',
        gradeLevel: '8th Grade',
        leveledTextLanguage: 'French',
        setGradeLevel,
        history: [{ id: 's1', type: 'simplified', title: 'Reading', gradeLevel: '8th Grade', language: 'French' }],
        onLaunchMathFluency,
        aiTextAvailable: false,
      });
      expect(setGradeLevel).not.toHaveBeenCalled();

      // Tool Finder omits dangling aria-controls when listbox is not rendered
      const finder = host.querySelector('[data-lesson-map-tool-finder-input]');
      expect(finder.getAttribute('aria-controls')).toBeNull();

      // Global '/' shortcut does NOT steal focus when Lesson Map wrapper is aria-hidden="true"
      host.setAttribute('aria-hidden', 'true');
      const otherBtn = document.createElement('button');
      document.body.appendChild(otherBtn);
      otherBtn.focus();
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true }));
      expect(document.activeElement).not.toBe(finder);
      otherBtn.remove();
      host.removeAttribute('aria-hidden');

      // Grab & Go Math Practice -> Fluency Probes stays enabled with zero input even when AI is off
      act(() => host.querySelector('[data-lesson-map-branch="grab"]').click());
      act(() => host.querySelector('[data-lesson-map-grab-tool="math"]').click());
      const mathSub = host.querySelector('[data-lesson-map-subtype="math"]');
      act(() => {
        mathSub.value = 'Fluency Probes';
        mathSub.dispatchEvent(new Event('change', { bubbles: true }));
      });
      const runBtn = host.querySelector('[data-lesson-map-grab-run]');
      expect(runBtn.disabled).toBe(false);
      act(() => runBtn.click());
      expect(onLaunchMathFluency).toHaveBeenCalledOnce();
    } finally {
      localStorage.removeItem('alloflow_lesson_map_defaults');
    }
  });

  it('tracks gemini-bridge under Brainstorm card, shows human Rail labels, and wires host viewer transitions in AlloFlowANTI.txt', () => {
    const fs = require('node:fs');
    const hostSrc = fs.readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
    expect(hostSrc).toContain("onOpenWordSounds: typeof handleOpenWordSounds === 'function' ? () => { handleOpenWordSounds(); setLessonMapSurface('viewer'); } : null");
    expect(hostSrc).toContain("openSourceView: (opts) => { openSourceView(opts); setLessonMapSurface('viewer'); }");
    expect(hostSrc).toContain('...View.createWorkspaceActions({');
    const viewSrc = fs.readFileSync(resolve('view_lesson_map_source.jsx'), 'utf8');
    expect(viewSrc).toContain("localStorage.setItem('alloflow_lesson_map_mode', 'off')");
    expect(viewSrc).toContain('handlePreviewBlueprintStep(...args)');

    mount(Mod.LessonMapView, {
      inputText: 'Photosynthesis converts sunlight and water into glucose inside plant chloroplasts.',
      history: [{ id: 'sim-1', type: 'gemini-bridge', title: 'Chloroplast Simulator' }],
      aiTextAvailable: true,
    });
    act(() => host.querySelector('[data-lesson-map-more-activities-toggle]').click());
    expect(host.querySelector('[data-lesson-map-ready-badge="brainstorm"]')).toBeTruthy();

    act(() => root.unmount());
    host.remove();
    mount(Mod.LessonMapRail, {
      history: [{ id: 'sim-1', type: 'gemini-bridge' }, { id: 'mf-1', type: 'math-fluency-probe' }],
      activeResourceId: 'sim-1',
      aiTextAvailable: true,
    });
    expect(host.querySelector('[data-lesson-map-rail-item="gemini-bridge"]').textContent).toContain('Interactive Simulation');
    act(() => host.querySelector('[data-lesson-map-rail-picker="gemini-bridge"]').click());
    expect(host.querySelector('[data-lesson-map-rail-switcher-menu] [data-lesson-map-rail-item="math-fluency-probe"]').textContent).toContain('Math Fluency');
  });
});
