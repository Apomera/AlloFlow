import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require2(resolve(MODULES_DIR, 'react-dom/client'));
const act = React.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let NoteTakingView;
let NoteTakingHelpers;
let NotebookReviewCard;
let MathWorkReviewCard;
let TeacherHelpers;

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
  if (!window.URL.createObjectURL) window.URL.createObjectURL = () => 'blob:wave55';
  if (!window.URL.revokeObjectURL) window.URL.revokeObjectURL = () => {};

  new Function(readFileSync(resolve(process.cwd(), 'note_taking_templates_module.js'), 'utf8'))();
  NoteTakingView = window.AlloModules.NoteTakingView;
  NoteTakingHelpers = window.AlloModules.NoteTakingHelpers;

  new Function(readFileSync(resolve(process.cwd(), 'teacher_module.js'), 'utf8'))();
  NotebookReviewCard = window.AlloModules.NotebookReviewCard;
  MathWorkReviewCard = window.AlloModules.MathWorkReviewCard;
  TeacherHelpers = window.AlloModules.TeacherAdventureWritingInternals;
});

afterEach(async () => {
  vi.restoreAllMocks();
  while (mountedRoots.length) {
    const { root, container } = mountedRoots.pop();
    await act(async () => root.unmount());
    container.remove();
  }
});

const PHOTOSYNTHESIS_SRC = 'Chloroplasts inside plant leaves capture sunlight energy to convert carbon dioxide and water into glucose molecules and oxygen gas during photosynthesis.';

describe('Wave 55A: Note-Taking Templates Pass-0 Non-Effort, Copy Overlap & XP Rigor', () => {
  it('blocks filler/mash notes at Pass-0 even when teacher cues are pre-seeded, while preserving ELL/numeric lab data', () => {
    const fillerCornell = {
      templateType: 'cornell-notes',
      title: 'Photosynthesis',
      cues: [{ text: 'Where does photosynthesis occur?' }, { text: 'What are the products?' }],
      notes: [{ text: 'idk' }, { text: 'asdf' }],
      summary: ''
    };
    const rFiller = NoteTakingHelpers.checkTemplateReadyForFeedback('cornell-notes', fillerCornell);
    expect(rFiller).toEqual({ ok: false, reason: 'non_effort' });

    expect(NoteTakingHelpers.isNonEffort('???')).toBe(true);
    expect(NoteTakingHelpers.isNonEffort('i dont know')).toBe(true);
    expect(NoteTakingHelpers.isNonEffort('aaaaaaa')).toBe(true);
    expect(NoteTakingHelpers.isNonEffort('bcdfghjk pqrstvwx')).toBe(true);
    expect(NoteTakingHelpers.isNonEffort('😂😂😂')).toBe(true);
    expect(NoteTakingHelpers.isNonEffort('植物利用阳光制造葡萄糖')).toBe(false);
    expect(NoteTakingHelpers.isNonEffort('التمثيل الضوئي يصنع الجلوكوز')).toBe(false);
    expect(NoteTakingHelpers.isNonEffort('25 mL at 20 C')).toBe(false);
    expect(NoteTakingHelpers.isNonEffort('DNA RNA ATP')).toBe(false);
  });

  it('exempts Double-Entry Journal quote column from copy detection while catching unquoted response copying', () => {
    const legitDoubleEntry = {
      templateType: 'double-entry',
      entries: [
        {
          quote: PHOTOSYNTHESIS_SRC,
          response: 'Leaves act like solar panels because they trap light energy inside chemical sugar bonds.'
        }
      ]
    };
    const legitOverlap = NoteTakingHelpers.detectCopyOverlap('double-entry', legitDoubleEntry, PHOTOSYNTHESIS_SRC);
    expect(legitOverlap.isExcessiveCopy).toBe(false);

    const copiedDoubleEntry = {
      templateType: 'double-entry',
      entries: [
        {
          quote: 'Chloroplasts capture sunlight energy',
          response: PHOTOSYNTHESIS_SRC
        }
      ]
    };
    const copiedOverlap = NoteTakingHelpers.detectCopyOverlap('double-entry', copiedDoubleEntry, PHOTOSYNTHESIS_SRC);
    expect(copiedOverlap.isExcessiveCopy).toBe(true);
  });

  it('caps quality <= 4, alignment <= 1, and withholds first-time +5 XP on unquoted verbatim copy + out-of-range [¶99]', () => {
    const copiedCornell = {
      templateType: 'cornell-notes',
      title: 'Photosynthesis',
      cues: [{ text: 'Process' }],
      notes: [
        { text: PHOTOSYNTHESIS_SRC },
        { text: 'More details are in [¶99].' }
      ],
      summary: ''
    };
    const inflatedRaw = {
      strength: 'You wrote detailed notes.',
      growthNudge: 'Add a diagram.',
      rubric: { completion: 3, quality: 15, alignment: 5 }
    };
    const locked = NoteTakingHelpers.lockNotesFeedback(inflatedRaw, {
      templateType: 'cornell-notes',
      data: copiedCornell,
      sourceText: PHOTOSYNTHESIS_SRC
    });
    expect(locked.verbatimCopyWarning).toBe(true);
    expect(locked.rubric.quality).toBe(4);
    expect(locked.rubric.alignment).toBe(1);
    expect(locked.grounding.outOfRangeParagraphs).toEqual([99]);
    expect(locked.grounding.hasGroundedEvidence).toBe(false);
    expect(locked.capsApplied).toEqual(expect.arrayContaining(['verbatim_source_copy_cap', 'out_of_range_citation_cap']));
    expect(locked.growthNudge).toMatch(/own words/i);

    const xpVerbatim = NoteTakingHelpers.calculateNotesXPScore(locked.rubric, true, { verbatimCopyWarning: true });
    expect(xpVerbatim).toBe(8); // 3 + 4 + 1 + 0 (firstTime bonus withheld)
    expect(NoteTakingHelpers.calculateNotesXPScore({ completion: 0, quality: 0, alignment: 0 }, true)).toBe(0);
    // Preserve non-zero alignment + firstTime compatibility (main24_studios_followup contract)
    expect(NoteTakingHelpers.calculateNotesXPScore({ completion: 0, quality: 0, alignment: 5 }, true)).toBe(10);
  });

  it('includes SEPARATE SCORE FROM TONE in prompt and enforces Pass-0 + integrity UI notice in live NoteTakingView', async () => {
    const prompt = NoteTakingHelpers.buildNotesFeedbackPrompt('cornell-notes', {
      templateType: 'cornell-notes',
      notes: [{ text: 'Plants use light to make glucose.' }, { text: 'Oxygen is released.' }]
    }, PHOTOSYNTHESIS_SRC);
    expect(prompt).toContain('SEPARATE SCORE FROM TONE');
    expect(prompt).toContain('UDL CONVENTIONS POLICY');

    // Live Pass-0 check: non-effort Cornell notes skip callGemini and toast guidance
    const callGemini = vi.fn();
    const addToast = vi.fn();
    const host1 = mountEl(React.createElement(NoteTakingView, {
      generatedContent: {
        id: 'nt-filler',
        type: 'note-taking',
        data: {
          templateType: 'cornell-notes',
          title: 'Photosynthesis',
          cues: [{ text: 'Seeded cue 1' }, { text: 'Seeded cue 2' }],
          notes: [{ text: 'idk' }, { text: 'asdf' }]
        }
      },
      inputText: PHOTOSYNTHESIS_SRC,
      isTeacherMode: false,
      allowRuntimeAi: true,
      callGemini,
      handleNoteUpdate: vi.fn(),
      handleScoreUpdate: vi.fn(),
      addToast,
      t: () => ''
    }));
    await act(async () => {
      host1.querySelector('[data-help-key="notes_feedback_button"]').click();
    });
    expect(callGemini).not.toHaveBeenCalled();
    expect(addToast).toHaveBeenCalledWith(expect.stringMatching(/own words/i), 'info');

    // Live integrity notice renders when saved feedback carries verbatimCopyWarning & outOfRangeParagraphs
    const host2 = mountEl(React.createElement(NoteTakingView, {
      generatedContent: {
        id: 'nt-flagged',
        type: 'note-taking',
        data: {
          templateType: 'cornell-notes',
          title: 'Photosynthesis',
          notes: [{ text: PHOTOSYNTHESIS_SRC }, { text: 'See [¶99].' }],
          feedback: {
            strength: 'You engaged with the photosynthesis topic.',
            growthNudge: 'Try summarizing in your own words.',
            verbatimCopyWarning: true,
            capsApplied: ['verbatim_source_copy_cap', 'out_of_range_citation_cap'],
            grounding: {
              hasGroundedEvidence: false,
              citedParagraphs: [],
              outOfRangeParagraphs: [99],
              verbatimCopyWarning: true
            },
            rubric: { completion: 3, quality: 4, alignment: 1 }
          }
        }
      },
      inputText: PHOTOSYNTHESIS_SRC,
      isTeacherMode: false,
      allowRuntimeAi: false,
      handleNoteUpdate: vi.fn(),
      t: () => ''
    }));
    const notice = host2.querySelector('[data-testid="notes-feedback-integrity-notice"]');
    expect(notice).not.toBeNull();
    expect(notice.textContent).toContain('Originality check');
    expect(notice.textContent).toContain('¶99');
    expect(host2.querySelector('[data-notes-grounding-badge]')).toBeNull();
  });
});

describe('Wave 55B: Teacher Dashboard Notebook & Math Card Integrity Flags and Rollups', () => {
  it('renders NotebookReviewCard verbatim copy, out-of-range ¶, caps badges and integrity callout + HTML notice', () => {
    const blobs = [];
    const RealBlob = window.Blob;
    vi.spyOn(window, 'Blob').mockImplementation(function (parts, opts) {
      blobs.push(Array.isArray(parts) ? parts.join('') : String(parts));
      return new RealBlob(parts, opts);
    });

    const nbItem = {
      id: 'nb-flag-1',
      type: 'note-taking',
      title: 'Photosynthesis Cornell',
      data: {
        templateType: 'cornell-notes',
        cues: [{ text: 'Process' }],
        notes: [{ text: PHOTOSYNTHESIS_SRC }],
        summary: 'Summary text.',
        feedback: {
          strength: 'Captured topic.',
          growthNudge: 'Use your own words.',
          verbatimCopyWarning: true,
          capsApplied: ['verbatim_source_copy_cap', 'out_of_range_citation_cap'],
          grounding: { outOfRangeParagraphs: [99], verbatimCopyWarning: true },
          rubric: { completion: 3, quality: 4, alignment: 1 }
        }
      }
    };

    const container = mountEl(React.createElement(NotebookReviewCard, {
      item: nbItem,
      studentName: 'Jordan',
      studentId: 'stu-jordan',
      teacherOverride: null,
      onSaveOverride: vi.fn(),
      addToast: vi.fn()
    }));

    expect(container.querySelector('[data-testid="teacher-notebook-verbatim-badge"]')?.textContent).toContain('Verbatim copy');
    expect(container.querySelector('[data-testid="teacher-notebook-badcite-badge"]')?.textContent).toContain('¶99');
    expect(container.querySelector('[data-testid="teacher-notebook-caps-badge"]')?.textContent).toContain('Caps: 2');
    const callout = container.querySelector('[data-testid="teacher-notebook-integrity-callout"]');
    expect(callout).not.toBeNull();
    expect(callout.textContent).toContain('verbatim_source_copy_cap');
    expect(callout.textContent).toContain('¶99');

    act(() => {
      container.querySelector('[data-testid="teacher-notebook-export-html"]').click();
    });
    expect(blobs[0]).toContain('Originality &amp; Citation Notice');
    expect(blobs[0]).toContain('¶99');
  });

  it('renders MathWorkReviewCard form_mismatch_cap and nonEffort summary & per-row badges', () => {
    const mathItem = {
      id: 'math-flag-1',
      type: 'math',
      title: 'Fractions & Algebra',
      data: {
        problems: [
          { title: 'Simplify 4/8', question: 'Simplify 4/8 to lowest terms.', answer: '1/2' },
          { title: 'Solve 3x + 5 = 20', question: 'Solve for x.', answer: '5' }
        ]
      }
    };

    const container = mountEl(React.createElement(MathWorkReviewCard, {
      item: mathItem,
      studentName: 'Alex',
      studentId: 'stu-alex',
      studentResponses: { 'math-flag-1': { 0: '4/8', 1: 'okay' } },
      mathCheckResults: {
        'math-flag-1': {
          0: { checked: true, verdict: 'partial', score: 65, feedback: 'Reduce to lowest terms.', capsApplied: ['form_mismatch_cap'] },
          1: { checked: true, verdict: 'incorrect', score: 0, feedback: 'Show your math steps.', nonEffort: true, capsApplied: ['non_effort_fast_path'] }
        }
      },
      mathHintData: {},
      mathAnswers: {},
      teacherOverride: null,
      onSaveOverride: vi.fn(),
      addToast: vi.fn()
    }));

    expect(container.querySelector('[data-testid="teacher-math-form-mismatch-badge"]')?.textContent).toContain('Form mismatch: 1');
    expect(container.querySelector('[data-testid="teacher-math-noneffort-badge"]')?.textContent).toContain('Non-effort: 1');
    expect(container.querySelector('[data-testid="teacher-math-row-form-mismatch-0"]')?.textContent).toContain('Form mismatch');
    expect(container.querySelector('[data-testid="teacher-math-row-noneffort-1"]')?.textContent).toContain('Non-effort');
  });

  it('rolls Notebook and Math integrity flags into support triage, student integrity flags, and class mastery counts', () => {
    const flaggedStudent = {
      id: 'stu-nb-math',
      studentNickname: 'Casey',
      history: [
        {
          id: 'nb-1',
          type: 'note-taking',
          title: 'Cells Cornell',
          data: {
            templateType: 'cornell-notes',
            notes: [{ text: PHOTOSYNTHESIS_SRC }],
            summary: 'Copied summary.',
            feedback: {
              verbatimCopyWarning: true,
              capsApplied: ['verbatim_source_copy_cap', 'out_of_range_citation_cap'],
              grounding: { outOfRangeParagraphs: [12], verbatimCopyWarning: true }
            }
          }
        },
        {
          id: 'math-1',
          type: 'math',
          title: 'Fractions',
          data: { problems: [{ title: 'P1', question: 'Simplify 4/8', answer: '1/2' }] }
        }
      ],
      responses: { 'math-1': { 0: '4/8' } },
      mathCheckResults: {
        'math-1': {
          0: { checked: true, verdict: 'partial', score: 65, capsApplied: ['form_mismatch_cap'] }
        }
      }
    };
    const cleanStudent = {
      id: 'stu-clean',
      studentNickname: 'Devon',
      history: [
        {
          id: 'nb-2',
          type: 'note-taking',
          title: 'Cells Cornell',
          data: {
            templateType: 'cornell-notes',
            notes: [{ text: 'Chloroplasts turn sunlight into sugar.' }],
            summary: 'Plants store solar energy as glucose.'
          }
        }
      ],
      responses: {}
    };

    const triage = TeacherHelpers.buildSupportTriage([flaggedStudent, cleanStudent]);
    expect(triage.flagged).toHaveLength(1);
    expect(triage.flagged[0].reasons).toContain('Notebook verbatim copy');
    expect(triage.flagged[0].reasons).toContain('Notebook bad ¶');

    const flags = TeacherHelpers.collectStudentIntegrityFlags(flaggedStudent);
    expect(flags).toEqual(expect.arrayContaining(['Notebook verbatim copy', 'Notebook bad ¶', 'Math form mismatch']));
    expect(TeacherHelpers.collectStudentIntegrityFlags(cleanStudent)).toEqual([]);

    const summary = TeacherHelpers.aggregateClassCrossTool([flaggedStudent, cleanStudent]);
    expect(summary.verbatimCopyStudentCount).toBe(1);
    expect(summary.outOfRangeCitationStudentCount).toBe(1);
  });
});

describe('Wave 55C: 54-Item, 12-Surface Grading Calibration Benchmark', () => {
  it('passes all deterministic checks across all 54 items including note_taking', () => {
    const out = execFileSync(process.execPath, [resolve(process.cwd(), 'dev-tools/grade_calibration_benchmark.cjs'), '--offline', '--json'], {
      encoding: 'utf8'
    });
    const parsed = JSON.parse(out);
    expect(parsed.summary.itemCount).toBeGreaterThanOrEqual(54);
    expect(parsed.summary.deterministicPassed).toBe(parsed.summary.deterministicTotal);
    const noteRows = parsed.rows.filter(r => r.surface === 'note_taking');
    expect(noteRows).toHaveLength(4);
    noteRows.forEach(r => {
      expect(r.deterministicFailures).toEqual([]);
      expect(r.predictedBand).toBe(r.teacherBand);
    });
  });
});
