import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require2(resolve(MODULES_DIR, 'react-dom/client'));
const { act } = require2(resolve(MODULES_DIR, 'react-dom/test-utils'));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const ROOT = resolve(process.cwd());
const roots = [];

function loadBuilt(relPath) {
  const code = readFileSync(resolve(ROOT, relPath), 'utf8');
  // eslint-disable-next-line no-new-func
  new Function(code)();
}

function mount(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = ReactDOMClient.createRoot(container);
  roots.push({ root, container });
  act(() => { root.render(element); });
  return container;
}

describe('Wave 63 — Teacher Dashboard Rollup/Card/CSV Parity, LearnerProgressView Modernization & Export Pipeline Parity Gate', () => {
  beforeAll(() => {
    window.React = React;
    globalThis.React = React;
    window.AlloModules = window.AlloModules || {};
    window.AlloLanguageContext = React.createContext({ t: (k) => k });
    window.__alloT = (k) => k;
    window.AlloIcons = new Proxy({}, { get: () => () => null });
    if (!window.URL.createObjectURL) window.URL.createObjectURL = () => 'blob:stub';
    if (!window.URL.revokeObjectURL) window.URL.revokeObjectURL = () => {};
    if (!window.AlloModules.TeacherDashboard) loadBuilt('teacher_module.js');
    if (!window.AlloModules.createDocPipeline) loadBuilt('doc_pipeline_module.js');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    while (roots.length) {
      const { root, container } = roots.pop();
      act(() => root.unmount());
      container.remove();
    }
  });

  it('Teacher Dashboard integrity flags, class rollups, triage bucketing, bulk portfolio CSS & review cards have full parity', () => {
    const H = window.AlloModules.TeacherAdventureWritingInternals || {};
    const sourceExcerpt = 'Photosynthesis converts solar energy, water, and carbon dioxide into glucose and oxygen inside plant chloroplasts during daytime.';

    const bsData = [{ kind: 'discussion', title: 'Round 1', openingQuestion: 'How do plants make food?', questionSets: [{ depth: 'literal', questions: ['What enters chloroplasts?'] }] }];
    const bsPrompts = H.auditActivity(bsData, {}).prompts;
    const bsResponses = {};
    if (bsPrompts[0]) bsResponses[bsPrompts[0].key] = 'idk';
    if (bsPrompts[1]) bsResponses[bsPrompts[1].key] = sourceExcerpt;

    const student = {
      id: 'stu-w63-1',
      studentNickname: 'Maya Lin',
      timestamp: '2026-12-05T12:00:00.000Z',
      socraticChatHistory: { messages: [{ role: 'user', text: 'Why?' }, { role: 'model', text: 'Think...' }, { role: 'user', text: 'Because...' }] },
      mathCheckResults: { m1: { 0: { status: 'incorrect', score: 0, capsApplied: ['form_mismatch_cap', 'non_effort_fast_path'], nonEffort: true } } },
      mathStudentAnswers: { m1: { 0: 'idk' } },
      history: [
        { id: 'm1', type: 'math', title: 'Fractions Lab', data: { problems: [{ question: '1/2 + 1/4', answer: '3/4' }] } },
        { id: 'cs1', type: 'concept-sort', title: 'Cell Sort', data: { categories: [{ id: 'c1', name: 'Plant' }], items: [{ id: 'i1', text: 'Chloroplast', categoryId: 'c1' }] } },
        { id: 'tl1', type: 'timeline', title: 'Cell Cycle', data: [{ id: 'e1', title: 'Interphase', date: 'Stage 1' }] },
        {
          id: 'bs1',
          type: 'brainstorm',
          title: 'Photosynthesis Seminar',
          sourceSnapshot: { text: sourceExcerpt },
          data: bsData,
        },
        { id: 'adv-authored', type: 'adventure', title: 'My River Story', data: { kind: 'student-story', storyText: 'I followed the watershed downstream past the cedar marsh and recorded water clarity at each bend.' } },
        { id: 'per-sum', type: 'persona-summary', title: 'Interview with Marie Curie', config: { personaName: 'Marie Curie' }, data: { summary: 'She explained how persistence and careful measurement led to isolating radium.' } },
      ],
      responses: {
        cs1: { reasoning: 'idk' },
        tl1: { reasoning: 'idk' },
        bs1: bsResponses,
      },
      gameCompletions: {
        conceptSortAttempt: [{ resourceId: 'cs1', score: 50, incorrectPlacements: [{ itemText: 'Chloroplast', placedCategoryLabel: 'Animal', correctCategoryLabel: 'Plant' }] }],
      },
    };

    // 1. Integrity flags pick up mathStudentAnswers + Concept Sort/Timeline/Brainstorm non-effort & verbatim copy
    const flags = H.collectStudentIntegrityFlags(student);
    expect(flags).toContain('Math form mismatch');
    expect(flags).toContain('Math non-effort');
    expect(flags).toContain('Concept Sort non-effort');
    expect(flags).toContain('Timeline non-effort');
    expect(flags).toContain('Brainstorm non-effort');
    expect(flags).toContain('Brainstorm verbatim copy');

    // 2. Class rollup counts Brainstorm verbatim copy AND keeps Math form mismatch / Math non-effort out of 'Math <70%'
    const agg = H.aggregateClassCrossTool([student]);
    expect(agg.verbatimCopyStudentCount).toBe(1);
    const reasonNames = agg.topReasons.map((r) => r.reason);
    expect(reasonNames).toContain('Math form mismatch');
    expect(reasonNames).toContain('Math non-effort');
    expect(reasonNames).toContain('Concept Sort non-effort');
    expect(reasonNames).toContain('Timeline non-effort');

    // 3. Class Triage HTML counts form mismatch & non-effort in Integrity Alerts
    const triageHtml = H.buildClassTriageSummaryHtml([student]);
    expect(triageHtml).toContain('Integrity Alerts');

    // 4. Bulk Master Portfolios HTML includes .integrity-flag CSS AND summarizes student-authored Adventure + persona-summary
    const bulkHtml = H.buildBulkMasterPortfoliosHtml([student]);
    expect(bulkHtml).toContain('.integrity-flag{');
    expect(bulkHtml).toContain('Student-Authored Adventure');
    expect(bulkHtml).toContain('Persona Interview Summary (Marie Curie)');
    expect(bulkHtml).toContain('Non-effort flagged');

    // 5. ConceptSortReviewCard renders m.itemText ('Chloroplast') instead of 'card'
    const csDom = mount(React.createElement(window.AlloModules.ConceptSortReviewCard, {
      item: student.history[1],
      studentName: student.studentNickname,
      studentId: student.id,
      studentResponses: student.responses,
      gameCompletions: student.gameCompletions,
    }));
    expect(csDom.textContent).toContain('Misplaced: Chloroplast');
    expect(csDom.textContent).not.toContain('Misplaced: card');

    // 6. ActivityReviewCard passes sourceText and renders both non-effort and verbatim copy badges
    const actDom = mount(React.createElement(window.AlloModules.ActivityReviewCard, {
      item: student.history[3],
      studentName: student.studentNickname,
      studentId: student.id,
      studentResponses: student.responses,
    }));
    expect(actDom.querySelector('[data-testid="teacher-activity-noneffort-badge"]')).toBeTruthy();
    expect(actDom.querySelector('[data-testid="teacher-activity-verbatim-badge"]')).toBeTruthy();
  });

  it('TeacherDashboard Student Detail renders student-authored Adventures & persona-summary, and CSV has no duplicate Anchor Charts and exports other Teacher Grade Overrides', () => {
    const Dashboard = window.AlloModules.TeacherDashboard;
    const student = {
      id: 'stu-w63-csv',
      studentNickname: 'Sam Rivera',
      timestamp: '2026-12-05T12:00:00.000Z',
      history: [
        { id: 'q1', type: 'quiz', title: 'Unit 1 Quiz', data: { questions: [{ options: ['A', 'B'], correctAnswer: 'A' }] } },
        { id: 'ac1', type: 'anchor-chart', title: 'Water Cycle Chart', data: {} },
        { id: 'gn1', type: 'guided-notes', title: 'Guided Notes: Runoff', data: { blanks: [{ before: 'Rain falls', answer: 'precipitation', studentAnswer: 'precipitation' }] } },
        { id: 'adv-offline', type: 'adventure', title: 'Offline River Log', data: { kind: 'offline-reflection', reflection: 'I connected evaporation and condensation to cloud formation.' } },
        { id: 'ps1', type: 'persona-summary', title: 'Galileo Summary', config: { personaName: 'Galileo' }, data: { summary: 'Galileo emphasized direct telescope observation.' } },
      ],
      responses: { q1: { 0: 0 } },
    };

    // Seed a teacher override for Quiz q1 in localStorage
    localStorage.setItem('allo_teacher_adv_overrides_v1', JSON.stringify([[`${student.id}:q1`, { score: '95%', note: 'Great reasoning' }]]));

    // 1. Detail view renders student-authored adventure & persona-summary cleanly (not '0 decisions recorded')
    const detailDom = mount(React.createElement(Dashboard, {
      onClose: () => {},
      dashboardData: [student],
      setDashboardData: () => {},
      addToast: () => {},
      selectedStudentId: student.id,
      setSelectedStudentId: () => {},
      dashboardView: 'detail',
      setDashboardView: () => {},
      generateResourceHTML: () => '',
      callGemini: async () => '',
    }));
    expect(detailDom.querySelector('[data-testid="teacher-adventure-authored-review"]')?.textContent).toContain('evaporation and condensation');
    expect(detailDom.querySelector('[data-testid="teacher-persona-summary-review"]')?.textContent).toContain('Galileo emphasized');

    // 2. List view CSV export has NO duplicate 'Anchor Charts', includes 'Other Teacher Grade Overrides', and includes newer studio columns
    const listDom = mount(React.createElement(Dashboard, {
      onClose: () => {},
      dashboardData: [student],
      setDashboardData: () => {},
      addToast: () => {},
      selectedStudentId: null,
      setSelectedStudentId: () => {},
      dashboardView: 'list',
      setDashboardView: () => {},
      generateResourceHTML: () => '',
      callGemini: async () => '',
    }));
    const btn = listDom.querySelector('[data-help-key="dashboard_export_csv_btn"]');
    const blobs = [];
    const RealBlob = window.Blob;
    vi.spyOn(window, 'Blob').mockImplementation(function (parts, opts) {
      blobs.push(Array.isArray(parts) ? parts.join('') : String(parts));
      return new RealBlob(parts, opts);
    });
    const realCreate = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      const el = realCreate(tag);
      if (String(tag).toLowerCase() === 'a') Object.defineProperty(el, 'click', { value: () => {}, writable: true });
      return el;
    });
    act(() => { btn.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    const csv = blobs[blobs.length - 1] || '';
    const [headerLine, rowLine] = csv.split(/\r?\n/);
    const headers = headerLine.split(',').map((h) => h.replace(/^"|"$/g, '').trim());
    const anchorCols = headers.filter((h) => h.toLowerCase() === 'anchor charts');
    expect(anchorCols.length).toBe(1);
    expect(headers).toContain('Other Teacher Grade Overrides');
    expect(headers).toContain('Applied Challenges');
    expect(headers).toContain('Story Forge');
    expect(headers).toContain('Word Sounds');
    expect(rowLine).toContain('Unit 1 Quiz (quiz): 95%');
  });

  it('LearnerProgressView renders safely without t(), shows dynamic studio breakdown tiles, guards NaN accuracy, filters practiceOnly todayWords, and hides 0% Word Sounds bars in HTML report', () => {
    const LPV = window.AlloModules.LearnerProgressView;
    const todayIso = new Date().toISOString();
    const dom = mount(React.createElement(LPV, {
      globalPoints: 250,
      globalLevel: 3,
      globalProgress: 50,
      history: [
        { id: 'n1', type: 'note-taking', title: 'Cornell Notes' },
        { id: 'd1', type: 'dbq', title: 'Industrialization DBQ' },
        { id: 'm1', type: 'math', title: 'Linear Functions' },
      ],
      wordSoundsHistory: [
        { word: 'cat', correct: true, practiceOnly: true, activity: 'letter_tracing', timestamp: todayIso },
      ],
      phonemeMastery: {
        sh: { total: 3, accuracy: undefined },
      },
      pointHistory: [{ id: 'p1', activity: 'DBQ Draft', points: 40, timestamp: todayIso }],
      isIndependentMode: true,
      // intentionally omit `t` to prove crash guard
    }));

    // Dynamic studio breakdown tiles appear alongside base tiles
    const breakdown = dom.querySelector('[data-testid="learner-progress-activity-breakdown"]');
    expect(breakdown.textContent).toContain('Notebooks');
    expect(breakdown.textContent).toContain('DBQs');
    expect(breakdown.textContent).toContain('STEAM Lab');

    // No NaN% rendered for malformed phoneme accuracy
    expect(dom.textContent).not.toContain('NaN%');

    // Today's Words filters out letter_tracing / practiceOnly instead of showing 1/1 graded
    expect(dom.querySelector('[data-testid="learner-progress-today-words"]')?.textContent).toContain('1 traced');

    // HTML report omits 0% Word Sounds Accuracy / Right First Try bars when wsGradedTotal === 0
    const dlBtn = dom.querySelector('[data-testid="learner-progress-download-html"]');
    const blobs = [];
    const RealBlob = window.Blob;
    vi.spyOn(window, 'Blob').mockImplementation(function (parts, opts) {
      blobs.push(Array.isArray(parts) ? parts.join('') : String(parts));
      return new RealBlob(parts, opts);
    });
    const realCreate = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      const el = realCreate(tag);
      if (String(tag).toLowerCase() === 'a') Object.defineProperty(el, 'click', { value: () => {}, writable: true });
      return el;
    });
    act(() => { dlBtn.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    const reportHtml = blobs[blobs.length - 1] || '';
    expect(reportHtml).not.toContain('Word Sounds Accuracy');
    expect(reportHtml).not.toContain('Right First Try');
    expect(reportHtml).toContain('DBQs');
  });

  it('Document Pipeline, Export Handlers & Document Builder support standalone guided-notes, word-sounds, StoryForge/Persona-Summary HTML, and Brainstorm NotebookLM Markdown', () => {
    const createPipeline = window.AlloModules.createDocPipeline;
    expect(createPipeline.interactiveObjectProfileFor({ type: 'guided-notes' }).canExportHtml).toBe(true);
    expect(createPipeline.interactiveObjectProfileFor({ type: 'word-sounds' }).canExportHtml).toBe(true);

    const pipe = createPipeline({
      t: (k) => k,
      exportConfig: { includeNoteTaking: true, includeWordSounds: true, audience: 'student' },
    });

    const gnItem = {
      id: 'gn-standalone',
      type: 'guided-notes',
      title: 'Guided Notes: Photosynthesis',
      data: { blanks: [{ before: 'Plants convert sunlight into', answer: 'glucose', after: 'inside chloroplasts.' }] },
    };
    const packHtml = pipe.generateFullPackHTML([gnItem], 'Photosynthesis', false, {}, { includeNoteTaking: true, audience: 'student' });
    expect(packHtml).toContain('Plants convert sunlight into');

    const pipeCfg = { fontId: 'theme', includeNoteTaking: true, includeWordSounds: true, audience: 'teacher' };
    const authoredAdvHtml = pipe.generateResourceHTML({
      id: 'adv-s',
      type: 'adventure',
      title: 'Canyon Trek',
      data: { kind: 'student-story', storyText: 'We mapped sediment layers across the canyon wall.' },
    }, true, {}, pipeCfg);
    expect(authoredAdvHtml).toContain('We mapped sediment layers');
    expect(authoredAdvHtml).not.toContain('0 decisions recorded');

    const personaSummaryHtml = pipe.generateResourceHTML({
      id: 'ps-s',
      type: 'persona-summary',
      title: 'Rosalind Franklin Summary',
      config: { personaName: 'Rosalind Franklin' },
      data: { summary: 'X-ray diffraction revealed the helical structure of DNA.' },
    }, true, {}, pipeCfg);
    expect(personaSummaryHtml).toContain('X-ray diffraction revealed');

    const sfHtml = pipe.generateResourceHTML({
      id: 'sf-s',
      type: 'storyforge-submission',
      title: 'Orbit Rescue',
      data: { text: 'Captain Vega adjusted the solar array before the eclipse.' },
    }, true, {}, pipeCfg);
    expect(sfHtml).toContain('Captain Vega adjusted the solar array');

    // Source/built module parity assertions for export_module.js & view_export_preview_module.js
    const exportMod = readFileSync(resolve(ROOT, 'export_module.js'), 'utf8');
    expect(exportMod).toMatch(/['"]guided-notes['"]\s*:\s*['"]includeNoteTaking['"]/);
    expect(exportMod).toMatch(/type\s*===\s*['"]note-taking['"]\s*\|\|\s*type\s*===\s*['"]guided-notes['"]/);

    const vepMod = readFileSync(resolve(ROOT, 'view_export_preview_module.js'), 'utf8');
    expect(vepMod).toMatch(/item\.type\s*===\s*['"]guided-notes['"]\s*\?\s*['"]note-taking['"]/);
    expect(vepMod).toMatch(/ty\s*===\s*['"]brainstorm['"]\s*&&\s*Array\.isArray\(d\)/);
    expect(vepMod).toContain('socratic_export_in_tool');
  });
});
