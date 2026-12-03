import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require2(resolve(MODULES_DIR, 'react-dom/client'));
const act = React.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let DbqView;
let BrainstormView;
let ConnectedEscapeRoomQuality;
let NoteTakingHelpers;
let NotebookOverlay;
let TeacherDashboard;
let ActivityReviewCard;

const mountedRoots = [];

function mountEl(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = ReactDOMClient.createRoot(container);
  mountedRoots.push({ root, container });
  act(() => root.render(element));
  return container;
}

beforeAll(() => {
  window.React = React;
  globalThis.React = React;
  window.AlloModules = window.AlloModules || {};
  window.AlloLanguageContext = React.createContext({ t: (k) => k });
  window.__alloT = (k) => k;
  window.AlloIcons = window.AlloIcons || {};
  if (!window.URL.createObjectURL) window.URL.createObjectURL = () => 'blob:test-url';
  if (!window.URL.revokeObjectURL) window.URL.revokeObjectURL = () => {};

  new Function(readFileSync(resolve(process.cwd(), 'view_dbq_module.js'), 'utf8'))();
  DbqView = window.AlloModules.DbqView;

  new Function(readFileSync(resolve(process.cwd(), 'connected_escape_room_module.js'), 'utf8'))();
  ConnectedEscapeRoomQuality = window.AlloModules.ConnectedEscapeRoomQuality;

  new Function(readFileSync(resolve(process.cwd(), 'view_brainstorm_module.js'), 'utf8'))();
  BrainstormView = window.AlloModules.BrainstormView;

  new Function(readFileSync(resolve(process.cwd(), 'note_taking_templates_module.js'), 'utf8'))();
  NoteTakingHelpers = window.AlloModules.NoteTakingHelpers;
  NotebookOverlay = window.AlloModules.NotebookOverlay;

  new Function(readFileSync(resolve(process.cwd(), 'teacher_module.js'), 'utf8'))();
  TeacherDashboard = window.AlloModules.TeacherDashboard;
  ActivityReviewCard = window.AlloModules.ActivityReviewCard;
});

afterEach(async () => {
  vi.restoreAllMocks();
  while (mountedRoots.length) {
    const { root, container } = mountedRoots.pop();
    await act(async () => root.unmount());
    container.remove();
  }
});

describe('Wave A: Bulk DBQ Classroom Portfolio Export, Roster DBQ Badge & DBQ Filter', () => {
  it('builds a CSP-hardened, XSS-escaped multi-student DBQ portfolio HTML packet', () => {
    const html = DbqView.helpers.dbqBuildClassroomPortfoliosHtml([
      {
        studentName: '<script>xss()</script>Maya',
        title: 'Industrial Reform DBQ',
        synthesisPrompt: 'Evaluate working conditions.',
        essayText: 'According to Document A, "We worked twelve hours each day" shows harsh labor.',
        docs: [{ id: 'A', title: 'Mill Letter', excerpt: 'We worked twelve hours each day beside the looms.' }],
        rubric: [{ criteria: 'Thesis', '1': '1', '2': '2', '3': '3', '4': '4' }],
        selfScores: { Thesis: '3' },
        aiFeedback: { overallScore: 4, revisionCount: 1, revisionDelta: 1, rubricScores: { Thesis: 4 }, nextSteps: 'Add counterargument.' },
        teacherOverride: { score: '4/4 Mastery', note: '<b>Excellent sourcing</b>' }
      },
      {
        studentName: 'Leo',
        title: 'Industrial Reform DBQ',
        essayText: 'Document A explains mill life.',
        docs: [{ id: 'A', title: 'Mill Letter', excerpt: 'We worked twelve hours each day beside the looms.' }]
      }
    ], { classLabel: 'Period 3 DBQ Pack' });

    expect(html).toContain('Content-Security-Policy');
    expect(html).toContain("default-src 'none'");
    expect(html).toContain('sheet-break');
    expect(html).not.toContain('<script>xss()');
    expect(html).not.toContain('<b>Excellent');
    expect(html).toContain('4/4 Mastery');
    expect(html).toContain('Verified Quotes: 1');
    expect(html).toContain('Revised &times;1 (+1 level)');
  });
});

describe('Wave B1: Connected Escape Room Reflection Evidence Audit & CSP Debrief Portfolio', () => {
  const ROOM = {
    title: 'Solar Lab Escape',
    mission: 'Restore clean power to the science station.',
    debrief: 'Solar panels convert sunlight directly into electrical energy.',
    nodes: [
      { id: 'n1', type: 'inspect', name: 'Panel Schematic', reward: { id: 'r1', name: 'Photovoltaic Diagram', text: 'Sunlight knocks electrons loose.' } },
      { id: 'n2', type: 'configure', name: 'Inverter Console', objective: 'Convert DC to AC', explanation: 'Inverters change direct current into alternating current for classroom outlets.', sourceQuote: 'Photovoltaic cells generate direct current that an inverter converts to alternating current.', reward: { id: 'r2', name: 'Grid Calibration Key', text: 'AC power stabilized.' } }
    ]
  };

  it('deterministically audits referenced discoveries and transfer reasoning without spelling penalties', () => {
    const strong = ConnectedEscapeRoomQuality.auditEscapeReflectionEvidence(
      'The Photovoltaic Diagram connected to the Grid Calibration Key because sunlight makes direct current and the inverter changes it. For example, rooftop solar panels on homes use an inverter too.',
      ROOM
    );
    expect(strong.matchedDiscoveries.length).toBe(2);
    expect(strong.meetsTwoDiscoveryGoal).toBe(true);
    expect(strong.hasTransferOrReasoning).toBe(true);

    const weak = ConnectedEscapeRoomQuality.auditEscapeReflectionEvidence('It was fun.', ROOM);
    expect(weak.matchedDiscoveries.length).toBe(0);
    expect(weak.meetsTwoDiscoveryGoal).toBe(false);
    expect(weak.hasTransferOrReasoning).toBe(false);
  });

  it('builds a CSP-hardened, XSS-escaped Escape Room Debrief Portfolio HTML', () => {
    const html = ConnectedEscapeRoomQuality.buildEscapeDebriefPortfolioHtml({
      studentName: '<img src=x onerror=alert(1)>Sam',
      room: ROOM,
      progress: { solved: { n1: true, n2: true }, hints: { n2: 1 }, attempts: { n2: 2 } },
      reflectionText: 'Photovoltaic Diagram and Grid Calibration Key worked together because direct current becomes AC power.',
      teacherOverride: { score: 'Proficient', note: 'Clear transfer example.' }
    });
    expect(html).toContain('Content-Security-Policy');
    expect(html).toContain("default-src 'none'");
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('Discoveries:</strong> 2/2');
    expect(html).toContain('Discoveries Referenced: 2/2');
    expect(html).toContain('UDL: 0% spelling/mechanics penalty');
    expect(html).toContain('Proficient');
  });
});

describe('Wave B2: Interactive Activities Evidence Audit, Offline CSP Portfolio & Teacher ActivityReviewCard', () => {
  const ACTIVITY_ITEMS = [
    {
      kind: 'discussion',
      title: 'Watershed Debate',
      protocol: 'think-pair-share',
      openingQuestion: 'Why do wetlands reduce downstream flooding?',
      questionSets: [{ depth: 'evaluative', questions: ['Should towns restore drained marshes?'] }],
      talkStems: { agree: ['I agree because...'] }
    },
    {
      kind: 'jigsaw',
      title: 'Water Cycle Experts',
      groupSize: 3,
      chunks: [{ label: 'Evaporation', expertPacket: 'Solar energy heats surface water.', teachBack: { keyPoints: ['Heat'], checkQuestions: ['What drives evaporation?'] } }],
      accountabilityCheck: [{ q: 'Explain how condensation forms clouds.', answer: 'SECRET_TEACHER_KEY_COOLING_VAPOR' }]
    }
  ];

  it('audits learner responses and builds student CSP portfolio without leaking teacher answer keys', () => {
    const k1 = BrainstormView.activityResponseKey(ACTIVITY_ITEMS[0], 'opening', ACTIVITY_ITEMS[0].openingQuestion);
    const k2 = BrainstormView.activityResponseKey(ACTIVITY_ITEMS[1], 'check', ACTIVITY_ITEMS[1].accountabilityCheck[0].q);
    const answers = {
      [k1]: 'Wetlands act like sponges because roots and soil absorb storm runoff.',
      [k2]: 'Warm vapor rises and cools into tiny water droplets, for example forming cumulus clouds.'
    };
    const audit = BrainstormView.helpers.activityAuditResponses(ACTIVITY_ITEMS, answers, '');
    expect(audit.totalPrompts).toBe(3);
    expect(audit.answeredCount).toBe(2);
    expect(audit.reasoningCount).toBe(2);

    const studentHtml = BrainstormView.helpers.activityBuildPortfolioHtml({
      studentName: '<script>evil()</script>Zoe',
      title: 'Watershed Activities',
      items: ACTIVITY_ITEMS,
      answers,
      includeTeacherKey: false
    });
    expect(studentHtml).toContain("default-src 'none'");
    expect(studentHtml).not.toContain('<script>evil()');
    expect(studentHtml).not.toContain('SECRET_TEACHER_KEY_COOLING_VAPOR');
    expect(studentHtml).toContain('0% spelling/mechanics penalty');

    const teacherHtml = BrainstormView.helpers.activityBuildPortfolioHtml({
      studentName: 'Zoe',
      title: 'Watershed Activities',
      items: ACTIVITY_ITEMS,
      answers,
      includeTeacherKey: true
    });
    expect(teacherHtml).toContain('SECRET_TEACHER_KEY_COOLING_VAPOR');

    // Mount BrainstormView as student -> verifies live portfolio bar & download button
    const container = mountEl(React.createElement(BrainstormView, {
      t: () => '',
      generatedContent: { id: 'act-9', type: 'brainstorm', title: 'Watershed Activities', data: ACTIVITY_ITEMS },
      isTeacherMode: false,
      isEditingBrainstorm: false,
      isGeneratingGuide: {},
      isGeneratingWorksheet: {},
      isGeneratingWorksheetCover: {},
      handleBrainstormChange: () => {},
      renderFormattedText: v => v,
      getRows: () => 3,
      studentResponses: { 'act-9': answers },
      handleStudentInput: () => {}
    }));
    expect(container.querySelector('[data-activity-evidence-pill]')?.textContent).toContain('2/3');
    expect(container.querySelector('[data-activity-download-portfolio]')?.disabled).toBe(false);
  });

  it('renders ActivityReviewCard in Teacher Dashboard with reasoning badge, teacher key, override, and export', () => {
    const k1 = BrainstormView.activityResponseKey(ACTIVITY_ITEMS[0], 'opening', ACTIVITY_ITEMS[0].openingQuestion);
    const k2 = BrainstormView.activityResponseKey(ACTIVITY_ITEMS[1], 'check', ACTIVITY_ITEMS[1].accountabilityCheck[0].q);
    const onSaveOverride = vi.fn();
    const container = mountEl(React.createElement(ActivityReviewCard, {
      item: { id: 'act-9', type: 'brainstorm', title: 'Watershed Activities', data: ACTIVITY_ITEMS },
      studentName: 'Zoe',
      studentId: 'stu-zoe',
      studentResponses: { 'act-9': { [k1]: 'Wetlands absorb storm water because plants slow runoff.', [k2]: 'Cooling vapor condenses into droplets.' } },
      teacherOverride: null,
      onSaveOverride,
      addToast: () => {}
    }));
    const card = container.querySelector('[data-testid="teacher-activity-review"]');
    expect(card).not.toBeNull();
    expect(card.textContent).toContain('Answered: 2/3');
    expect(card.textContent).toContain('Reasoning/evidence in 1');
    expect(card.textContent).toContain('SECRET_TEACHER_KEY_COOLING_VAPOR');

    act(() => { container.querySelector('[data-testid="teacher-activity-override-toggle"]').click(); });
    const scoreInput = container.querySelector('input[aria-label="Teacher activity grade override"]');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(scoreInput, 'Proficient');
      scoreInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => { container.querySelector('[data-testid="teacher-activity-override-form"]').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
    expect(onSaveOverride).toHaveBeenCalledWith('stu-zoe', 'act-9', { score: 'Proficient', note: '' });
  });
});

describe('Wave C: Note-Taking UDL 0% Conventions, Source Grounding & CSP Bulk HTML Study Packs', () => {
  const SOURCE_TEXT = 'Chloroplasts inside plant leaves capture sunlight energy to convert carbon dioxide and water into glucose molecules during photosynthesis.';
  const NOTE_ENTRY = {
    id: 'nt-1',
    type: 'note-taking',
    title: 'Photosynthesis Cornell Notes',
    timestamp: Date.now(),
    data: {
      templateType: 'cornell-notes',
      title: 'Photosynthesis Cornell Notes',
      cues: [{ text: 'Where does photosynthesis happen?' }],
      notes: [{ text: 'In [¶1], "capture sunlight energy" occurs in chloroplasts using carbon dioxide.' }],
      summary: 'Chloroplasts turn sunlight into glucose molecules.',
      feedback: {
        strength: 'Great job quoting the mechanism directly.',
        growthNudge: 'Next time, connect glucose to cellular respiration.',
        grounding: { hasGroundedEvidence: true, citedParagraphs: [1] }
      }
    }
  };

  it('enforces UDL 0% conventions in prompt, deterministically grounds notes, and builds CSP zero-script study pack HTML', () => {
    const prompt = NoteTakingHelpers.buildNotesFeedbackPrompt('cornell-notes', NOTE_ENTRY.data, SOURCE_TEXT);
    expect(prompt).toContain('UDL CONVENTIONS POLICY');
    expect(prompt).toMatch(/0%\s+weight and 0%\s+penalty/i);

    const grounding = NoteTakingHelpers.analyzeSourceGrounding('cornell-notes', NOTE_ENTRY.data, SOURCE_TEXT);
    expect(grounding.citedParagraphs).toEqual([1]);
    expect(grounding.matchedQuotes).toContain('capture sunlight energy');
    expect(grounding.matchedLessonTerms).toContain('chloroplasts');
    expect(grounding.hasGroundedEvidence).toBe(true);

    const html = NoteTakingHelpers.buildStudyPacketHtml([NOTE_ENTRY], {
      title: 'Biology <script>bad()</script> Notebook',
      studentName: 'Ari',
      teacherCommentsById: { 'nt-1': [{ text: 'Nice summary! <img onerror=alert(1)>' }] }
    });
    expect(html).toContain('Content-Security-Policy');
    expect(html).toContain("default-src 'none'");
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img onerror');
    expect(html).toContain('Great job quoting the mechanism directly.');
    expect(html).toContain('Nice summary!');
  });

  it('renders NotebookOverlay Download HTML button and TeacherDashboard bulk DBQ + Notebook HTML + DBQ roster badge', () => {
    const blobs = [];
    const RealBlob = window.Blob;
    vi.spyOn(window, 'Blob').mockImplementation(function (parts, opts) {
      blobs.push(Array.isArray(parts) ? parts.join('') : String(parts));
      return new RealBlob(parts, opts);
    });

    // 1. NotebookOverlay student Download HTML button
    const overlayContainer = mountEl(React.createElement(NotebookOverlay, {
      isOpen: true,
      onClose: () => {},
      history: [NOTE_ENTRY],
      onSelectEntry: () => {},
      addToast: () => {},
      t: () => ''
    }));
    const dlHtmlBtn = overlayContainer.querySelector('[data-notebook-download-html="true"]');
    expect(dlHtmlBtn).not.toBeNull();
    expect(dlHtmlBtn.disabled).toBe(false);
    act(() => { dlHtmlBtn.click(); });
    expect(blobs.some(b => b.includes("default-src 'none'") && b.includes('Photosynthesis Cornell Notes') && !b.includes('<script>'))).toBe(true);

    // 2. TeacherDashboard: Bulk DBQ Portfolios + Bulk Notebook HTML + DBQ Roster Badge + DBQ Filter Chip
    const STUDENT_A = {
      id: 'stu-a',
      studentNickname: 'Swift Falcon',
      timestamp: '2026-12-02T12:00:00.000Z',
      history: [
        NOTE_ENTRY,
        {
          id: 'dbq-a',
          type: 'dbq',
          title: 'Factory DBQ',
          timestamp: Date.now(),
          data: {
            title: 'Factory DBQ',
            synthesisPrompt: 'Evaluate factory life.',
            documents: [{ id: 'A', title: 'Letter', excerpt: 'We worked twelve hours each day beside the looms.' }],
            rubric: []
          }
        }
      ],
      responses: {
        'dbq-a': {
          _essayText: 'According to Document A, "We worked twelve hours each day" proves long hours.',
          _aiFeedback: { overallScore: 4 }
        }
      }
    };
    const STUDENT_B = {
      id: 'stu-b',
      studentNickname: 'Calm Badger',
      timestamp: '2026-12-02T12:00:00.000Z',
      history: []
    };

    const dashContainer = mountEl(React.createElement(TeacherDashboard, {
      onClose: () => {},
      dashboardData: [STUDENT_A, STUDENT_B],
      setDashboardData: () => {},
      addToast: () => {},
      setSelectedStudentId: () => {},
      selectedStudentId: null,
      setDashboardView: () => {},
      dashboardView: 'list',
      generateResourceHTML: () => '',
      onOpenBehaviorLens: () => {},
      callGemini: async () => ''
    }));

    // DBQ roster badge
    const dbqBadge = dashContainer.querySelector('[data-testid="teacher-roster-dbq-badge"]');
    expect(dbqBadge).not.toBeNull();
    expect(dbqBadge.textContent).toContain('4.0/4');
    expect(dbqBadge.textContent).toContain('1/1 docs');

    // Filter chip "Has DBQ (1)" narrows table from 2 rows to 1 row
    const dbqFilterBtn = Array.from(dashContainer.querySelectorAll('button')).find(b => b.textContent.includes('Has DBQ (1)'));
    expect(dbqFilterBtn).toBeTruthy();
    act(() => { dbqFilterBtn.click(); });
    expect(dashContainer.querySelectorAll('tbody tr')).toHaveLength(1);

    // Bulk export DBQ portfolios button
    const bulkDbqBtn = dashContainer.querySelector('[data-testid="teacher-bulk-export-dbq-portfolios"]');
    expect(bulkDbqBtn).not.toBeNull();
    expect(bulkDbqBtn.disabled).toBe(false);
    act(() => { bulkDbqBtn.click(); });
    expect(blobs.some(b => b.includes('Class DBQ Synthesis Portfolios') && b.includes('Swift Falcon') && b.includes("default-src 'none'"))).toBe(true);

    // Bulk export Notebook HTML packs button
    const bulkNotesHtmlBtn = dashContainer.querySelector('[data-testid="teacher-bulk-export-notebooks-html"]');
    expect(bulkNotesHtmlBtn).not.toBeNull();
    expect(bulkNotesHtmlBtn.disabled).toBe(false);
    act(() => { bulkNotesHtmlBtn.click(); });
    expect(blobs.some(b => b.includes('Class Study Notebooks') && b.includes('Photosynthesis Cornell Notes') && !b.includes('<script>'))).toBe(true);
  });
});
