// Wave C resource clarity regressions across Persona Chat & Workspace,
// Lesson Plan & Teaching Script, DBQ, Curriculum Audit, Math, Visuals,
// Timeline, and Graphic Organizer (Outline).
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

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
  [
    'alt_text_module.js',
    'lesson_teaching_script_module.js',
    'lesson_teaching_script_host_module.js',
    'view_persona_chat_module.js',
    'view_persona_workspace_module.js',
    'view_lesson_plan_module.js',
    'view_lesson_teaching_script_module.js',
    'view_dbq_module.js',
    'view_alignment_report_module.js',
    'view_math_module.js',
    'view_image_module.js',
    'view_timeline_module.js',
    'view_outline_module.js',
  ].forEach(loadAlloModule);
});

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  root = null;
  if (host) host.remove();
  host = null;
  delete window.__alloOpenReadingSettings;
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

describe('Wave C: Persona Chat & Workspace clarity', () => {
  it('exposes Reading settings, non-inverted active toggles, and visible desktop labels in Persona Chat', () => {
    const src = readFileSync(resolve(process.cwd(), 'view_persona_chat_source.jsx'), 'utf8');
    const mod = readFileSync(resolve(process.cwd(), 'view_persona_chat_module.js'), 'utf8');
    expect(src).toContain('data-persona-reading-settings="true"');
    expect(mod).toContain('data-persona-reading-settings');
    // Inverted !showPersonaHints / !isPersonaFreeResponse active fills are gone.
    expect(src).not.toContain("!showPersonaHints ? 'bg-red-50");
    expect(src).not.toContain("!isPersonaFreeResponse ? 'bg-purple-100");
    // Desktop visible labels on icon actions.
    expect(src).toContain('Spark');
    expect(src).toContain('Archive');
    expect(src).toContain('Summary');
  });

  it('adds Prev/Next carousel buttons, Off warning tooltip, and editor Reading settings in Persona Workspace', () => {
    const openReading = vi.fn();
    window.__alloOpenReadingSettings = openReading;
    const Icon = () => React.createElement('span', { 'aria-hidden': true });
    const PersonaWorkspace = window.AlloModules.PersonaWorkspace.PersonaWorkspaceView;
    const ada = { name: 'Marie Curie', year: '1903', role: 'Physicist', context: 'Radioactivity research.' };
    const galileo = { name: 'Galileo Galilei', year: '1610', role: 'Astronomer', context: 'Telescopic observations.' };
    const el = mount(React.createElement(PersonaWorkspace, {
      ErrorBoundary: ({ children }) => children,
      t: () => '',
      isProcessing: false,
      isGeneratingPersona: false,
      History: Icon, Sparkles: Icon, MessageCircleQuestion: Icon, CheckCircle2: Icon, Plus: Icon, RefreshCw: Icon, Users: Icon,
      personaState: { mode: 'single', selectedCharacters: [] },
      setPersonaState: vi.fn(),
      isTeacherMode: true,
      normalizePersonaResumeDays: v => [0, 7, 14, 30].includes(Number(v)) && v !== null ? Number(v) : 14,
      clearPersonaResumeSnapshots: vi.fn(async () => true),
      addToast: vi.fn(),
      generatedContent: { id: 'p-wc', type: 'persona', data: [ada, galileo] },
      extractPersonaGroundingDisclosure: () => ({ links: [], queries: [] }),
      handleTogglePanelSelection: vi.fn(),
      openPersonaTeacherEditor: vi.fn(),
      handleSelectPersona: vi.fn(),
      handleStartPanelChat: vi.fn(),
      personaTeacherEditor: { index: 0, name: 'Marie Curie', role: 'Physicist', year: '1903', context: 'Radioactivity.' },
      setPersonaTeacherEditor: vi.fn(),
      personaTeacherEditorRef: React.createRef(),
      updatePersonaTeacherEditor: vi.fn(),
      getPersonaVoiceOptions: () => [],
      savePersonaTeacherEditor: vi.fn(),
      onBack: vi.fn(),
    }));
    expect(el.querySelector('[data-persona-carousel-prev="true"]')).toBeTruthy();
    expect(el.querySelector('[data-persona-carousel-next="true"]')).toBeTruthy();
    const retentionSelect = el.querySelector('select[title*="immediately clears"]');
    expect(retentionSelect).toBeTruthy();
    const rsBtn = el.querySelector('[data-persona-editor-reading-settings="true"]');
    expect(rsBtn).toBeTruthy();
    act(() => rsBtn.click());
    expect(openReading).toHaveBeenCalledOnce();
  });
});

describe('Wave C: Lesson Plan & Teaching Script navigation', () => {
  it('links woven script bar and jump nav directly to #lp-section-script and provides Go to Edit ↑ in script panel', () => {
    const openReading = vi.fn();
    window.__alloOpenReadingSettings = openReading;
    const script = {
      id: 's1', title: 'Fractions Script', scope: 'segment', durationMinutes: 15, createdAt: '2026-11-01T00:00:00Z',
      steps: [{ id: 'st1', phase: 'hook', title: 'Launch', minutes: 15, teacherSays: 'Look at this number line.', studentDoes: 'Points to half.', possibleResponse: 'In the middle.', ifStruggling: 'Fold a strip.' }],
    };
    const el = mount(React.createElement(window.AlloModules.LessonPlanView, {
      t: () => '',
      isTeacherMode: true,
      isParentMode: false,
      isIndependentMode: false,
      history: [],
      sourceTopic: 'Fractions',
      gradeLevel: '4th Grade',
      getRows: () => 2,
      normalizeMaterialItem: v => v,
      BilingualFieldRenderer: ({ text }) => React.createElement('span', null, text),
      onGenerateTeachingScript: vi.fn(),
      onUpdateTeachingScript: vi.fn(),
      generatedContent: {
        id: 'lp-wc-1',
        type: 'lesson-plan',
        data: {
          materialsNeeded: ['Strips'],
          essentialQuestion: 'How do halves compare?',
          objectives: ['Compare fractions'],
          directInstruction: 'Model halves.',
          closure: 'Exit ticket.',
          teachingScripts: [script],
        },
      },
    }));
    expect(el.querySelector('#lp-edit-plan-btn')).toBeTruthy();
    expect(el.querySelector('#lp-section-script')).toBeTruthy();
    expect(el.querySelector('[data-lp-jump="lp-section-script"]')).toBeTruthy();
    expect(el.querySelector('[data-plan-jump-script="true"]')).toBeTruthy();

    // Expand Teaching script panel
    const scriptToggle = [...el.querySelectorAll('button')].find(b => b.textContent.includes('Teaching script') && b.getAttribute('aria-expanded') !== null);
    act(() => scriptToggle.click());

    // Retention sentence appears once, not duplicated.
    const retentionMatches = (el.textContent.match(/Script versions are kept until you delete them/g) || []).length;
    expect(retentionMatches).toBe(1);

    // Go to Edit ↑ button sits next to the edit_with_plan notice
    const jumpEditBtn = el.querySelector('[data-script-jump-plan-edit="true"]');
    expect(jumpEditBtn).toBeTruthy();

    // Open Spoken directions teleprompter and verify Reading settings button
    const spokenBtn = [...el.querySelectorAll('button')].find(b => b.textContent.trim() === 'Spoken directions');
    act(() => spokenBtn.click());
    const spokenRs = el.querySelector('[data-spoken-reading-settings="true"]');
    expect(spokenRs).toBeTruthy();
    act(() => spokenRs.click());
    expect(openReading).toHaveBeenCalledOnce();
  });
});

describe('Wave C: DBQ progress clarity & dictation parity', () => {
  it('reconciles Prompts completed vs milestones and offers dictation on HAPP, Sourcing, Analysis, Reliability, and Corroboration', () => {
    window.AlloDictationButton = ({ label, onTranscript }) =>
      React.createElement('button', { type: 'button', 'data-test-dictate': label, onClick: () => onTranscript('Spoken note') }, label);
    const writes = [];
    const el = mount(React.createElement(window.AlloModules.DbqView, {
      generatedContent: {
        id: 'dbq-wc',
        data: {
          title: 'Canal Trade',
          historicalContext: 'Canals reshaped trade.',
          synthesisPrompt: 'How did canals change trade?',
          documents: [{
            id: 'A',
            title: 'Merchant Diary',
            excerpt: 'Freight costs fell.',
            sourcingQuestions: ['Who wrote this?'],
            analysisQuestions: ['Why did prices fall?'],
          }],
          corroborationClaims: [{ claim: 'Trade grew.', supportingDocs: ['A'], challengingDocs: [] }],
          rubric: [{ criteria: 'Thesis', 1: 'Low', 2: 'Mid', 3: 'Good', 4: 'Great' }],
        },
      },
      studentResponses: {
        'dbq-wc': {
          _happNotes: { A: { historical: '1826 canal opening' } }, // 1 of 4 HAPP fields: started, not completed
        },
      },
      handleStudentInput: (resId, key, val) => writes.push([key, val]),
      callGemini: null,
      cleanJson: s => s,
      addToast: () => {},
      handleScoreUpdate: () => {},
      gradeLevel: '8',
      t: () => '',
      isTeacherMode: false,
    }));

    expect(el.textContent).toContain('Prompts completed');
    expect(el.querySelector('[data-dbq-steps-summary="true"]').textContent).toContain('0/5 milestones');
    // Partial HAPP doc shows 0/1 docs (1 started) instead of falsely claiming 1/1 done
    expect(el.textContent).toContain('0/1 docs (1 started)');

    // Dictation buttons appear on HAPP, Sourcing, Analysis, and Reliability
    const dictBtns = [...el.querySelectorAll('[data-test-dictate]')].map(b => b.getAttribute('data-test-dictate'));
    expect(dictBtns.some(l => l.includes('Historical Context'))).toBe(true);
    expect(dictBtns.some(l => l.includes('sourcing answer 1'))).toBe(true);
    expect(dictBtns.some(l => l.includes('analysis answer 1'))).toBe(true);
    expect(dictBtns.some(l => l.includes('reliability reasoning'))).toBe(true);

    // Click one dictation button and confirm it appends via handleStudentInput
    const sourcingDict = el.querySelector('[data-test-dictate*="sourcing answer 1"]');
    act(() => sourcingDict.click());
    expect(writes.some(([k, v]) => k === 'doc-A-sourcing-0' && v === 'Spoken note')).toBe(true);
  });
});

describe('Wave C: Curriculum Audit clarity', () => {
  it('replaces colliding Representation chip with Cultural fit and deduplicates jump chips when All is active', () => {
    const comp = {
      overall: {
        score: 82,
        dimensionsEvaluated: 9,
        dimensionsApplicable: 9,
        totalDimensions: 9,
        dimensionScores: {
          standards: { status: 'Aligned' },
          vocabulary: { status: 'Partially Aligned' },
          engagement: { status: 'Aligned' },
          accessibility: { status: 'Aligned' },
          udl: { status: 'Aligned' },
          accuracy: { status: 'Aligned' },
          differentiation: { status: 'Aligned' },
          cognitiveLoad: { status: 'Aligned' },
          culturalResponsiveness: { status: 'Partially Aligned' },
        },
        perDimensionPercent: { standards: 100, vocabulary: 70, culturalResponsiveness: 60 },
      },
      standards: { status: 'Aligned', perStandard: [] },
      vocabulary: { status: 'Partially Aligned', recommendations: ['Add Tier 2 glosses'] },
      engagement: { status: 'Aligned' },
      accessibility: { status: 'Aligned' },
      udl: { status: 'Aligned' },
      accuracy: { status: 'Aligned' },
      differentiation: { status: 'Aligned' },
      cognitiveLoad: { status: 'Aligned' },
      culturalResponsiveness: { status: 'Partially Aligned', additions: ['Include global examples'] },
    };
    const el = mount(React.createElement(window.AlloModules.AlignmentReportView, {
      t: () => '',
      history: [],
      isProcessing: false,
      generatedContent: { id: 'audit-wc', type: 'alignment-report', data: { reports: [], comprehensive: comp } },
    }));

    const readinessNav = el.querySelector('nav[aria-label="Audit dimension results"]');
    expect(readinessNav.textContent).toContain('Cultural fit');
    expect(readinessNav.textContent).not.toContain('Representation');

    // When filter is All and ReadinessScoreCard is present, no duplicate 9-chip jump strip in data-audit-dimension-nav
    expect(el.querySelectorAll('[data-audit-dim-jump]').length).toBe(0);

    // Switching to Needs attention shows only matching jump chips and clicking an Aligned chip in ReadinessDimensionNav restores All
    act(() => el.querySelector('[data-audit-dim-filter="attention"]').click());
    expect(el.querySelectorAll('[data-audit-dim-jump]').length).toBe(2);
    expect(el.querySelector('#audit-standards')).toBeNull();

    const standardsLink = readinessNav.querySelector('a[href="#audit-standards"]');
    act(() => standardsLink.click());
    expect(el.querySelector('#audit-standards')).toBeTruthy();
  });
});

describe('Wave C: Math friendly tool names, Self-Grade explainer, and single crisis banner', () => {
  it('shows human-readable tool names, explains Self-Grade mode, and renders crisis alert once outside per-problem loop', () => {
    const MathView = window.AlloModules.MathView;
    const el = mount(React.createElement(MathView, {
      t: () => '',
      isTeacherMode: false,
      isIndependentMode: true,
      mathSelfGradeMode: true,
      handleToggleMathSelfGrade: vi.fn(),
      mathStudentAnswers: {},
      setMathStudentAnswers: vi.fn(),
      studentResponses: {},
      handleStudentInput: vi.fn(),
      generatedContent: {
        id: 'math-wc',
        type: 'math',
        data: {
          title: 'Graphing Practice',
          problems: [
            { id: 'p1', question: 'Graph y = x + 1', answer: 'y = x + 1', steps: [], manipulativeSupport: { tool: 'funcGrapher', state: {} } },
            { id: 'p2', question: 'Balance H2 + O2', answer: '2H2 + O2 -> 2H2O', steps: [] },
          ],
        },
      },
    }));
    expect(el.querySelector('[data-math-self-grade-note="true"]')).toBeTruthy();
    expect(el.textContent).toContain('Self-Grade hides Hints, Manipulatives, and Check My Work');

    // Re-render in guided practice mode to verify friendly tool name (Function Grapher, not raw funcGrapher)
    act(() => root.render(React.createElement(MathView, {
      t: () => '',
      isTeacherMode: false,
      isIndependentMode: true,
      mathSelfGradeMode: false,
      handleToggleMathSelfGrade: vi.fn(),
      studentResponses: {},
      handleStudentInput: vi.fn(),
      setStemLabTool: vi.fn(),
      setShowStemLab: vi.fn(),
      setStemLabTab: vi.fn(),
      generatedContent: {
        id: 'math-wc',
        type: 'math',
        data: {
          title: 'Graphing Practice',
          problems: [
            { id: 'p1', question: 'Graph y = x + 1', answer: 'y = x + 1', steps: [], manipulativeSupport: { tool: 'funcGrapher', state: {} } },
          ],
        },
      },
    })));
    expect(el.textContent).toContain('Open Visual Support (Function Grapher)');
    expect(el.textContent).not.toContain('funcGrapher');

    // Crisis alert JSX is lifted out of mathProblems.map
    const src = readFileSync(resolve(process.cwd(), 'view_math_source.jsx'), 'utf8');
    expect((src.match(/mathCrisisAlert && \(/g) || []).length).toBe(1);
    expect(src.indexOf('data-math-crisis-alert="true"')).toBeLessThan(src.indexOf('mathProblems.map((problem, pIdx)'));
  });
});

describe('Wave C: Visuals, Timeline, and Outline clarity', () => {
  it('removes banana codename, adds visible Regenerate label, and makes AI visual warning a compact disclosure', () => {
    const el = mount(React.createElement(window.AlloModules.ImageView, {
      t: (k) => (k === 'visuals.warning.title' ? 'AI Visual Notice' : k === 'visuals.refiner_title' ? 'Image Editor' : ''),
      generatedContent: { id: 'img-wc', type: 'image', data: { imageUrl: 'data:image/png;base64,AA==', altText: 'Water cycle' } },
      isTeacherMode: true,
      leveledTextLanguage: 'English',
      singleImageFileRef: React.createRef(),
      imageRefinementInput: '',
      addToast: vi.fn(),
      handleRestoreImage: vi.fn(),
      handleDownloadImage: vi.fn(),
      VisualPanelGrid: () => null,
    }));
    expect(el.textContent).not.toContain('🍌');
    const warning = el.querySelector('details[data-visuals-warning-disclosure="true"]');
    expect(warning).toBeTruthy();
    expect(warning.open).toBe(false);
    expect(warning.textContent).toContain('AI Visual Notice');
    const regen = el.querySelector('[data-help-key="visuals_regenerate"]');
    expect(regen.textContent).toContain('Regenerate');
  });

  it('prevents Timeline Listen from spoiling masked labels/events, replaces text-[12px], and puts START/Order by in flex header', () => {
    const spoken = [];
    window.AlloSpeechPlayer = {
      speak: (text) => { spoken.push(text); return Promise.resolve({ id: 1 }); },
      stop: vi.fn(),
    };
    const el = mount(React.createElement(window.AlloModules.TimelineView, {
      t: (k) => (k === 'timeline.start_marker' ? 'START' : k === 'timeline.order_by' ? 'Order by:' : ''),
      isTeacherMode: false,
      isIndependentMode: true,
      isEditingTimeline: false,
      generatedContent: {
        id: 'tl-wc',
        type: 'timeline',
        data: {
          progressionLabel: 'Chronological',
          items: [
            { date: '1776', event: 'Declaration signed' },
            { date: '1787', event: 'Constitution drafted' },
          ],
        },
      },
    }));
    // Normal-flow header prevents START and Order by overlap
    const axisHeader = el.querySelector('[data-timeline-axis-header="true"]');
    expect(axisHeader).toBeTruthy();
    expect(axisHeader.textContent).toContain('START');
    expect(axisHeader.textContent).toContain('Chronological');

    // Switch to Hide labels self-test mode: Listen must NOT spoil "1776"
    act(() => el.querySelector('[data-timeline-mask-mode="labels"]').click());
    const cardListen = el.querySelector('[data-timeline-listen="0"]');
    expect(cardListen.getAttribute('aria-label')).not.toContain('1776');
    act(() => cardListen.click());
    expect(spoken[0]).toBe('Declaration signed');
    expect(spoken[0]).not.toContain('1776');

    // Switch to Hide events self-test mode: Listen must NOT spoil "Declaration signed"
    act(() => el.querySelector('[data-timeline-mask-mode="events"]').click());
    act(() => el.querySelector('[data-timeline-listen="0"]').click());
    expect(spoken[1]).toBe('1776');
    expect(spoken[1]).not.toContain('Declaration signed');

    // No fixed text-[12px] remains in timeline source
    const tlSrc = readFileSync(resolve(process.cwd(), 'view_timeline_source.jsx'), 'utf8');
    expect(tlSrc).not.toContain('text-[12px]');
  });

  it('shows a clear status banner when editing organizer wording in OutlineView', () => {
    const el = mount(React.createElement(window.AlloModules.OutlineView, {
      t: () => '',
      isTeacherMode: true,
      isEditingOutline: true,
      isInteractiveMap: false,
      isInteractiveVenn: false,
      isVennPlaying: false,
      generatedContent: { id: 'out-wc', type: 'outline', data: { structureType: 'Key Concept Map', main: 'Water', branches: [{ title: 'Evaporation', items: [] }] } },
      renderOutlineContent: () => React.createElement('div', null, 'Outline body'),
    }));
    const banner = el.querySelector('[data-outline-edit-banner="true"]');
    expect(banner).toBeTruthy();
    expect(banner.textContent).toContain('Editing organizer wording');
  });
});
