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

let DirectionsResultView;
let AlignmentReportView;
let GlossaryView;
let TeacherDashboard;
let AdaptedReadingReviewCard;
let DirectionsReviewCard;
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
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:wave7-mock');
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  return { blobs, downloads };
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
    'MonitorPlay', 'GalleryHorizontal', 'Languages', 'Gamepad2', 'Settings'
  ]) {
    if (!window[icon]) window[icon] = noopIcon;
    if (!globalThis[icon]) globalThis[icon] = noopIcon;
  }

  for (const mod of [
    'pure_helpers_module.js',
    'view_directions_result_module.js',
    'view_alignment_report_module.js',
    'view_glossary_module.js',
    'teacher_module.js',
  ]) {
    const src = readFileSync(resolve(process.cwd(), mod), 'utf8');
    (0, eval)(src);
  }

  DirectionsResultView = window.AlloModules.DirectionsResult.DirectionsResultView;
  AlignmentReportView = window.AlloModules.AlignmentReportView;
  GlossaryView = window.AlloModules.GlossaryView;
  TeacherDashboard = window.AlloModules.TeacherDashboard;
  AdaptedReadingReviewCard = window.AlloModules.AdaptedReadingReviewCard;
  DirectionsReviewCard = window.AlloModules.DirectionsReviewCard;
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

describe('Wave 7: Clear Directions, Alignment Report, and Glossary CSP HTML Exports', () => {
  it('builds CSP-hardened Clear Directions checklists and wires the download button', () => {
    expect(DirectionsResultView?.helpers).toBeTruthy();
    const goals = [
      { id: 'g1', kind: 'manual', label: 'Read the passage twice', done: true },
      { id: 'g2', kind: 'manual', label: 'Complete <script>bad()</script> reflection', done: false },
    ];
    const html = DirectionsResultView.helpers.directionsBuildChecklistHtml({
      title: 'Lab Station Checklist',
      bodyText: 'Follow each station in order.',
      goals,
      studentName: 'Taylor',
    });
    expect(html).toContain("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';");
    expect(html).toContain('1/2 (50%)');
    expect(html).toContain('&#9745;');
    expect(html).toContain('&#9744;');
    expect(html).not.toContain('<script>bad()');

    const cap = captureDownloads();
    const el = mountEl(React.createElement(DirectionsResultView, {
      title: 'Lab Station Checklist',
      bodyHtml: '<p>Follow each station in order.</p>',
      goals,
      t: (k) => k,
    }));
    const btn = el.querySelector('[data-directions-download-html="true"]');
    expect(btn).not.toBeNull();
    act(() => btn.click());
    expect(cap.downloads.length).toBe(1);
    expect(cap.blobs[0].content).toContain('Lab Station Checklist');
  });

  it('builds CSP-hardened Standards Alignment briefs and wires the Download HTML button', () => {
    expect(AlignmentReportView?.helpers).toBeTruthy();
    const comp = {
      overall: {
        score: 88,
        label: 'Strong Alignment',
        topRecommendations: [{ dimension: 'Standards', text: 'Add a DOK 3 transfer question.' }],
      },
      standards: {
        status: 'Strong',
        summary: 'Core NGSS benchmarks are directly addressed.',
        perStandard: [{ code: 'MS-ESS2-4', status: 'Aligned', summary: 'Evaporation and condensation cycle modeled.' }],
      },
      udl: {
        status: 'Strong',
        summary: 'Multiple representations & audio supports included. <script>alert(1)</script>',
      },
    };
    const html = AlignmentReportView.helpers.alignmentBuildReportHtml(comp, {
      standardsReportCount: 1,
    });
    expect(html).toContain("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';");
    expect(html).toContain('88/100');
    expect(html).toContain('MS-ESS2-4');
    expect(html).toContain('Add a DOK 3 transfer question.');
    expect(html).not.toContain('<script>alert(1)');

    const cap = captureDownloads();
    const el = mountEl(React.createElement(AlignmentReportView, {
      generatedContent: { id: 'ar-1', type: 'alignment-report', data: { comprehensive: comp } },
      t: () => '',
    }));
    const btn = el.querySelector('[data-alignment-download-html="true"]');
    expect(btn).not.toBeNull();
    act(() => btn.click());
    expect(cap.downloads.some(d => d.download === 'lesson_audit.html')).toBe(true);
    expect(cap.blobs[0].content).toContain('MS-ESS2-4');
  });

  it('builds full Glossary Study Sheet HTML and strictly spoiler-free Self-Quiz HTML', () => {
    expect(GlossaryView?.helpers).toBeTruthy();
    const items = [
      {
        term: 'Condensation',
        definition: 'SECRET_DEFINITION_WATER_VAPOR_COOLS',
        example: 'Water droplets form on a cold glass.',
        tier: 'Tier 3',
        translations: { Spanish: 'Condensación: vapor que se enfría' },
      },
      {
        term: 'Precipitation <img src=x onerror=alert(1)>',
        definition: 'Rain, snow, sleet, or hail falling to Earth.',
      },
    ];

    const studyHtml = GlossaryView.helpers.glossaryBuildStudySheetHtml({
      title: 'Water Cycle Vocabulary',
      items,
      selfCheck: false,
    });
    // 674ad195a5 added img-src data: (offline pictures only) to the sheet CSP; still no network sources.
    const STUDY_CSP_RE = /default-src 'none'; style-src 'unsafe-inline'; (?:img-src data:; )?base-uri 'none'; form-action 'none';/;
    expect(studyHtml).toMatch(STUDY_CSP_RE);
    expect(studyHtml).toContain('<th scope="col" class="mean-cell">Meaning</th>');
    expect(studyHtml).toContain('SECRET_DEFINITION_WATER_VAPOR_COOLS');
    expect(studyHtml).toContain('Spanish');
    expect(studyHtml).not.toContain('<img src=x');
    // Word tiers are teacher language; neither student handout shows them.
    expect(studyHtml).not.toContain('Tier 3');

    const selfQuizHtml = GlossaryView.helpers.glossaryBuildStudySheetHtml({
      title: 'Water Cycle Self-Quiz',
      items,
      selfCheck: true,
    });
    expect(selfQuizHtml).toMatch(STUDY_CSP_RE);
    expect(selfQuizHtml).toContain('Spoiler-Free Self-Quiz');
    expect(selfQuizHtml).toContain('Condensation');
    expect(selfQuizHtml).not.toContain('SECRET_DEFINITION_WATER_VAPOR_COOLS');
    expect(selfQuizHtml).not.toContain('vapor que se enfría');
    expect(selfQuizHtml).not.toContain('Tier 3');
  });
});

describe('Wave 7: Teacher Dashboard Bulk Master Portfolios + Reading & Directions Review Cards', () => {
  it('renders AdaptedReadingReviewCard and DirectionsReviewCard with grade override and CSP HTML export', () => {
    const onSaveOverride = vi.fn();
    const cap = captureDownloads();

    const readingItem = {
      id: 'simp-1',
      type: 'simplified',
      title: 'Ocean Currents (5th Grade)',
      config: { gradeLevel: '5th Grade', language: 'English' },
      data: {
        simplifiedText: 'Warm ocean currents carry heat away from the equator toward cooler regions.',
        highlights: [{ text: 'Warm ocean currents' }],
        comprehensionChecks: [{ id: 'c1', question: 'What do warm currents move?', studentAnswer: 'They carry heat toward cooler places.' }],
      },
    };
    const rEl = mountEl(React.createElement(AdaptedReadingReviewCard, {
      item: readingItem,
      studentName: 'Avery',
      studentId: 'stu-avery',
      studentResponses: {},
      teacherOverride: { score: 'Complete', note: 'Clear main idea!' },
      onSaveOverride,
      addToast: vi.fn(),
    }));
    expect(rEl.querySelector('[data-testid="teacher-adapted-reading-review"]')?.textContent).toContain('Adapted Reading · 5th Grade');
    expect(rEl.querySelector('[data-testid="teacher-adapted-reading-review"]')?.textContent).toContain('Checks: 1/1');
    expect(rEl.querySelector('[data-testid="teacher-adapted-reading-override-banner"]')?.textContent).toContain('Clear main idea!');
    act(() => rEl.querySelector('[data-testid="teacher-adapted-reading-export-html"]').click());
    expect(cap.blobs.some(b => b.content.includes('Warm ocean currents'))).toBe(true);

    const dirItem = {
      id: 'dir-1',
      type: 'directions',
      title: 'Research Station Steps',
      data: {
        goals: [
          { id: 's1', label: 'Gather 2 sources', done: true },
          { id: 's2', label: 'Summarize findings', done: false },
        ],
      },
    };
    const dEl = mountEl(React.createElement(DirectionsReviewCard, {
      item: dirItem,
      studentName: 'Avery',
      studentId: 'stu-avery',
      teacherOverride: null,
      onSaveOverride,
      addToast: vi.fn(),
    }));
    expect(dEl.querySelector('[data-testid="teacher-directions-review"]')?.textContent).toContain('Completed: 1/2 (50%)');
    act(() => dEl.querySelector('[data-testid="teacher-directions-export-html"]').click());
    expect(cap.blobs.some(b => b.content.includes('Research Station Steps') && b.content.includes("default-src 'none'"))).toBe(true);
  });

  it('builds page-broken CSP Bulk Master Portfolios HTML and wires the bulk toolbar button + Student Detail cards', () => {
    const cap = captureDownloads();
    const stu1 = {
      id: 'stu-p1',
      studentNickname: 'Riley',
      timestamp: Date.now(),
      history: [
        { id: 'simp-r1', type: 'simplified', title: 'Cell Passage', config: { gradeLevel: '6th Grade' }, data: { simplifiedText: 'Cells are the basic units of life.' } },
        { id: 'dir-r1', type: 'directions', title: 'Cell Lab Steps', data: { goals: [{ id: '1', label: 'Focus microscope', done: true }] } },
      ],
      responses: {},
    };
    const stu2 = {
      id: 'stu-p2',
      studentNickname: 'Morgan <script>x</script>',
      timestamp: Date.now(),
      history: [
        { id: 'nb-m1', type: 'note-taking', title: 'Cell Notes', data: { templateType: 'cornell', cues: [{ text: 'Cell' }], notes: [{ text: 'Living unit' }], summary: 'All living things have cells.' } },
      ],
      responses: {},
    };

    const bulkHtml = TeacherInternals.buildBulkMasterPortfoliosHtml([stu1, stu2], {
      getOverride: (sid, rid) => (rid === 'simp-r1' ? { score: '4/4', note: 'Excellent comprehension.' } : null),
      getCommentsFor: (sid, rid) => (rid === 'dir-r1' ? [{ text: 'Worked independently!' }] : []),
    });
    expect(bulkHtml).toContain("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';");
    expect(bulkHtml).toContain('Class Comprehensive Learning Portfolios (2 students)');
    expect(bulkHtml).toContain('page-break');
    expect(bulkHtml).toContain('Excellent comprehension.');
    expect(bulkHtml).toContain('Worked independently!');
    expect(bulkHtml).not.toContain('<script>x</script>');

    const el = mountEl(React.createElement(TeacherDashboard, {
      dashboardData: [stu1, stu2],
      setDashboardData: vi.fn(),
      t: (k) => k,
      addToast: vi.fn(),
      generateResourceHTML: () => '<p>fallback</p>',
    }));

    const bulkBtn = el.querySelector('[data-testid="teacher-bulk-export-master-portfolios"]');
    expect(bulkBtn).not.toBeNull();
    act(() => bulkBtn.click());
    expect(cap.downloads.some(d => /Class_Master_Portfolios_/i.test(d.download || ''))).toBe(true);

    // Click into Riley's Student Detail via the View/Inspect row button
    const viewBtn = Array.from(el.querySelectorAll('tbody tr'))[0].querySelector('button');
    expect(viewBtn).not.toBeNull();
    act(() => viewBtn.click());
    expect(el.querySelector('[data-testid="teacher-adapted-reading-review"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="teacher-directions-review"]')).not.toBeNull();
  });
});
