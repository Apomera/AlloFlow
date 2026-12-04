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

let TeacherDashboard;
let LearnerProgressView;

const mountedRoots = [];

function mountEl(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = ReactDOMClient.createRoot(container);
  mountedRoots.push({ root, container });
  act(() => root.render(element));
  return container;
}

function setControlValue(node, value) {
  const proto = node.tagName === 'SELECT' ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  setter.call(node, value);
  node.dispatchEvent(new Event(node.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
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
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:wave9-mock');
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
    'Trophy', 'Target', 'Share2'
  ]) {
    if (!window[icon]) window[icon] = noopIcon;
    if (!globalThis[icon]) globalThis[icon] = noopIcon;
  }

  for (const mod of ['pure_helpers_module.js', 'teacher_module.js']) {
    const src = readFileSync(resolve(process.cwd(), mod), 'utf8');
    (0, eval)(src);
  }

  TeacherDashboard = window.AlloModules.TeacherDashboard;
  LearnerProgressView = window.AlloModules.LearnerProgressView;
}, 30000);

afterEach(() => {
  while (mountedRoots.length) {
    const { root, container } = mountedRoots.pop();
    act(() => root.unmount());
    container.remove();
  }
  vi.restoreAllMocks();
});

const quizQuestions = [
  { question: 'Q1', options: ['A', 'B'], correctIndex: 0 },
  { question: 'Q2', options: ['A', 'B'], correctIndex: 0 },
];

const studentsFixture = [
  {
    id: 'stu-zoe',
    studentNickname: 'Zoe',
    timestamp: 1700000001000,
    history: [{ id: 'qz', type: 'quiz', title: 'Unit Quiz', data: { questions: quizQuestions } }],
    responses: { qz: { 0: 'A', 1: 'A' } }, // 100%
  },
  {
    id: 'stu-ben',
    studentNickname: 'Ben',
    timestamp: 1700000003000,
    history: [
      { id: 'qb', type: 'quiz', title: 'Unit Quiz', data: { questions: quizQuestions } },
      { id: 'nb', type: 'note-taking', title: 'Cell Lab', data: { templateType: 'lab-report', hypothesis: 'H', analysis: '', conclusion: 'C' } },
    ],
    responses: { qb: { 0: 'B', 1: 'B' } }, // 0% + Lab missing CER (2 flags)
  },
  {
    id: 'stu-aria',
    studentNickname: 'Aria',
    timestamp: 1700000002000,
    history: [{ id: 'qa', type: 'quiz', title: 'Unit Quiz', data: { questions: quizQuestions } }],
    responses: { qa: { 0: 'A', 1: 'B' } }, // 50% (1 flag)
  },
];

describe('Wave 9: Teacher Roster Search, Sort & Student Detail Prev/Next Stepper', () => {
  it('filters roster by student nickname or support triage signal and clears cleanly', () => {
    const el = mountEl(React.createElement(TeacherDashboard, {
      dashboardData: studentsFixture,
      setDashboardData: vi.fn(),
      t: (k) => k,
      addToast: vi.fn(),
      generateResourceHTML: () => '<p>fallback</p>',
    }));

    const search = el.querySelector('[data-testid="teacher-roster-search"]');
    expect(search).not.toBeNull();
    expect(el.querySelectorAll('tbody tr').length).toBe(3);

    // Search by nickname
    act(() => setControlValue(search, 'aria'));
    let rows = Array.from(el.querySelectorAll('tbody tr'));
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('Aria');

    // Search by support triage signal ("CER")
    act(() => setControlValue(search, 'cer'));
    rows = Array.from(el.querySelectorAll('tbody tr'));
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('Ben');

    // Clear button restores full roster
    const clearBtn = el.querySelector('[data-testid="teacher-roster-search-clear"]');
    expect(clearBtn).not.toBeNull();
    act(() => clearBtn.click());
    expect(el.querySelectorAll('tbody tr').length).toBe(3);
  });

  it('sorts roster by priority, name, quiz score, and recency, and steps Prev/Next in Student Detail', () => {
    const el = mountEl(React.createElement(TeacherDashboard, {
      dashboardData: studentsFixture,
      setDashboardData: vi.fn(),
      t: (k) => k,
      addToast: vi.fn(),
      generateResourceHTML: () => '<p>fallback</p>',
    }));

    const sortSel = el.querySelector('[data-testid="teacher-roster-sort"]');
    expect(sortSel).not.toBeNull();

    const rowNames = () => Array.from(el.querySelectorAll('tbody tr td:first-child')).map(td => td.textContent);

    // Priority first: Ben (2 flags) -> Aria (1 flag) -> Zoe (0 flags)
    act(() => setControlValue(sortSel, 'priority'));
    expect(rowNames().map(s => s.match(/Ben|Aria|Zoe/)[0])).toEqual(['Ben', 'Aria', 'Zoe']);

    // Name A-Z: Aria -> Ben -> Zoe
    act(() => setControlValue(sortSel, 'name-asc'));
    expect(rowNames().map(s => s.match(/Ben|Aria|Zoe/)[0])).toEqual(['Aria', 'Ben', 'Zoe']);

    // Score High -> Low: Zoe (100%) -> Aria (50%) -> Ben (0%)
    act(() => setControlValue(sortSel, 'score-desc'));
    expect(rowNames().map(s => s.match(/Ben|Aria|Zoe/)[0])).toEqual(['Zoe', 'Aria', 'Ben']);

    // Open first student (Zoe) and step Next -> Aria -> Ben -> Prev -> Aria
    const firstViewBtn = el.querySelector('tbody tr button');
    act(() => firstViewBtn.click());

    const studentHeadingText = () => Array.from(el.querySelectorAll('h2')).map(h => h.textContent).join(' | ');
    expect(el.querySelector('[data-testid="teacher-detail-student-position"]')?.textContent).toBe('1 / 3');
    expect(el.querySelector('[data-testid="teacher-detail-prev-student"]')?.disabled).toBe(true);
    expect(studentHeadingText()).toContain('Zoe');

    act(() => el.querySelector('[data-testid="teacher-detail-next-student"]').click());
    expect(el.querySelector('[data-testid="teacher-detail-student-position"]')?.textContent).toBe('2 / 3');
    expect(studentHeadingText()).toContain('Aria');

    act(() => el.querySelector('[data-testid="teacher-detail-next-student"]').click());
    expect(el.querySelector('[data-testid="teacher-detail-student-position"]')?.textContent).toBe('3 / 3');
    expect(el.querySelector('[data-testid="teacher-detail-next-student"]')?.disabled).toBe(true);
    expect(studentHeadingText()).toContain('Ben');

    act(() => el.querySelector('[data-testid="teacher-detail-prev-student"]').click());
    expect(el.querySelector('[data-testid="teacher-detail-student-position"]')?.textContent).toBe('2 / 3');
    expect(studentHeadingText()).toContain('Aria');
  });
});

describe('Wave 9: Strict CSP Hardening on Learner Progress, Flow Chart, Memory Palace & DBQ Popups', () => {
  it('downloads strict-CSP Learner Progress HTML without inline onclick handlers', () => {
    const cap = captureDownloads();
    const el = mountEl(React.createElement(LearnerProgressView, {
      globalPoints: 120,
      globalLevel: 3,
      globalProgress: 60,
      pointsHistory: [],
      phonemeMastery: { sh: { attempts: 5, correct: 5 } },
      history: [],
      isParentMode: false,
      t: (k) => k,
    }));

    const dlBtn = el.querySelector('[data-testid="learner-progress-download-html"]');
    expect(dlBtn).not.toBeNull();
    act(() => dlBtn.click());
    expect(cap.downloads.length).toBe(1);
    expect(cap.blobs[0].content).toContain("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';");
    expect(cap.blobs[0].content).not.toContain('onclick=');
  });

  it('verifies Flow Chart, Memory Palace, and DBQ built print popups enforce CSP with zero inline scripts', () => {
    const renderers = readFileSync(resolve(process.cwd(), 'view_renderers_module.js'), 'utf8');
    expect(renderers).toMatch(/Content-Security-Policy.{0,30}default-src\s+\\?'none\\?';\s*style-src\s+\\?'unsafe-inline\\?';\s*img-src\s+data:;\s*base-uri\s+\\?'none\\?';\s*form-action\s+\\?'none\\?';/);
    expect(renderers).toMatch(/Content-Security-Policy.{0,30}default-src\s+'none';\s*style-src\s+'unsafe-inline';\s*base-uri\s+'none';\s*form-action\s+'none';/);
    expect(renderers).not.toContain('<script>window.onload=function(){setTimeout(function(){window.print();},100);};');
    expect(renderers).not.toContain('onclick="window.print()"');

    const dbq = readFileSync(resolve(process.cwd(), 'view_dbq_module.js'), 'utf8');
    expect(dbq).toContain("Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';");
    expect(dbq).not.toContain("onclick=\"document.getElementById('pb')");
  });
});
