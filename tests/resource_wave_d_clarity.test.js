// Wave D resource clarity regressions across Directions, FAQ, Sentence Frames,
// Brainstorm/Discussion Kit, Concept Sort, Source Analysis, fullscreen game &
// 3D Concept Map Reading Settings overlays, host BilingualFieldRenderer/Analysis
// wiring, and Help Mode 100% view coverage.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { loadAlloModule } from './setup.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
let React, ReactDOMClient, act;
let root = null;
let host = null;

beforeAll(() => {
  React = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react'));
  ReactDOMClient = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/client'));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  window.AlloLanguageContext = React.createContext({ t: (k) => k });
  window.fisherYatesShuffle = (arr) => [...arr];
  [
    'view_directions_result_module.js',
    'view_faq_module.js',
    'view_sentence_frames_module.js',
    'view_brainstorm_module.js',
    'view_concept_sort_module.js',
    'view_analysis_module.js',
    'games_module.js',
    'view_renderers_module.js',
    'view_persona_workspace_module.js',
    'view_dbq_module.js',
    'view_lesson_teaching_script_module.js',
    'view_outline_module.js',
    'view_alignment_report_module.js',
    'view_word_sounds_preview_module.js',
    'view_timeline_module.js',
  ].forEach(loadAlloModule);
});

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  root = null;
  if (host) host.remove();
  host = null;
  const cgOverlay = document.getElementById('vo-cg3d-overlay');
  if (cgOverlay && typeof cgOverlay.__alloDestroy === 'function') cgOverlay.__alloDestroy(false);
  else if (cgOverlay) cgOverlay.remove();
  delete window.__alloOpenReadingSettings;
  delete window.__alloUseBionic;
  delete window.__alloBionicReact;
  delete window.__alloT;
  delete window.AlloDictationButton;
  delete window.AlloSpeechPlayer;
  vi.restoreAllMocks();
});

function mount(element) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  act(() => root.render(element));
  return host;
}

describe('Wave D: Directions, FAQ, and Sentence Frames clarity', () => {
  it('Directions wires Help Mode keys and enlarges Quest Map SVG labels to legible sizes', () => {
    const DirectionsResult = window.AlloModules.DirectionsResult.DirectionsResultView;
    expect(typeof DirectionsResult).toBe('function');
    const el = mount(
      React.createElement(DirectionsResult, {
        t: (k) => k,
        title: 'Lab Procedure',
        bodyHtml: '<p>Fill beaker with 100 mL of water, then record the temperature.</p>',
        showQuestMap: true,
        onToggleMap: vi.fn(),
        stationViews: [
          { id: 'st1', title: 'Reading', typeLabel: 'Passage', icon: '📖', shape: 'circle', visited: true },
          { id: 'st2', title: 'Quiz', typeLabel: 'Check', icon: '📝', shape: 'square', visited: false },
        ],
        goalViews: [
          { id: 'g1', label: 'Complete the reading station', done: true },
          { id: 'g2', label: 'Score 80% on the quick check', done: false },
        ],
        recommendationView: { nextId: 'st2', nextGoalLabel: 'Score 80% on the quick check' },
        onSelectStation: vi.fn(),
      })
    );
    expect(el.querySelector('[data-help-key="directions_result_panel"]')).toBeTruthy();
    expect(el.querySelector('[data-help-key="directions_quest_map"]')).toBeTruthy();
    expect(el.querySelector('[data-help-key="directions_goals"]')).toBeTruthy();

    // Quest Map SVG labels should all be >= 7.5px (no tiny 6px/7px labels)
    const svgTexts = [...el.querySelectorAll('svg text[font-size]')];
    expect(svgTexts.length).toBeGreaterThan(0);
    for (const node of svgTexts) {
      expect(Number(node.getAttribute('font-size'))).toBeGreaterThanOrEqual(7.5);
    }
  });

  it('FAQ renders Bionic/Syllables formatting, numeric speed readout, and control tooltips', () => {
    const FaqView = window.AlloModules.FaqView;
    expect(typeof FaqView).toBe('function');
    window.__alloUseBionic = () => true;
    window.__alloBionicReact = (s) => React.createElement('span', { 'data-bionic-applied': 'true' }, s);

    const el = mount(
      React.createElement(FaqView, {
        t: (k) => k,
        isTeacherMode: false,
        isPlaying: true,
        playingContentId: 'faq-active',
        voiceSpeed: 1.25,
        setVoiceSpeed: vi.fn(),
        generatedContent: {
          id: 'faq-d1',
          type: 'faq',
          data: [
            {
              question: 'Why do leaves change color?',
              answer: 'Chlorophyll breaks down in autumn.',
              evidence: 'Paragraph 2 explains pigment shifts.',
            },
          ],
        },
      })
    );
    const speedReadout = el.querySelector('[data-faq-speed-value="true"]');
    expect(speedReadout).toBeTruthy();
    expect(speedReadout.textContent).toContain('1.3×');
    expect(el.querySelectorAll('[data-bionic-applied="true"]').length).toBeGreaterThan(0);
  });

  it('Sentence Frames shows a clear tier-active filter hint when a specific tier is selected', () => {
    const SentenceFramesView = window.AlloModules.SentenceFramesView;
    expect(typeof SentenceFramesView).toBe('function');
    const el = mount(
      React.createElement(SentenceFramesView, {
        t: (k) => k,
        isTeacherMode: false,
        generatedContent: {
          id: 'sf-d1',
          type: 'sentence-frames',
          data: {
            mode: 'list',
            wordBank: ['ecosystem', 'producer'],
            items: [
              { id: 'f1', tier: 'emerging', text: 'A ___ makes food.' },
              { id: 'f2', tier: 'expanding', text: 'Within an ___, energy transfers.' },
            ],
          },
        },
        studentResponses: {},
        handleStudentInput: vi.fn(),
      })
    );
    expect(el.querySelector('[data-scaffolds-tier-active="true"]')).toBeNull();
    const emergingBtn = el.querySelector('button[data-tier-filter="emerging"]');
    expect(emergingBtn).toBeTruthy();
    act(() => emergingBtn.click());
    const banner = el.querySelector('[data-scaffolds-tier-active="true"]');
    expect(banner).toBeTruthy();
    expect(banner.textContent).toMatch(/Emerging/i);
  });
});

describe('Wave D: Brainstorm, Concept Sort, and Source Analysis clarity', () => {
  it('Brainstorm applies live Bionic Reading and shows saved-on-device status when student answers exist', () => {
    const BrainstormView = window.AlloModules.BrainstormView;
    expect(typeof BrainstormView).toBe('function');
    window.__alloUseBionic = () => true;
    window.__alloBionicReact = (s) => React.createElement('span', { 'data-bionic-applied': 'true' }, s);

    const openingQ = 'How does gravity shape orbits?';
    // Match activityResponseKey format by rendering once to discover the textarea response key
    const initialEl = mount(
      React.createElement(BrainstormView, {
        t: (k) => k,
        isTeacherMode: false,
        generatedContent: {
          id: 'bs-d1',
          type: 'brainstorm',
          data: [
            {
              kind: 'discussion',
              title: 'Gravity Seminar',
              protocol: 'socratic-seminar',
              openingQuestion: openingQ,
              questionSets: [{ depth: 'literal', questions: ['What keeps planets in orbit?'] }],
              talkStems: { agree: ['I agree because...'] },
            },
            {
              title: 'Orbit Model Lab',
              description: 'Use string and a ball to model centripetal force.',
              connection: 'Connects directly to Newton’s laws.',
            },
          ],
        },
        studentResponses: { 'bs-d1': {} },
        handleStudentInput: vi.fn(),
      })
    );
    expect(initialEl.querySelectorAll('[data-bionic-applied="true"]').length).toBeGreaterThanOrEqual(4);
    const textarea = initialEl.querySelector('textarea[data-activity-response]');
    expect(textarea).toBeTruthy();
    const key = textarea.getAttribute('data-activity-response');
    expect(initialEl.querySelector('[data-activity-save-note="ready"]')).toBeTruthy();

    // Re-render with a saved response value and confirm status upgrades to saved
    act(() => {
      root.render(
        React.createElement(BrainstormView, {
          t: (k) => k,
          isTeacherMode: false,
          generatedContent: {
            id: 'bs-d1',
            type: 'brainstorm',
            data: [
              {
                kind: 'discussion',
                title: 'Gravity Seminar',
                protocol: 'socratic-seminar',
                openingQuestion: openingQ,
                questionSets: [{ depth: 'literal', questions: ['What keeps planets in orbit?'] }],
              },
            ],
          },
          studentResponses: { 'bs-d1': { [key]: 'Gravity pulls planets inward.' } },
          handleStudentInput: vi.fn(),
        })
      );
    });
    const savedNote = initialEl.querySelector('[data-activity-save-note="saved"]');
    expect(savedNote).toBeTruthy();
  });

  it('Concept Sort preserves pure edit trigger textContent, adds desktop action labels, and shows reasoning saved badge', () => {
    const ConceptSortView = window.AlloModules.ConceptSortView;
    expect(typeof ConceptSortView).toBe('function');

    // Teacher review mode: check CSS ::after pencil cue + pure textContent + desktop labels
    const teacherEl = mount(
      React.createElement(ConceptSortView, {
        t: (k) => k,
        isTeacherMode: true,
        isIndependentMode: false,
        generatedContent: {
          id: 'cs-d1',
          type: 'concept-sort',
          data: {
            categories: [{ id: 'c1', label: 'Renewable', color: 'bg-emerald-500' }],
            items: [{ id: 'i1', content: 'Solar power', categoryId: 'c1', image: 'data:image/png;base64,iVBORw0KGgo=' }],
          },
        },
        conceptSortImageScale: 1,
        setConceptSortImageScale: vi.fn(),
        csMoveItem: vi.fn(),
        csRegenerateItem: vi.fn(),
        csRegenerateItemImage: vi.fn(),
        csUploadItemImage: vi.fn(),
        csClearItemImage: vi.fn(),
        csRefineItemImage: vi.fn(),
        csDeleteItem: vi.fn(),
        csEdit: null,
        setCsEdit: vi.fn(),
        csRefinementInputs: {},
        setCsRefinementInputs: vi.fn(),
      })
    );
    const catEditBtn = teacherEl.querySelector('[data-concept-sort-edit="category"]');
    const itemEditBtn = teacherEl.querySelector('[data-concept-sort-edit="item"]');
    expect(catEditBtn.textContent).toBe('Renewable');
    expect(itemEditBtn.textContent).toBe('Solar power');
    expect(teacherEl.querySelector('style').textContent).toContain('[data-concept-sort-edit]::after');
    const actionLabels = [...teacherEl.querySelectorAll('[data-concept-sort-action] span.xl\\:inline')].map((s) => s.textContent);
    expect(actionLabels).toEqual(expect.arrayContaining(['Regen', 'Image', 'Upload', 'Clear img', 'Edit img', 'Remove text', 'Delete']));

    // The host has confirmed this response was saved on the device.
    act(() => {
      root.render(
        React.createElement(ConceptSortView, {
          t: (k) => k,
          isTeacherMode: false,
          isIndependentMode: true,
          generatedContent: {
            id: 'cs-d1',
            type: 'concept-sort',
            data: {
              categories: [{ id: 'c1', label: 'Renewable' }],
              items: [{ id: 'i1', content: 'Solar power', categoryId: 'c1' }],
            },
          },
          studentResponses: { 'cs-d1': { reasoning: 'Sunlight replenishes naturally.' } },
          studentWorkStatus: 'saved',
          handleStudentInput: vi.fn(),
        })
      );
    });
    const toggleBtn = teacherEl.querySelector('[data-concept-sort-reasoning-toggle]');
    act(() => toggleBtn.click());
    expect(teacherEl.querySelector('[data-concept-sort-reasoning-saved="true"]')).toBeTruthy();
  });

  it('Source Analysis renders Help Mode keys, FK plain-language caption, and host vocabulary wiring in both host files', () => {
    const AnalysisView = window.AlloModules.AnalysisView;
    expect(typeof AnalysisView).toBe('function');
    const el = mount(
      React.createElement(AnalysisView, {
        t: (k) => k,
        isTeacherMode: true,
        isProcessing: false,
        isEditingAnalysis: false,
        sourceRefineInstruction: '',
        selectedDiscrepancies: new Set(),
        selectedGrammarErrors: new Set(),
        analysisEditorRef: { current: null },
        calculateReadability: () => ({ score: '7.4', words: 120, sentences: 8, syllables: 190 }),
        generatedContent: {
          id: 'an-d1',
          type: 'analysis',
          data: {
            originalText: 'Photosynthesis converts light energy into chemical energy.',
            localStats: { score: '7.4', words: 120, sentences: 8, syllables: 190 },
            readingLevel: { range: '7th Grade', explanation: 'Clear scientific terms.' },
            concepts: ['Photosynthesis'],
            vocabulary: ['chlorophyll', 'glucose'],
            accuracy: { rating: 'High', reason: 'Verified.', discrepancies: [], verifiedFacts: [] },
            grammar: [],
          },
        },
        formatInlineText: (s) => s,
        renderFormattedText: (s) => s,
        splitReferencesFromBody: (s) => ({ body: s, references: '' }),
        BilingualFieldRenderer: ({ text }) => React.createElement('span', null, text),
        SourceReferencesPanel: () => null,
        onSendVocabToFocus: vi.fn(() => 2),
        onGenerateGlossaryFromVocab: vi.fn(),
      })
    );
    expect(el.querySelector('[data-help-key="analysis_panel"]')).toBeTruthy();
    expect(el.querySelector('[data-help-key="analysis_complexity"]')).toBeTruthy();
    expect(el.querySelector('[data-help-key="analysis_verification"]')).toBeTruthy();
    expect(el.querySelector('[data-analysis-fk-caption="true"]')).toBeTruthy();
    expect(el.querySelector('[data-analysis-send-vocab]')).toBeTruthy();
    expect(el.querySelector('[data-analysis-build-glossary]')).toBeTruthy();

    // Verify both AlloFlowANTI.txt and desktop/web-app/src/App.jsx carry the host wiring & BilingualFieldRenderer hook
    for (const hostPath of ['AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const code = readFileSync(resolve(process.cwd(), hostPath), 'utf8');
      expect(code, hostPath).toContain('onSendVocabToFocus: isTeacherMode ?');
      expect(code, hostPath).toContain('onGenerateGlossaryFromVocab: isTeacherMode ?');
      expect(code, hostPath).toContain('exactVocabularyList: clean');
      const bfrIdx = code.indexOf('const BilingualFieldRenderer = React.memo(');
      expect(bfrIdx, hostPath).toBeGreaterThan(-1);
      const bfrBlock = code.slice(bfrIdx, bfrIdx + 2200);
      expect(bfrBlock, hostPath).toContain('window.__alloUseBionic');
      expect(bfrBlock, hostPath).not.toContain('text-[11px]');
    }
  });
});

describe('Wave D: Fullscreen Reading Settings (Games & 3D Concept Map) and 100% Help Mode coverage', () => {
  it('TimelineGame header exposes Aa Reading settings button via GameThemeToggle', () => {
    const openReading = vi.fn();
    window.__alloOpenReadingSettings = openReading;
    window.__alloT = (k) => k;
    const { TimelineGame } = window.AlloModules;
    const el = mount(
      React.createElement(TimelineGame, {
        events: [
          { id: 'e1', date: '1776', event: 'Declaration signed', details: 'First milestone' },
          { id: 'e2', date: '1787', event: 'Constitution drafted', details: 'Second milestone' },
        ],
        onClose: vi.fn(),
        playSound: vi.fn(),
        onScoreUpdate: vi.fn(),
        onGameComplete: vi.fn(),
      })
    );
    const aaBtn = el.querySelector('[data-game-reading-settings="true"]');
    expect(aaBtn).toBeTruthy();
    expect(aaBtn.getAttribute('type')).toBe('button');
    act(() => aaBtn.click());
    expect(openReading).toHaveBeenCalledTimes(1);
    expect(openReading).toHaveBeenCalledWith(aaBtn);
  });

  it('3D Concept Map overlay exposes Aa Reading settings button and 12px hint text', () => {
    const openReading = vi.fn();
    window.__alloOpenReadingSettings = openReading;
    const { openConceptMap3D } = window.AlloModules.ViewRenderers;
    expect(typeof openConceptMap3D).toBe('function');
    const destroy = openConceptMap3D({
      t: (k) => k,
      nodes: [{ id: 'n1', label: 'Water Cycle' }],
      generated: { main: 'Water Cycle', branches: [{ title: 'Evaporation', items: ['Sun heats water'] }] },
    });
    const overlay = document.getElementById('vo-cg3d-overlay');
    expect(overlay).toBeTruthy();
    const rsBtn = overlay.querySelector('[data-cg3d-reading-settings="true"]');
    expect(rsBtn).toBeTruthy();
    expect(rsBtn.getAttribute('type')).toBe('button');
    rsBtn.click();
    expect(openReading).toHaveBeenCalledWith(rsBtn);
    const hint = overlay.querySelector('#vo-cg3d-hint');
    expect(hint.style.fontSize).toBe('12px');
    if (typeof destroy === 'function') destroy();
  });

  it('help_strings.js fixes inaccurate keys, covers all newly wired views, and has 4-way mirror parity', () => {
    const raw = readFileSync(resolve(process.cwd(), 'help_strings.js'), 'utf8');
    const help = vm.runInNewContext('(' + raw + ')');

    // Accuracy fixes
    expect(help.faq_item).toMatch(/Show answer/i);
    expect(help.math_panel).toMatch(/Math Practice workspace/i);
    expect(help.math_graph).toMatch(/Visual support/i);

    // Every newly wired view key exists in help_strings.js AND in its built module
    const moduleKeyPairs = [
      ['view_persona_workspace_module.js', 'persona_mode_toggle'],
      ['view_directions_result_module.js', 'directions_result_panel'],
      ['view_directions_result_module.js', 'directions_quest_map'],
      ['view_directions_result_module.js', 'directions_goals'],
      ['view_analysis_module.js', 'analysis_panel'],
      ['view_analysis_module.js', 'analysis_complexity'],
      ['view_analysis_module.js', 'analysis_verification'],
      ['view_dbq_module.js', 'dbq_workspace'],
      ['view_lesson_teaching_script_module.js', 'teaching_script_panel'],
      ['view_outline_module.js', 'outline_workspace'],
      ['view_alignment_report_module.js', 'alignment_report_panel'],
      ['view_word_sounds_preview_module.js', 'word_sounds_preview_panel'],
      ['view_timeline_module.js', 'timeline_workspace'],
    ];
    for (const [modFile, key] of moduleKeyPairs) {
      expect(typeof help[key] === 'string' && help[key].trim().length > 20, key).toBe(true);
      const built = readFileSync(resolve(process.cwd(), modFile), 'utf8');
      expect(built, `${modFile} -> ${key}`).toContain(key);
    }

    // 4-way mirror parity for help_strings.js
    const sha = (p) => crypto.createHash('sha256').update(readFileSync(resolve(process.cwd(), p))).digest('hex');
    const rootHash = sha('help_strings.js');
    for (const mirror of presentCopies([
      'desktop/web-app/public/help_strings.js',
      'desktop/web-app/build/help_strings.js',
      'desktop/app-build/help_strings.js',
    ])) {
      expect(sha(mirror), mirror).toBe(rootHash);
    }
  });
});
