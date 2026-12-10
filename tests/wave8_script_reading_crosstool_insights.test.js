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

let LessonTeachingScriptView;
let SimplifiedView;
let TeacherDashboard;
let ClassCrossToolInsightsSection;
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

beforeAll(() => {
  window.React = globalThis.React = React;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  const noopIcon = () => null;
  for (const icon of [
    'Users', 'Upload', 'Trash2', 'CheckCircle2', 'CheckSquare', 'ArrowDown', 'ArrowRight',
    'MapIcon', 'FileDown', 'Sparkles', 'MessageSquare', 'Download', 'Printer',
    'Copy', 'Pencil', 'Search', 'AlertCircle', 'Wrench', 'RefreshCw', 'Wand2',
    'X', 'Send', 'Bold', 'Italic', 'Highlighter', 'List', 'ListOrdered', 'FileText',
    'ExternalLink', 'Backpack', 'Lightbulb', 'Flag', 'BookOpen', 'PenTool',
    'ListChecks', 'GitMerge', 'Award', 'BarChart2', 'ChevronDown', 'ChevronRight',
    'Filter', 'Eye', 'HelpCircle', 'Shield', 'ShieldCheck', 'Quote', 'Layout',
    'ClipboardList', 'Clock', 'Star', 'TrendingUp', 'FileSpreadsheet', 'Volume2',
    'MonitorPlay', 'GalleryHorizontal', 'Languages', 'Gamepad2', 'Settings',
    'Ear', 'Mic', 'Minimize2', 'Maximize2', 'ChevronUp', 'Heart', 'CheckCircle', 'Trophy', 'StopCircle'
  ]) {
    if (!window[icon]) window[icon] = noopIcon;
    if (!globalThis[icon]) globalThis[icon] = noopIcon;
  }

  for (const mod of [
    'pure_helpers_module.js',
    'view_lesson_teaching_script_module.js',
    'view_simplified_module.js',
    'teacher_module.js',
  ]) {
    const src = readFileSync(resolve(process.cwd(), mod), 'utf8');
    (0, eval)(src);
  }

  LessonTeachingScriptView = window.AlloModules.LessonTeachingScriptView;
  SimplifiedView = window.AlloModules.SimplifiedView;
  TeacherDashboard = window.AlloModules.TeacherDashboard;
  ClassCrossToolInsightsSection = window.AlloModules.ClassCrossToolInsightsSection;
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

describe('Wave 8: Teaching Script & Adapted Reading CSP HTML Exports', () => {
  it('builds a CSP-hardened printable Teaching Script HTML clipboard with draft notice and XSS escaping', () => {
    expect(LessonTeachingScriptView?.helpers?.buildScriptHtml).toBeTypeOf('function');
    const version = {
      title: 'Water Cycle Lab Script',
      durationMinutes: 30,
      inputSnapshot: { settings: { grade: '5th Grade', subject: 'Science' } },
      steps: [
        {
          title: 'Warm-Up Hook',
          minutes: 5,
          teacherSays: 'Ask learners where puddle water goes after rain. <script>alert(1)</script>',
          studentDoes: 'Share observations with a partner.',
          checkQuestion: 'What happens to liquid water in sunlight?',
          ifStruggling: 'Point to the warm window condensation demo.',
        },
        {
          title: 'Guided Modeling',
          minutes: 25,
          teacherSays: 'Label evaporation and condensation on the chart.',
          ifReady: 'Compare ocean evaporation with inland lakes.',
        },
      ],
    };

    const html = LessonTeachingScriptView.helpers.buildScriptHtml(version, { isDraft: true });
    // 07ab565373 added img-src data: (inline images in the script copy); the rest of the policy is unchanged.
    expect(html).toContain("default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none';");
    expect(html).toContain('Water Cycle Lab Script');
    expect(html).toContain('30 min');
    expect(html).toContain('UNSAVED DRAFT');
    expect(html).toContain('Warm-Up Hook');
    expect(html).toContain('Point to the warm window condensation demo.');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('<script>alert(1)');
  });

  it('builds a CSP-hardened Adapted Reading HTML copy respecting theme and blocking XSS', () => {
    expect(SimplifiedView?.helpers?.buildReadingHtml).toBeTypeOf('function');
    const html = SimplifiedView.helpers.buildReadingHtml({
      title: 'Plate Tectonics <img src=x onerror=alert(1)>',
      text: 'Earth is covered by huge moving plates.\n\nWhen plates push together, mountains can form.',
      gradeLevel: '6th Grade',
      language: 'English',
      readingTheme: 'warm',
    });
    expect(html).toContain("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';");
    expect(html).toContain('6th Grade');
    // bc583d1bb6 switched the export to the app's warm reading-theme palette (bg #fff1e6, was #fdf6e3).
    expect(html).toContain('#fff1e6');
    expect(html).toContain('<p>Earth is covered by huge moving plates.</p>');
    expect(html).toContain('<p>When plates push together, mountains can form.</p>');
    expect(html).not.toContain('<img src=x');
  });
});

describe('Wave 8: Class Cross-Tool Mastery Matrix & Roster Triage Badges', () => {
  const sampleStudents = [
    {
      id: 'stu-w8-1',
      studentNickname: 'Elena',
      timestamp: Date.now(),
      history: [
        { id: 'q1', type: 'quiz', title: 'Unit Quiz', data: { questions: [{ question: 'Q1', options: ['A', 'B'], correctIndex: 0 }, { question: 'Q2', options: ['A', 'B'], correctIndex: 0 }] } },
        { id: 'nb1', type: 'note-taking', title: 'Lab 1', data: { templateType: 'lab-report', hypothesis: 'H', analysis: '', conclusion: 'C' } },
      ],
      responses: { q1: { 0: 'B', 1: 'A' } },
    },
    {
      id: 'stu-w8-2',
      studentNickname: 'Noah',
      timestamp: Date.now(),
      history: [
        { id: 'q2', type: 'quiz', title: 'Unit Quiz', data: { questions: [{ question: 'Q1', options: ['A', 'B'], correctIndex: 0 }, { question: 'Q2', options: ['A', 'B'], correctIndex: 0 }] } },
        { id: 'nb2', type: 'note-taking', title: 'Lab 1', data: { templateType: 'lab-report', hypothesis: 'H', analysis: 'Data shows 2x rate.', conclusion: 'C' } },
      ],
      responses: { q2: { 0: 'A', 1: 'A' } },
    },
  ];

  it('aggregates class cross-tool mastery averages and ranked support signals', () => {
    const summary = TeacherInternals.aggregateClassCrossTool(sampleStudents);
    expect(summary.totalStudents).toBe(2);
    expect(summary.quizStudentCount).toBe(2);
    expect(summary.avgQuizPct).toBe(75);
    expect(summary.notebookStudentCount).toBe(2);
    expect(summary.flaggedCount).toBe(1);
    expect(summary.onTrackCount).toBe(1);
    expect(summary.topReasons.some(r => r.reason === 'Lab missing CER' && r.count === 1)).toBe(true);
    expect(summary.topReasons.some(r => r.reason === 'Quiz <70%' && r.count === 1)).toBe(true);
  });

  it('renders ClassCrossToolInsightsSection and fires jump-to-support & export callbacks', () => {
    const onJump = vi.fn();
    const onExport = vi.fn();
    const el = mountEl(React.createElement(ClassCrossToolInsightsSection, {
      students: sampleStudents,
      onJumpToNeedsSupport: onJump,
      onExportTriage: onExport,
    }));
    const card = el.querySelector('[data-testid="teacher-class-cross-tool-insights"]');
    expect(card).not.toBeNull();
    expect(card.textContent).toContain('75%');
    expect(card.textContent).toContain('1/2');
    expect(el.querySelector('[data-testid="teacher-insights-top-signals"]')?.textContent).toContain('Lab missing CER');

    act(() => el.querySelector('[data-testid="teacher-insights-jump-needs-support"]').click());
    expect(onJump).toHaveBeenCalledTimes(1);

    act(() => el.querySelector('[data-testid="teacher-insights-export-triage"]').click());
    expect(onExport).toHaveBeenCalledTimes(1);
  });

  it('shows roster triage badge on flagged students and jumps from Insights tab back to Needs Support filter', () => {
    const el = mountEl(React.createElement(TeacherDashboard, {
      dashboardData: sampleStudents,
      setDashboardData: vi.fn(),
      t: (k) => k,
      addToast: vi.fn(),
      generateResourceHTML: () => '<p>fallback</p>',
    }));

    // Flagged student Elena has a compact triage badge right in the roster table
    const badges = el.querySelectorAll('[data-testid="teacher-roster-triage-badge"]');
    expect(badges.length).toBe(1);
    expect(badges[0].textContent).toContain('Quiz 50%');

    // Switch to Insights tab
    const insightsTab = el.querySelector('#teacher-dashboard-tab-insights');
    expect(insightsTab).not.toBeNull();
    act(() => insightsTab.click());

    const jumpBtn = el.querySelector('[data-testid="teacher-insights-jump-needs-support"]');
    expect(jumpBtn).not.toBeNull();
    act(() => jumpBtn.click());

    // Back on Students tab, filtered strictly to the 1 flagged student (Elena)
    const rows = Array.from(el.querySelectorAll('tbody tr'));
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('Elena');
  });
});
