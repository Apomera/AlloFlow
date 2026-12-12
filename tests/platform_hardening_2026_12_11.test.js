import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;
const t = (key, opts) => (opts && opts.defaultValue) || key;

let root, host;
async function renderEl(element) {
  if (!root) {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  }
  await act(async () => root.render(element));
}

beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t });
  window.__alloT = t;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  for (const mod of [
    'pure_helpers_module.js',
    'phase_n_misc_helpers_module.js',
    'view_renderers_module.js',
    'view_outline_module.js',
    'view_lesson_plan_module.js',
    'host_handlers_module.js',
  ]) {
    loadAlloModule(mod);
  }
});

afterEach(async () => {
  if (root) {
    await act(async () => root.unmount());
    root = null;
  }
  if (host) {
    host.remove();
    host = null;
  }
});

describe('Lazy loader retry resilience across host shells', () => {
  const hosts = [
    'AlloFlowANTI.txt',
    'desktop/web-app/src/AlloFlowANTI.txt',
    'desktop/web-app/src/App.jsx',
  ];

  it.each(hosts)('%s has zero permanent var L=false lazy latches and cleans failed script nodes on retry', (rel) => {
    const src = readFileSync(resolve(process.cwd(), rel), 'utf8');
    expect(src).not.toMatch(/window\.__alloLazy\w+\s*=\s*\(function\(\)\s*\{\s*var\s+L\s*=\s*false/);
    expect(src).toContain("if (existing && existing.status === 'failed')");
    expect(src).toContain('window.__alloLazyWordSounds = () => {');
    expect(src).toContain('window.__alloLazySymbolStudio = () => {');
    expect(src).toContain('window.__alloLazySimplifiedView = () => {');
    expect(src).toContain('window.__alloLazyStandardsSnapshots = () => {');
  });
});

describe('Visual Organizer karaoke tracking and Flow Chart per-branch Listen', () => {
  const makeOrg = (type) => ({
    id: 'org-karaoke-' + type,
    type: 'outline',
    title: 'Solar Organizer',
    data: {
      type,
      structureType: type,
      main: 'Solar Energy',
      branches: [
        { title: 'Capture Light', title_en: 'Capturer', items: ['Photons hit silicon'], items_en: ['Photons'] },
        { title: 'Generate Current', title_en: 'Courant', items: ['Electrons flow'], items_en: ['Électrons'] },
        { title: 'Shared', title_en: 'Commun', items: ['Clean energy'], items_en: ['Énergie propre'] },
      ],
    },
  });

  it.each(['Structured Outline', 'Flow Chart', 'Venn Diagram'])('%s highlights active karaoke groups and routes branch Listen through outlineAudio.playFromGroup', async (type) => {
    const playFromGroup = vi.fn();
    const outlineAudio = {
      isPlaying: true,
      activeGroupKey: 'branch:0:item:0',
      playFromGroup,
    };
    const outlineAudioData = {
      firstIndexByGroup: { main: 0, 'branch:0': 1, 'branch:0:item:0': 2, 'branch:1': 3 },
    };
    const node = window.AlloModules.ViewRenderers.renderOutlineContent({
      t,
      generatedContent: makeOrg(type),
      leveledTextLanguage: 'English',
      outlineTranslationMode: 'bilingual',
      setOutlineTranslationMode: vi.fn(),
      isTeacherMode: true,
      isEditingOutline: false,
      isInteractiveVenn: false,
      isVennPlaying: false,
      isProcessing: false,
      handleOutlineChange: vi.fn(),
      ErrorBoundary: (p) => p.children,
      outlineAudio,
      outlineAudioData,
    });
    await renderEl(node);

    const active = host.querySelector('[data-karaoke-active="true"]');
    expect(active).toBeTruthy();
    expect(active.textContent).toContain('Photons hit silicon');

    const listenBtn = host.querySelector('[data-outline-branch-listen="0"]');
    expect(listenBtn).toBeTruthy();
    await act(async () => listenBtn.click());
    expect(playFromGroup).toHaveBeenCalledWith('branch:0');
  });

  it('Venn Diagram keeps translation inputs visible in Edit Text even when outlineTranslationMode is target-only', async () => {
    const node = window.AlloModules.ViewRenderers.renderOutlineContent({
      t,
      generatedContent: makeOrg('Venn Diagram'),
      leveledTextLanguage: 'French',
      outlineTranslationMode: 'target',
      setOutlineTranslationMode: vi.fn(),
      isTeacherMode: true,
      isEditingOutline: true,
      isInteractiveVenn: false,
      isVennPlaying: false,
      isProcessing: false,
      handleOutlineChange: vi.fn(),
      ErrorBoundary: (p) => p.children,
    });
    await renderEl(node);
    const values = [...host.querySelectorAll('input')].map((el) => el.value);
    expect(values).toContain('Capturer');
    expect(values).toContain('Photons');
  });

  it('OutlineView forwards outlineAudio and outlineAudioData into renderOutlineContent', async () => {
    const mockAudio = { isPlaying: false, activeGroupKey: null, playFromGroup: vi.fn(), toggle: vi.fn(), stop: vi.fn() };
    const mockData = { entries: [{ text: 'Solar Energy' }], sentences: ['Solar Energy'], firstIndexByGroup: { main: 0 }, entriesByGroup: {} };
    window.AlloModules.KaraokeResourceReadAloud = {
      collectParts: () => [],
      buildEntries: () => mockData,
      useKaraokeResourceAudio: () => mockAudio,
      KaraokeAudioControls: () => null,
    };
    const renderOutlineContent = vi.fn(() => React.createElement('div', { 'data-rendered': 'true' }));
    await renderEl(
      React.createElement(window.AlloModules.OutlineView, {
        t,
        generatedContent: makeOrg('Structured Outline'),
        isTeacherMode: true,
        isEditingOutline: false,
        isInteractiveMap: false,
        leveledTextLanguage: 'English',
        handleSpeak: vi.fn(),
        renderOutlineContent,
        ErrorBoundary: (p) => p.children,
      })
    );
    expect(renderOutlineContent).toHaveBeenCalledWith(
      expect.objectContaining({ outlineAudio: mockAudio, outlineAudioData: mockData })
    );
    delete window.AlloModules.KaraokeResourceReadAloud;
  });
});

describe('clearAllStudentRecords store shape & live sync', () => {
  it('resets alloflow_survey_responses as an object {} and notifies StudentAnalytics listeners', () => {
    const state = {
      probe: { A: [1] },
      logs: { A: [1] },
      goals: { A: { target: 90 } },
      cbm: { A: [1] },
      surveys: { A: { score: 4 } },
      fidelity: [{ step: 1 }],
      counter: 3,
    };
    const wrap = (k) => (u) => { state[k] = typeof u === 'function' ? u(state[k]) : u; };
    const events = [];
    const onImported = (e) => events.push(e.detail);
    window.addEventListener('alloflow:study-bundle-imported', onImported);
    try {
      const handlers = window.AlloModules.createHostHandlers({
        setProbeHistory: wrap('probe'),
        setInterventionLogs: wrap('logs'),
        setRtiGoals: wrap('goals'),
        setExternalCBMScores: wrap('cbm'),
        setSurveyResponses: wrap('surveys'),
        setFidelityLog: wrap('fidelity'),
        setSessionCounter: wrap('counter'),
      });
      handlers.clearAllStudentRecords();
      expect(state.surveys).toEqual({});
      expect(localStorage.getItem('alloflow_survey_responses')).toBe('{}');
      expect(localStorage.getItem('alloflow_rti_goals')).toBe('{}');
      expect(localStorage.getItem('alloflow_external_cbm')).toBe('{}');
      expect(events.some((d) => d && d.source === 'clear-all-student-records')).toBe(true);
    } finally {
      window.removeEventListener('alloflow:study-bundle-imported', onImported);
    }
  });
});

describe('Lesson Plan keyboard-accessible per-section Listen buttons', () => {
  it('renders keyboard-accessible Listen buttons for karaoke sections and jumps playback on click', async () => {
    const playFrom = vi.fn();
    const mockAudio = { isPlaying: true, activeGroupKey: 'hook', playFrom, toggle: vi.fn(), stop: vi.fn() };
    const mockData = {
      entries: [{ text: 'EQ' }, { text: 'Hook' }, { text: 'Direct' }, { text: 'Guided' }, { text: 'Indep' }, { text: 'Closure' }],
      sentences: ['EQ', 'Hook', 'Direct', 'Guided', 'Indep', 'Closure'],
      firstIndexByGroup: { eq: 0, hook: 1, directInstruction: 2, guidedPractice: 3, independentPractice: 4, closure: 5 },
      entriesByGroup: {},
    };
    window.AlloModules.KaraokeResourceReadAloud = {
      collectParts: () => [],
      buildEntries: () => mockData,
      useKaraokeResourceAudio: () => mockAudio,
      KaraokeAudioControls: () => null,
    };
    try {
      await renderEl(
        React.createElement(window.AlloModules.LessonPlanView, {
          t,
          isTeacherMode: true,
          isEditingLessonPlan: false,
          leveledTextLanguage: 'English',
          handleSpeak: vi.fn(),
          getRows: () => 2,
          normalizeMaterialItem: (m) => String(m || ''),
          BilingualFieldRenderer: ({ text }) => React.createElement('span', null, String(text || '')),
          generatedContent: {
            id: 'lp-a11y',
            type: 'lesson-plan',
            title: 'Solar Lesson',
            data: {
              essentialQuestion: 'How do solar panels work?',
              objectives: ['Explain photovoltaic cells'],
              hook: 'Hold up a solar calculator.',
              directInstruction: 'Explain silicon semiconductors.',
              guidedPractice: 'Diagram electron flow together.',
              independentPractice: 'Complete writing scaffolds.',
              closure: 'Exit ticket reflection.',
            },
          },
        })
      );
      for (const group of ['eq', 'hook', 'directInstruction', 'guidedPractice', 'independentPractice', 'closure']) {
        expect(host.querySelector(`[data-lesson-plan-section-listen="${group}"]`)).toBeTruthy();
      }
      expect(host.querySelector('[data-lesson-plan-section-listen="hook"]').getAttribute('aria-pressed')).toBe('true');
      await act(async () => host.querySelector('[data-lesson-plan-section-listen="closure"]').click());
      expect(playFrom).toHaveBeenCalledWith(5);
    } finally {
      delete window.AlloModules.KaraokeResourceReadAloud;
    }
  });
});
