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

let AnalysisView;
let LessonPlanView;
let TeacherDashboard;
let NotebookReviewCard;
let GlossaryReviewCard;
let TeacherInternals;

const mountedRoots = [];

function mountEl(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = ReactDOMClient.createRoot(container);
  mountedRoots.push({ root, container });
  act(() => root.render(element));
  return container;
}

function captureDownloads() {
  const blobs = [];
  const downloads = [];
  const RealBlob = window.Blob;
  vi.spyOn(window, 'Blob').mockImplementation(function (parts, opts) {
    blobs.push({ content: Array.isArray(parts) ? parts.join('') : String(parts), type: opts?.type || '' });
    return new RealBlob(parts, opts);
  });
  const realCreate = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation((tag) => {
    const el = realCreate(tag);
    if (String(tag).toLowerCase() === 'a') {
      Object.defineProperty(el, 'click', {
        value: () => downloads.push({ download: el.getAttribute('download'), href: el.getAttribute('href') }),
        writable: true,
      });
    }
    return el;
  });
  if (!URL.createObjectURL) URL.createObjectURL = () => 'blob:mock';
  if (!URL.revokeObjectURL) URL.revokeObjectURL = () => {};
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:wave6-mock');
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  return { blobs, downloads };
}

beforeAll(() => {
  window.React = globalThis.React = React;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  const noopIcon = () => null;
  for (const icon of [
    'Users', 'Upload', 'Trash2', 'CheckCircle2', 'CheckSquare', 'ArrowDown',
    'MapIcon', 'FileDown', 'Sparkles', 'MessageSquare', 'Download', 'Printer',
    'Copy', 'Pencil', 'Search', 'AlertCircle', 'Wrench', 'RefreshCw', 'Wand2',
    'X', 'Send', 'Bold', 'Italic', 'Highlighter', 'List', 'ListOrdered', 'FileText',
    'ExternalLink', 'Backpack', 'Lightbulb', 'Flag', 'BookOpen', 'PenTool',
    'ListChecks', 'GitMerge', 'Award', 'BarChart2', 'ChevronDown', 'ChevronRight',
    'Filter', 'Eye', 'HelpCircle', 'Shield', 'Clock', 'Star', 'TrendingUp', 'FileSpreadsheet'
  ]) {
    if (!window[icon]) window[icon] = noopIcon;
    if (!globalThis[icon]) globalThis[icon] = noopIcon;
  }

  for (const mod of [
    'pure_helpers_module.js',
    'view_analysis_module.js',
    'view_lesson_plan_module.js',
    'teacher_module.js',
  ]) {
    const src = readFileSync(resolve(process.cwd(), mod), 'utf8');
    (0, eval)(src);
  }

  AnalysisView = window.AlloModules.AnalysisView;
  LessonPlanView = window.AlloModules.LessonPlanView;
  TeacherDashboard = window.AlloModules.TeacherDashboard;
  NotebookReviewCard = window.AlloModules.NotebookReviewCard;
  GlossaryReviewCard = window.AlloModules.GlossaryReviewCard;
  TeacherInternals = window.AlloModules.TeacherAdventureWritingInternals;
}, 30000);

afterEach(() => {
  while (mountedRoots.length) {
    const { root, container } = mountedRoots.pop();
    act(() => root.unmount());
    container.remove();
  }
  vi.restoreAllMocks();
});

describe('Wave 6: Text Analysis & Lesson Plan CSP HTML Exports', () => {
  it('builds CSP-hardened Text Analysis briefs for teachers and audience-safe reading copies for students', () => {
    expect(AnalysisView?.helpers).toBeTruthy();
    const data = {
      originalText: 'Water evaporates from oceans and condenses into clouds. <script>alert("xss")</script>',
      readingLevel: { range: '5th-6th Grade', explanation: 'Clear scientific prose.' },
      localStats: { score: '5.4', words: 12, sentences: 2, syllables: 21 },
      depthOfKnowledge: { level: 3, reason: 'Requires cause-and-effect synthesis.' },
      concepts: ['Evaporation', 'Condensation'],
      vocabulary: ['vapor', 'condense'],
      accuracy: { rating: 'High', reason: 'Verified against earth-science standards.' },
      grammar: ['✓ FIXED: Fixed typo', 'Open note: check comma splice in paragraph 2'],
    };

    const audit = AnalysisView.helpers.analysisAuditReport(data);
    expect(audit.conceptCount).toBe(2);
    expect(audit.vocabularyCount).toBe(2);
    expect(audit.openGrammarCount).toBe(1);
    expect(audit.dok.level).toBe(3);

    const teacherHtml = AnalysisView.helpers.analysisBuildBriefHtml({
      title: 'Water Cycle Analysis',
      data,
      includeTeacherNotes: true,
    });
    expect(teacherHtml).toContain("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';");
    expect(teacherHtml).toContain('Teacher Analysis Brief');
    expect(teacherHtml).toContain('DOK 3');
    expect(teacherHtml).toContain('Open note: check comma splice');
    expect(teacherHtml).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
    expect(teacherHtml).not.toContain('<script>alert');

    const studentHtml = AnalysisView.helpers.analysisBuildBriefHtml({
      title: 'Water Cycle Reading',
      data,
      includeTeacherNotes: false,
    });
    expect(studentHtml).toContain('Student Reading Copy');
    expect(studentHtml).toContain('Water evaporates from oceans');
    expect(studentHtml).not.toContain('Open note: check comma splice');
    expect(studentHtml).not.toContain('DOK 3');
    expect(studentHtml).not.toContain('Verification &amp; Grammar Review');
  });

  it('builds strengthened CSP Lesson Plan summary and audience-safe Study Guide HTML without leaking teacher notes', () => {
    expect(LessonPlanView?.helpers).toBeTruthy();
    const plan = {
      id: 'lp-1',
      type: 'lesson-plan',
      title: 'Photosynthesis Lab',
      data: {
        essentialQuestion: 'How do plants turn sunlight into stored chemical energy?',
        objectives: ['Model light-dependent reactions.', 'Explain <img src=x onerror=alert(1)> safely.'],
        successCriteria: ['I can trace carbon from CO2 to glucose.'],
        materialsNeeded: ['Leaf disks', 'Lamp'],
        activities: ['Measure floating leaf disks under bright light.'],
        assessmentIdeas: ['SECRET_TEACHER_RUBRIC: deduct points if ATP is omitted.'],
        teachingScripts: [{ id: 's1', steps: [{ title: 'TEACHER_PRIVATE_CUE', minutes: 10 }] }],
        timing: [{ label: 'Warm-up', minutes: 5 }, { label: 'Lab', minutes: 25 }],
      },
    };
    const t = () => '';

    const teacherSummary = LessonPlanView.helpers.buildSummaryHtml(plan, {
      t,
      title: 'Photosynthesis Lab',
      gradeLevel: '7th Grade',
    });
    expect(teacherSummary).toContain("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';");
    expect(teacherSummary).toContain('SECRET_TEACHER_RUBRIC');
    expect(teacherSummary).not.toContain('<img src=x');

    const studentStudy = LessonPlanView.helpers.buildStudyHtml(plan, {
      t,
      title: 'Photosynthesis Lab',
      gradeLevel: '7th Grade',
      audienceMode: 'student',
    });
    expect(studentStudy).toContain("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';");
    expect(studentStudy).toContain('Study Guide');
    expect(studentStudy).toContain('Model light-dependent reactions.');
    expect(studentStudy).toContain('Measure floating leaf disks');
    expect(studentStudy).not.toContain('SECRET_TEACHER_RUBRIC');
    expect(studentStudy).not.toContain('TEACHER_PRIVATE_CUE');
    expect(studentStudy).not.toContain('<img src=x');
  });
});

describe('Wave 6: Notebook & Glossary Review Cards + Full Portfolio & Triage Exports', () => {
  it('renders NotebookReviewCard with missing-CER warning, grade override persistence, and CSP HTML export', () => {
    const onSaveOverride = vi.fn();
    const addToast = vi.fn();
    const cap = captureDownloads();
    const item = {
      id: 'nb-lab-1',
      type: 'note-taking',
      title: 'Plant Light Lab',
      data: {
        templateType: 'lab-report',
        hypothesis: 'Brighter light speeds up oxygen bubbles.',
        analysis: '',
        conclusion: 'Plants produced more bubbles near the lamp.',
      },
    };

    const el = mountEl(React.createElement(NotebookReviewCard, {
      item,
      studentName: 'Jordan',
      studentId: 'stu-jordan',
      teacherOverride: null,
      onSaveOverride,
      addToast,
    }));

    expect(el.querySelector('[data-testid="teacher-notebook-review"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="teacher-notebook-support-badge"]')?.textContent).toContain('Lab missing CER');

    act(() => el.querySelector('[data-testid="teacher-notebook-override-toggle"]').click());
    const scoreInput = el.querySelector('[data-testid="teacher-notebook-override-score"]');
    const noteInput = el.querySelector('[data-testid="teacher-notebook-override-note"]');
    const setVal = (node, value) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(node, value);
      node.dispatchEvent(new Event('input', { bubbles: true }));
    };
    act(() => {
      setVal(scoreInput, '3/4');
      setVal(noteInput, 'Strong hypothesis; add CER evidence.');
    });
    act(() => el.querySelector('[data-testid="teacher-notebook-override-form"]').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(onSaveOverride).toHaveBeenCalledWith('stu-jordan', 'nb-lab-1', {
      score: '3/4',
      note: 'Strong hypothesis; add CER evidence.',
    });

    act(() => el.querySelector('[data-testid="teacher-notebook-export-html"]').click());
    expect(cap.downloads.length).toBe(1);
    expect(cap.blobs[0].content).toContain("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';");
    expect(cap.blobs[0].content).toContain('Plant Light Lab');
    expect(cap.blobs[0].content).toContain('0% spelling/mechanics penalty');
  });

  it('renders GlossaryReviewCard with mastery metrics, bilingual count, grade override, and CSP HTML export', () => {
    const onSaveOverride = vi.fn();
    const cap = captureDownloads();
    const item = {
      id: 'gl-1',
      type: 'glossary',
      title: 'Ecosystem Vocabulary',
      data: [
        { term: 'Photosynthesis', definition: 'Making food from light', example: 'Leaves perform photosynthesis.', mastered: true, translations: { Spanish: 'Fotosíntesis' } },
        { term: 'Chlorophyll', definition: 'Green pigment in leaves', mastered: false, translations: { Spanish: 'Clorofila' } },
      ],
    };

    const el = mountEl(React.createElement(GlossaryReviewCard, {
      item,
      studentName: 'Sam',
      studentId: 'stu-sam',
      teacherOverride: { score: 'Mastered', note: 'Great bilingual transfer.' },
      onSaveOverride,
      addToast: vi.fn(),
    }));

    expect(el.querySelector('[data-testid="teacher-glossary-review"]')?.textContent).toContain('Glossary (2 terms)');
    const progress = el.querySelector('[data-glossary-review-summary]').textContent;
    expect(progress).toContain('Older marks · 1 mastered (50%)');
    expect(progress).toContain('Terms checked 0/2');
    expect(progress).not.toContain('Correct on latest check');
    expect(el.querySelector('[data-testid="teacher-glossary-review"]')?.textContent).toContain('Bilingual: Spanish');
    expect(el.querySelector('[data-testid="teacher-glossary-override-banner"]')?.textContent).toContain('Great bilingual transfer.');

    act(() => el.querySelector('[data-testid="teacher-glossary-export-html"]').click());
    expect(cap.downloads.length).toBe(1);
    expect(cap.blobs[0].content).toContain("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';");
    expect(cap.blobs[0].content).toContain('Photosynthesis');
    expect(cap.blobs[0].content).toContain('Older marks · 1 mastered (50%)');
    expect(cap.blobs[0].content).toContain('No quiz check yet');
  });

  it('expands Cross-Tool Triage for incomplete Notebooks & Applied Challenges and builds Master Portfolio + Class Triage HTML', () => {
    const flaggedStudent = {
      id: 'stu-1',
      studentNickname: 'Alex <script>x</script>',
      timestamp: Date.now(),
      history: [
        { id: 'nb-1', type: 'note-taking', title: 'Cell Notes', data: { templateType: 'cornell', cues: [{ text: 'Nucleus' }], notes: [{ text: 'Stores DNA' }], summary: '' } },
        { id: 'ac-1', type: 'applied-challenge', title: 'Watershed Design', data: { family: 'design', workspace: { workingQuestion: 'How do we filter runoff?' } } },
        { id: 'gl-1', type: 'glossary', title: 'Cell Terms', data: [{ term: 'Nucleus', definition: 'Control center', mastered: true }] },
      ],
      responses: {},
    };
    const onTrackStudent = {
      id: 'stu-2',
      studentNickname: 'Maya',
      timestamp: Date.now(),
      history: [
        { id: 'nb-2', type: 'note-taking', title: 'Cell Notes', data: { templateType: 'cornell', cues: [{ text: 'Nucleus' }], notes: [{ text: 'Stores DNA' }], summary: 'Cells have specialized parts.' } },
      ],
      responses: {},
    };

    const triage = TeacherInternals.buildSupportTriage([flaggedStudent, onTrackStudent]);
    expect(triage.totalChecked).toBe(2);
    expect(triage.flagged.length).toBe(1);
    expect(triage.flagged[0].studentId).toBe('stu-1');
    expect(triage.flagged[0].reasons).toContain('Cornell missing summary');
    expect(triage.flagged[0].reasons).toContain('Applied Challenge incomplete');

    const masterHtml = TeacherInternals.buildStudentMasterPortfolioHtml(flaggedStudent, {
      getOverride: (rid) => (rid === 'nb-1' ? { score: '3/4', note: 'Add 2-sentence summary.' } : null),
      getCommentsFor: (rid) => (rid === 'ac-1' ? [{ text: 'Great start on framing the problem!' }] : []),
    });
    expect(masterHtml).toContain("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';");
    expect(masterHtml).toContain('Comprehensive Learning Portfolio');
    expect(masterHtml).toContain('Cornell missing summary');
    expect(masterHtml).toContain('Add 2-sentence summary.');
    expect(masterHtml).toContain('Great start on framing the problem!');
    expect(masterHtml).not.toContain('<script>x</script>');

    const classTriageHtml = TeacherInternals.buildClassTriageSummaryHtml([flaggedStudent, onTrackStudent], {
      filterLabel: 'all',
    });
    expect(classTriageHtml).toContain("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';");
    expect(classTriageHtml).toContain('Class Support Triage &amp; Small-Group Plan');
    expect(classTriageHtml).toContain('Cornell missing summary');
    expect(classTriageHtml).toContain('Maya');
    expect(classTriageHtml).not.toContain('<script>x</script>');
  });

  it('wires Needs Support filter chip, Bulk Triage HTML export, and Student Detail Full Portfolio + Notebook/Glossary cards in TeacherDashboard', () => {
    const cap = captureDownloads();
    const flaggedStudent = {
      id: 'stu-triage-1',
      studentNickname: 'Casey',
      timestamp: Date.now(),
      history: [
        { id: 'nb-c1', type: 'note-taking', title: 'Thermal Lab', data: { templateType: 'lab-report', hypothesis: 'Metal heats faster', analysis: '', conclusion: 'Metal got hotter' } },
        { id: 'gl-c1', type: 'glossary', title: 'Heat Words', data: [{ term: 'Conduction', definition: 'Heat through direct contact', mastered: true }] },
      ],
      responses: {},
    };
    const onTrackStudent = {
      id: 'stu-ok-2',
      studentNickname: 'Devon',
      timestamp: Date.now(),
      history: [
        { id: 'nb-d1', type: 'note-taking', title: 'Thermal Lab', data: { templateType: 'lab-report', hypothesis: 'Metal heats faster', analysis: 'Temperature rose 12C in 3 min showing conduction.', conclusion: 'Metal conducts heat quickly.' } },
      ],
      responses: {},
    };

    const el = mountEl(React.createElement(TeacherDashboard, {
      dashboardData: [flaggedStudent, onTrackStudent],
      setDashboardData: vi.fn(),
      t: (k) => k,
      addToast: vi.fn(),
      generateResourceHTML: () => '<p>fallback</p>',
    }));

    // Filter chip narrows roster to flagged students only
    const filterChip = el.querySelector('[data-testid="teacher-filter-needs-support"]');
    expect(filterChip).not.toBeNull();
    expect(filterChip.textContent).toContain('(1)');
    act(() => filterChip.click());
    const rows = Array.from(el.querySelectorAll('tbody tr'));
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('Casey');

    // Bulk export triage sheet works on filtered students
    const bulkTriageBtn = el.querySelector('[data-testid="teacher-bulk-export-triage-html"]');
    expect(bulkTriageBtn).not.toBeNull();
    act(() => bulkTriageBtn.click());
    expect(cap.downloads.some(d => /Class_Support_Triage_/i.test(d.download || ''))).toBe(true);
    expect(cap.blobs.some(b => b.content.includes('Lab missing CER'))).toBe(true);

    // Clicking triage pill jumps into Student Detail with Full Portfolio export + Notebook & Glossary review cards
    const triagePill = el.querySelector('[data-testid="triage-student-stu-triage-1"]');
    expect(triagePill).not.toBeNull();
    act(() => triagePill.click());

    expect(el.querySelector('[data-testid="teacher-notebook-review"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="teacher-glossary-review"]')).not.toBeNull();

    const fullPortfolioBtn = el.querySelector('[data-testid="teacher-student-export-full-portfolio"]');
    expect(fullPortfolioBtn).not.toBeNull();
    act(() => fullPortfolioBtn.click());
    expect(cap.downloads.some(d => /student-master-portfolio-casey\.html/i.test(d.download || ''))).toBe(true);
  });
});
