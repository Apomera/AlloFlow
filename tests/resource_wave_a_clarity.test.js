// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

const read = (f) => readFileSync(resolve(f), 'utf8');
const roots = [];

function mount(Component, props) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  roots.push(root);
  act(() => root.render(React.createElement(Component, props)));
  return { host, rerender: (p) => act(() => root.render(React.createElement(Component, p))) };
}

function makeFakeSpeechPlayer() {
  let playing = false;
  const calls = [];
  const state = { stopped: 0, calls };
  window.AlloSpeechPlayer = {
    speak: (text, opts) => {
      playing = true;
      calls.push({ text, opts });
      return Promise.resolve('id-1');
    },
    stop: () => {
      if (playing) state.stopped += 1;
      playing = false;
    },
    isPlaying: () => playing,
  };
  return state;
}

const t = (key) => key;

beforeAll(() => {
  globalThis.React = window.React = React;
  globalThis.ReactDOM = window.ReactDOM = require(resolve('desktop/web-app/node_modules/react-dom'));
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const noopIcon = (p) => React.createElement('span', { 'aria-hidden': 'true', className: p && p.className });
  window.AlloIcons = new Proxy({}, { get: () => noopIcon });
  for (const file of [
    'app_styles_module.js',
    'view_faq_module.js',
    'view_directions_result_module.js',
    'view_alignment_report_module.js',
    'view_dbq_module.js',
    'view_persona_chat_module.js',
    'view_image_module.js',
    'view_math_module.js',
    'view_brainstorm_module.js',
    'view_concept_sort_module.js',
  ]) {
    new Function(read(file))();
  }
});

afterEach(() => {
  roots.splice(0).forEach((root) => act(() => root.unmount()));
  document.body.innerHTML = '';
  delete window.AlloSpeechPlayer;
  delete window.__alloMuted;
  delete window.__alloReadingSettings;
  vi.restoreAllMocks();
});

describe('Wave A: Dark and Reading-Theme contrast & CSS fixes', () => {
  it('includes text-slate-950 dark rule, native dialog[open], FAQ sentence exemption, and Quest Map reading-theme rule', () => {
    const css = read('app_styles_source.jsx');
    expect(css).toContain('.theme-dark .allo-docsuite .text-slate-950');
    expect(css).toMatch(/dialog\[open\]/);
    expect(css).toContain('[data-faq-view] button[data-faq-sentence="true"]');
    expect(css).toContain('[data-faq-speaking="true"]');
    expect(css).toContain('[data-quest-map-card="true"]');
  });

  it('marks FAQ sentence buttons with data-faq-sentence and data-faq-speaking for reading themes', () => {
    const { host } = mount(window.AlloModules.FaqView, {
      generatedContent: { id: 'faq-1', data: [{ question: 'Why is the sky blue?', answer: 'Rayleigh scattering.' }] },
      t,
      isTeacherMode: false,
      isEditingFaq: false,
      splitTextToSentences: (s) => [s],
      formatInteractiveText: (s) => s,
      voiceSpeed: 1,
      isPlaying: true,
      playingContentId: 'faq-active',
      playbackState: { currentIdx: 0 },
      handleSpeak: vi.fn(),
    });
    const qSentence = host.querySelector('button[data-faq-sentence="true"]');
    expect(qSentence).not.toBeNull();
    expect(qSentence.getAttribute('data-faq-speaking')).toBe('true');
  });

  it('marks Directions Quest Map card for reading-theme override and gives SVG station icons explicit dark fill', () => {
    const src = read('view_directions_result_source.jsx');
    expect(src).toContain('data-quest-map-card="true"');
    expect(src).toMatch(/fill=\{station\.visited\s*\?\s*'#065f46'\s*:\s*'#1e293b'\}/);
  });

  it('uses dark-theme-safe Tailwind classes in AlignmentReportView and wires clickable artifact links via handleRestoreView', () => {
    const src = read('view_alignment_report_source.jsx');
    expect(src).not.toContain("backgroundColor: '#fef3c7'");
    expect(src).not.toContain("backgroundColor: '#ecfdf5'");
    expect(src).not.toContain("bg: '#fef2f2'");
    expect(src).toContain('fill="currentColor"');

    const restore = vi.fn();
    const { host } = mount(window.AlloModules.AlignmentReportView, {
      t,
      history: [{ id: 'art-42', type: 'quiz', title: 'Water Cycle Exit Ticket' }],
      handleRestoreView: restore,
      generatedContent: {
        id: 'audit-1',
        type: 'alignment-report',
        data: {
          comprehensive: {
            overall: { score: 85, label: 'Strong Alignment', dimensionsEvaluated: 1, dimensionsApplicable: 1, dimensionsTotal: 1 },
            auditScope: { includedArtifacts: [{ id: 'art-42', type: 'quiz', title: 'Water Cycle Exit Ticket' }] },
            standards: {
              status: 'Aligned',
              summary: 'Matches target standard.',
              perStandard: [{ code: '5-ESS2-1', standard: '5-ESS2-1', title: 'Earth Systems', status: 'Aligned', evidence: ['Covered in quiz'] }],
            },
          },
        },
      },
    });
    const openBtn = host.querySelector('button[data-alignment-open-artifact="art-42"]');
    expect(openBtn).not.toBeNull();
    act(() => openBtn.click());
    expect(restore).toHaveBeenCalledWith(expect.objectContaining({ id: 'art-42' }));
  });

  it('removes inline hex tab/badge colors and hardcoded px text sizes from DBQView', () => {
    const src = read('view_dbq_source.jsx');
    expect(src).not.toMatch(/text-\[\d+px\]/);
    expect(src).not.toContain("fontSize: '0.625rem'");
    expect(src).not.toContain("background: activeTab === tab ? '#EEF2FF'");
  });

  it('wraps PersonaChatView portal with theme-* ancestor around .allo-docsuite and passes data-reading-theme', () => {
    const src = read('view_persona_chat_source.jsx');
    expect(src).toContain('className={`theme-${_personaShellTheme} fixed inset-0 z-[9999]`}');
    expect(src).toContain('data-reading-theme={_personaReadingTheme}');
    window.__alloReadingSettings = {
      get: () => ({ readingTheme: 'dark', fontClass: '' }),
    };
    const ErrorBoundary = ({ children }) => children;
    mount(window.AlloModules.PersonaChatView, {
      t,
      theme: 'dark',
      isTeacherMode: false,
      ErrorBoundary,
      personaState: {
        mode: 'single',
        selectedCharacter: { name: 'Ada Lovelace', role: 'Mathematician', bio: 'Pioneer of computing.', avatar: '💻' },
        selectedCharacters: [],
        chatHistory: [],
        suggestions: [],
        panelSuggestions: [],
        earnedBadges: [],
      },
      personaInput: '',
      setPersonaInput: vi.fn(),
      handlePersonaChatSubmit: vi.fn(),
      handleClosePersona: vi.fn(),
      isListening: false,
      toggleSpeechToText: vi.fn(),
      handleSpeak: vi.fn(),
      playingContentId: null,
      stopPlayback: vi.fn(),
    });
    const suite = document.body.querySelector('.theme-dark > .allo-docsuite[data-reading-theme="dark"]');
    expect(suite).not.toBeNull();
  });

  it('has zero hardcoded text-[Npx] classes in Glossary source', () => {
    const src = read('view_glossary_source.jsx');
    expect(src.match(/text-\[\d+px\]/g) || []).toEqual([]);
  });
});

describe('Wave A: Audio Stop toggles, Brainstorm edit guard & Concept Sort persistence', () => {
  it('Visuals Listen button toggles Stop cleanly when host handleSpeak and stopPlayback are provided', () => {
    const speak = vi.fn();
    const stop = vi.fn();
    const { host } = mount(window.AlloModules.ImageView, {
      t,
      isTeacherMode: false,
      leveledTextLanguage: 'English',
      handleSpeak: speak,
      stopPlayback: stop,
      generatedContent: {
        id: 'img-1',
        type: 'image',
        data: { imageUrl: 'data:image/png;base64,AAAA', altText: 'A diagram of a plant cell showing chloroplasts.' },
      },
    });
    const img = host.querySelector('img');
    expect(img.className).toContain('bg-white');
    const btn = host.querySelector('[data-visual-listen]');
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    act(() => btn.click());
    expect(speak).toHaveBeenCalledTimes(1);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.textContent).toContain('Stop');
    act(() => btn.click());
    expect(stop).toHaveBeenCalledTimes(1);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(read('view_image_source.jsx')).not.toMatch(/text-\[\d+px\]/);
  });

  it('Math problem Listen button toggles aria-pressed and Stop label cleanly', () => {
    const player = makeFakeSpeechPlayer();
    const { host } = mount(window.AlloModules.MathView, {
      t,
      isTeacherMode: false,
      mathResourceId: 'math-1',
      generatedContent: {
        id: 'math-1',
        type: 'math',
        data: {
          title: 'Fractions',
          problems: [{ question: 'What is 1/2 + 1/4?', answer: '3/4' }],
        },
      },
    });
    const btn = host.querySelector('[data-math-listen="0"]');
    expect(btn).not.toBeNull();
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    act(() => btn.click());
    expect(player.calls).toHaveLength(1);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.textContent).toContain('Stop');
    act(() => btn.click());
    expect(player.stopped).toBe(1);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
  });

  it('Brainstorm hides edit inputs from students even when isEditingBrainstorm is true, and toggles Listen/Stop', () => {
    const player = makeFakeSpeechPlayer();
    const { host } = mount(window.AlloModules.BrainstormView, {
      t,
      isTeacherMode: false,
      isEditingBrainstorm: true,
      generatedContent: {
        id: 'bs-1',
        type: 'brainstorm',
        data: [
          { title: 'Solar Oven', description: 'Build with cardboard.', connection: 'Thermal energy' },
          { kind: 'discussion', title: 'Energy Debate', openingQuestion: 'Which source is cleanest?', questionSets: [] },
        ],
      },
    });
    expect(host.querySelector('input[type="text"]')).toBeNull();
    const stdBtn = host.querySelector('[data-brainstorm-listen="0"]');
    expect(stdBtn).not.toBeNull();
    expect(stdBtn.getAttribute('aria-pressed')).toBe('false');
    act(() => stdBtn.click());
    expect(player.calls).toHaveLength(1);
    expect(stdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(stdBtn.textContent).toContain('Stop');
    act(() => stdBtn.click());
    expect(player.stopped).toBe(1);
    expect(stdBtn.getAttribute('aria-pressed')).toBe('false');

    const discBtn = host.querySelector('[data-brainstorm-listen="discussion"]');
    act(() => discBtn.click());
    expect(discBtn.getAttribute('aria-pressed')).toBe('true');
    act(() => discBtn.click());
    expect(discBtn.getAttribute('aria-pressed')).toBe('false');
  });

  it('Concept Sort toggles Listen/Stop and persists student reasoning via handleStudentInput', () => {
    const player = makeFakeSpeechPlayer();
    const onInput = vi.fn();
    const { host } = mount(window.AlloModules.ConceptSortView, {
      t,
      isTeacherMode: false,
      studentResponses: { 'cs-1': { reasoning: 'Sorted by habitat' } },
      handleStudentInput: onInput,
      generatedContent: {
        id: 'cs-1',
        type: 'concept-sort',
        data: {
          categories: [{ id: 'c1', label: 'Mammals' }],
          items: [{ id: 'i1', content: 'Whale', categoryId: 'c1' }],
        },
      },
    });
    const listenBtn = host.querySelector('[data-concept-sort-listen]');
    expect(listenBtn.getAttribute('aria-pressed')).toBe('false');
    act(() => listenBtn.click());
    expect(player.calls).toHaveLength(1);
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');
    expect(listenBtn.textContent).toContain('Stop');
    act(() => listenBtn.click());
    expect(player.stopped).toBe(1);
    expect(listenBtn.getAttribute('aria-pressed')).toBe('false');

    act(() => host.querySelector('[data-concept-sort-reasoning-toggle]').click());
    const ta = host.querySelector('#concept-sort-reasoning-input');
    expect(ta.value).toBe('Sorted by habitat');
  });
});

describe('Wave A: Host output header titles and prop wiring', () => {
  it('keeps AlloFlowANTI.txt, desktop App.jsx, and ui_strings.js aligned on output headers and host props', () => {
    const uiStrings = JSON.parse(read('ui_strings.js'));
    expect(uiStrings.faq.student_title).toBe('FAQs');
    expect(uiStrings.math.practice_title).toBe('Math Practice');

    for (const file of ['AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const src = read(file);
      expect(src).toContain("activeView === 'analysis' ? <><Sparkles className=\"text-indigo-600\" size={20} /> {t('analysis.title') || 'Source Analysis'}</>");
      expect(src).toContain("activeView === 'faq' ? <><FileQuestion className=\"text-cyan-600\" size={20} /> {isTeacherMode ? (t('faq.title') || 'FAQs') : (t('faq.student_title') || 'FAQs')}</>");
      expect(src).toContain("activeView === 'alignment-report' ? <><ShieldCheck className=\"text-emerald-600\" size={20} /> {t('alignment.title') || 'Lesson Audit'}</>");
      expect(src).toContain("t('lesson_plan.family_guide_title') || t('common.family_guide') || 'Family Guide'");
      expect(src).toContain("activeView === 'math' ? <><Calculator className=\"text-blue-600\" size={20} /> {t('math.practice_title') || 'Math Practice'}</>");
      // e9661e2ca1 (karaoke TTS) also passes playbackState, selectedVoice and voiceSpeed here.
      expect(src).toContain('handleRefinePanel, handleUpdateVisualLabel, handleUpdateVisualPanel, handleSpeak, playingContentId, isPlaying, stopPlayback, playbackState, selectedVoice, voiceSpeed, handleScoreUpdate,');
      expect(src).toContain('handleRestoreView: handleOpenHistoryResource,');
      for (const view of ['TimelineView', 'ConceptSortView']) {
        const start = indexOfOrThrow(src, 'React.createElement(window.AlloModules.' + view + ', {');
        expect(start, view).toBeGreaterThan(0);
        const props = src.slice(start, start + 1400);
        expect(props, view).toContain('key: resourceWorkScope, studentResponses: activeStudentResponses, handleStudentInput, studentWorkStatus,');
      }
    }
  });
});
