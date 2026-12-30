// Teacher Dashboard "Export CSV" — the probe/WCPM/survey/session columns.
//
// Defect (pre-existing at HEAD, found 2026-09-14 while routing the
// Communications Studio): handleExportCSV's row builder is a
// `dashboardData.map(student => ...)` but five lines inside it read a bare
// `s` — a variable that exists nowhere in that scope. The reference throws
// ReferenceError on the FIRST row, so Export CSV was dead for every teacher
// with any dashboard data at all. It only looked alive because the button
// no-ops on an EMPTY dashboard (`if (!dashboardData.length) return;`) — the
// one path a smoke test would exercise.
//
// Why nothing caught it: check_free_vars scans ~160 sources and
// teacher_source.jsx is not one of them, so a bare `s` raised no flag. This
// suite closes that hole for the export path specifically, by RUNNING the
// real built module's handler against a fixture dashboard and asserting on
// the CSV bytes it produces — a grep for `student.probeHistory` would pass
// against a file that still throws one line later.

import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require2(resolve(MODULES_DIR, 'react-dom/client'));
const { act } = require2(resolve(MODULES_DIR, 'react-dom/test-utils'));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const root = process.cwd();
const source = readFileSync(resolve(root, 'teacher_source.jsx'), 'utf8');
const builtModule = readFileSync(resolve(root, 'teacher_module.js'), 'utf8');
const mirror = readFileSync(resolve(root, 'desktop/web-app/public/teacher_module.js'), 'utf8');

// One student with something in every column the bug touched, so a
// ReferenceError on any of the five lines fails this suite.
const STUDENT = {
  id: 'u1',
  studentNickname: 'Brave Otter',
  timestamp: '2026-09-14T12:00:00.000Z',
  history: [
    { id: 'q1', type: 'quiz', data: { questions: [{ options: ['a', 'b'], correctAnswer: 'b' }, { correctAnswer: 'four' }] } },
    { id: 'n1', type: 'note-taking', data: { templateType: 'cornell-notes' } },
    { id: 'a1', type: 'anchor-chart', data: {} },
  ],
  responses: { q1: { 0: 1, 1: 'Four' } },
  stats: { totalXP: 120 },
  probeHistory: { orf: [{ wcpm: 90 }, { wcpm: 110 }] },
  surveyResponses: [{ ease: 3 }, { ease: 4 }],
  sessionCounter: 7,
};

let Dashboard;
const roots = [];
let downloads = [];

function mountDashboard(dashboardData, dashboardView = 'list') {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const reactRoot = ReactDOMClient.createRoot(container);
  roots.push({ root: reactRoot, container });
  const noop = () => {};
  act(() => {
    reactRoot.render(React.createElement(Dashboard, {
      onClose: noop,
      dashboardData,
      setDashboardData: noop,
      addToast: noop,
      setSelectedStudentId: noop,
      selectedStudentId: dashboardView === 'detail' ? dashboardData[0]?.id : null,
      setDashboardView: noop,
      dashboardView,
      generateResourceHTML: () => '',
      onOpenBehaviorLens: noop,
      callGemini: async () => '',
    }));
  });
  return container;
}

// The handler builds a Blob and clicks an <a download>. Capture the bytes.
// Install this AFTER mounting: React creates its own host nodes through
// document.createElement, so a spy active during render corrupts the tree
// (the first version of this suite saw an empty container because of it).
function captureDownloads() {
  downloads = [];
  const realCreate = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation((tag) => {
    const el = realCreate(tag);
    if (String(tag).toLowerCase() === 'a') {
      Object.defineProperty(el, 'click', { value: () => { downloads.push({ href: el.getAttribute('href'), name: el.getAttribute('download') }); }, writable: true });
    }
    return el;
  });
}

beforeAll(() => {
  window.React = React;
  globalThis.React = React;
  window.AlloModules = window.AlloModules || {};
  new Function(readFileSync(resolve(root, 'quiz_live_aggregators.js'), 'utf8'))();
  // Captured at module scope (`var LanguageContext = window.AlloLanguageContext`),
  // so it must exist BEFORE the module body runs or every hook throws.
  window.AlloLanguageContext = React.createContext({ t: (key) => key });
  window.__alloT = (key) => key;
  window.AlloIcons = window.AlloIcons || {};
  if (!window.URL.createObjectURL) window.URL.createObjectURL = () => 'blob:stub';
  if (!window.URL.revokeObjectURL) window.URL.revokeObjectURL = () => {};
  // eslint-disable-next-line no-new-func
  new Function(builtModule)();
  // React.memo(...) is an OBJECT, not a function — a `typeof === function`
  // guard here silently skips the whole suite.
  Dashboard = window.AlloModules.TeacherDashboard;
  if (!Dashboard) throw new Error('TeacherDashboard did not register');
});

afterEach(() => {
  vi.restoreAllMocks();
  while (roots.length) {
    const { root: r, container } = roots.pop();
    act(() => r.unmount());
    container.remove();
  }
});

// Select on the stable data-help-key, not the label: t() returns the key in
// tests, so the visible text is never the English string.
const findExportButton = (container) =>
  container.querySelector('[data-help-key="dashboard_export_csv_btn"]');

describe('Export CSV runs against real dashboard data', () => {
  it('does not throw, and writes the probe, WCPM, survey and session columns', () => {
    const blank = { ...STUDENT, id: 'u2', studentNickname: 'Quiet Heron', responses: {} };
    const mixed = { ...STUDENT, id: 'u3', studentNickname: 'Swift Fox',
      history: [{ type: 'quiz', id: 'quiz', data: { questions: [
        { type: 'mcq', options: ['a', 'b'], correctAnswer: 'a' },
        { type: 'short-answer', question: 'Explain' },
      ] } }],
      responses: { quiz: { assessmentSubmitted: { items: [
        { answered: true, answer: { optionIdx: 0 } }, { answered: true, answer: { text: 'Thinking' } },
      ] } } },
      probeHistory: { orf: [{ wcpm: '100' }, { wcpm: 0 }, { wcpm: null }, { wcpm: ' ' }, { wcpm: false }] },
    };
    const projects = [
      { studentNickname: 'Happy Hawk', globalPoints: 275 },
      { studentNickname: 'Blue Bird', globalPoints: 0, studentProgressSummary: { overview: { globalPoints: 60 } } },
      { studentNickname: 'Shy Wren', studentProgressSummary: { overview: { globalPoints: 45 } } },
      { studentNickname: 'Tall Crane', stats: { totalXP: ' ' } },
    ].map(row => ({ ...row, mode: 'student', id: row.studentNickname, timestamp: STUDENT.timestamp, history: [] }));
    const container = mountDashboard([STUDENT, blank, mixed, ...projects]);
    const button = findExportButton(container);
    expect(button, 'the Export CSV button must render with data present').toBeTruthy();

    captureDownloads();
    const blobs = [];
    const RealBlob = window.Blob;
    vi.spyOn(window, 'Blob').mockImplementation(function (parts, opts) {
      blobs.push(Array.isArray(parts) ? parts.join('') : String(parts));
      return new RealBlob(parts, opts);
    });

    // The defect surfaced exactly here: a ReferenceError inside the row map.
    expect(() => act(() => { button.dispatchEvent(new MouseEvent('click', { bubbles: true })); })).not.toThrow();

    expect(blobs.length, 'a CSV blob must have been built').toBeGreaterThan(0);
    const csv = blobs[blobs.length - 1];
    const [header, firstRow] = csv.split('\n');
    const col = (name) => header.split(',').findIndex((h) => h.replace(/"/g, '').trim().toLowerCase() === name);
    const cells = firstRow.match(/"[^"]*"|[^,]+/g) || [];
    const cell = (name) => String(cells[col(name)] || '').replace(/"/g, '');

    expect(col('probes'), 'the Probes column must exist').toBeGreaterThan(-1);
    expect(cell('probes')).toBe('2');
    expect(cell('avg wcpm')).toBe('100');
    const readColumn = (nickname, name) => {
      const row = csv.split('\n').find(line => line.includes(nickname));
      return (row.match(/"[^"]*"|[^,]+/g) || [])[col(name)].replace(/"/g, '');
    };
    expect(readColumn('Brave Otter', 'dashboard.csv.header_quiz_avg')).toBe('100%');
    expect(readColumn('Quiet Heron', 'dashboard.csv.header_quiz_avg')).toBe('N/A');
    expect(readColumn('Swift Fox', 'dashboard.csv.header_quiz_avg')).toBe('100%');
    expect(readColumn('Swift Fox', 'avg wcpm')).toBe('50');
    expect.soft(readColumn('Happy Hawk', 'dashboard.csv.header_total_xp')).toBe('275');
    expect.soft(readColumn('Blue Bird', 'dashboard.csv.header_total_xp')).toBe('0');
    expect.soft(readColumn('Shy Wren', 'dashboard.csv.header_total_xp')).toBe('45');
    expect.soft(readColumn('Tall Crane', 'dashboard.csv.header_total_xp')).toBe('N/A');
    expect(cell('surveys')).toBe('2');
    expect(cell('sessions')).toBe('7');
    // Guard the columns that were already correct, so a future "fix" that
    // renames the map parameter cannot quietly break them instead.
    expect(firstRow).toContain('Brave Otter');
    expect(firstRow).toContain('120');
  });

  it('uses recorded percentages and plots timestamped ORF results with older calendar dates', async () => {
    const first = new Date(2026, 6, 10, 12).getTime();
    const probeHistory = { 'Brave Otter': [
      { activity: 'orf', timestamp: first, accuracy: 96, wcpm: 89 },
      { activity: 'orf', date: '2026-07-11', accuracy: 80, wcpm: 90 },
      { activity: 'orf', timestamp: '2026-07-12T12:00:00Z', accuracy: null, wcpm: 0 },
      { activity: 'orf', timestamp: first, accuracy: 20, wcpm: 12, invalid: true },
      { activity: 'orf', date: 'not a date', accuracy: 178, wcpm: 65 },
    ] };
    const container = mountDashboard([{...STUDENT, probeHistory}]);
    await act(async () => container.querySelector('#teacher-dashboard-tab-insights').click());
    const label = [...container.querySelectorAll('div')].find(node => node.textContent === 'dashboard.insights.avg_accuracy');
    expect.soft(label?.previousElementSibling?.textContent).toBe('88%');
    expect.soft(container.textContent).toContain('3 probes plotted');
    expect(container.textContent).not.toContain('Invalid Date');
  });

  it('keeps legacy ratios, genuine one percent and measured zero on the same scale in detail and research output', async () => {
    const roster = [{ ...STUDENT, probeHistory: { 'Brave Otter': [
      {activity: 'orf', accuracy: 0.75}, {activity: 'lnf', accuracy: 1, correct: 1, total: 100}, {activity: 'orf', accuracy: 0}
    ] } }];
    const detail = mountDashboard(roster, 'detail');
    expect.soft(detail.textContent).toContain('75%');
    const accuracy = [...detail.querySelectorAll('.text-emerald-700.font-mono')].map(el => el.textContent);
    expect.soft(accuracy).toEqual(['75%', '1%', '0%']);
    const original = window.jspdf;
    let doc;
    window.jspdf = {jsPDF: class {html(node, {callback}) { doc = node.cloneNode(true); callback(this); } save() {}}};
    try {
      const container = mountDashboard(roster);
      await act(async () => container.querySelector('[data-help-key="dashboard_export_research_btn"]').click());
      await act(async () => container.querySelector('[data-report-pdf]').click());
      const row = [...doc.querySelectorAll('tr')].find(tr => tr.cells[0]?.textContent === 'teacher.research.measure_accuracy_pct');
      expect([...row.cells].slice(1, 3).map(cell => cell.textContent.trim())).toEqual(['3', '25.33']);
    } finally {
      if (original === undefined) delete window.jspdf;
      else window.jspdf = original;
    }
  });

  it.each([
    [[2, 0, null, undefined], ['2', '0', 'N/A', 'N/A'], '2', '1.0'],
    [['3', 2, ' ', -3], ['3', '2', 'N/A', 'N/A'], '5', '2.5'],
    [[undefined, null], ['N/A', 'N/A'], 'N/A', 'N/A'],
    [[0], ['0'], '0', '0.0'],
  ])('uses measured session counts and answered quizzes in both printable reports for %j', async (counts, expected, total, avg) => {
    const roster = counts.map((sessionCounter, i) => ({
      ...STUDENT, id: 'report-' + i, studentNickname: 'Reader ' + i, sessionCounter, responses: i ? STUDENT.responses : {},
    }));
    const docs = [], original = window.jspdf;
    window.jspdf = { jsPDF: class {
      html(node, { callback }) { docs.push(node.cloneNode(true)); callback(this); }
      save() {}
    } };
    try {
      const container = mountDashboard(roster);
      await act(async () => container.querySelector('[data-help-key="dashboard_export_research_btn"]').click());
      await act(async () => container.querySelector('[data-report-private]').click());
      await act(async () => container.querySelector('[data-report-pdf]').click());
      await act(async () => container.querySelector('[data-report-close]').click());
      const cells = key => [...docs[0].querySelectorAll('tr')].filter(row => row.cells[0]?.textContent === key)
        .map(row => row.cells[1].textContent.trim());
      expect.soft(cells('class_analytics.total_sessions')).toEqual([total]);
      expect.soft(cells('Average sessions per file with a recorded count')).toEqual([avg]);
      expect.soft(cells('research.sessions_completed')).toEqual(expected);
      expect.soft(cells('research.quiz_responses')).toEqual(counts.map((_, i) => i ? '1' : '0'));
      await act(async () => container.querySelector('#teacher-dashboard-tab-insights').click());
      const avgLabel = [...container.querySelectorAll('div')].find(node => node.textContent === 'Average sessions per file with a recorded count');
      if (avg !== 'N/A') expect.soft(avgLabel?.previousElementSibling?.textContent).toBe(avg);
      await act(async () => container.querySelector('[data-help-key="dashboard_export_pdf_btn"]').click());
      await act(async () => container.querySelector('[data-report-pdf]').click());
      const totalLabel = [...docs[1].querySelectorAll('div')].find(node => node.textContent === 'class_analytics.total_sessions');
      expect(totalLabel?.nextElementSibling?.textContent).toBe(total);
    } finally {
      if (original === undefined) delete window.jspdf;
      else window.jspdf = original;
    }
  });

  it('a student missing every optional field exports zeros, not a crash', () => {
    const container = mountDashboard([{ id: 'u2', studentNickname: 'Quiet Heron', timestamp: '2026-09-14T12:00:00.000Z', history: [] }]);
    const button = findExportButton(container);
    expect(button).toBeTruthy();
    captureDownloads();
    expect(() => act(() => { button.dispatchEvent(new MouseEvent('click', { bubbles: true })); })).not.toThrow();
    expect(downloads.length).toBeGreaterThan(0);
  });
});

describe('the source has no unbound row variable left', () => {
  it('every s.probeHistory / s.surveyResponses / s.sessionCounter sits in a callback that binds s', () => {
    const lines = source.split('\n');
    const offenders = [];
    lines.forEach((line, i) => {
      if (!/(^|[^A-Za-z0-9_.$'"])s\.(probeHistory|surveyResponses|sessionCounter)/.test(line)) return;
      // Walk back to the nearest enclosing arrow/function that binds `s`.
      const window_ = lines.slice(Math.max(0, i - 6), i + 1).join('\n');
      const binds = /\b(?:filter|map|flatMap|forEach|find|some|every|reduce|sort)\(\s*(?:\(\s*sum\s*,\s*s\s*\)|\(?\s*s\s*\)?)\s*=>/.test(window_)
        || /\(\s*s\s*(?:,|\))\s*=>/.test(window_);
      if (!binds) offenders.push(`${i + 1}: ${line.trim().slice(0, 100)}`);
    });
    expect(offenders, 'unbound `s` in teacher_source.jsx — this is the Export CSV defect class').toEqual([]);
  });

  it('the built module and its public mirror are current', () => {
    expect(builtModule).toContain('probeHistory');
    expect(mirror).toBe(builtModule);
  });
});
