import { describe, it, expect, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = path.resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(path.resolve(MODULES_DIR, 'react'));

const ROOT = process.cwd();

function loadModuleIntoSandbox(relPaths) {
  const noopIcon = (props) => React.createElement('span', { className: props?.className || '' });
  const iconsProxy = new Proxy({}, { get: () => noopIcon });
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    RegExp,
    Error,
    Promise,
    Set,
    Map,
    WeakMap,
    URL,
    Blob,
    setTimeout,
    clearTimeout,
    React,
    AlloIcons: iconsProxy,
    lucideReact: iconsProxy,
    AlloModules: {},
    localStorage: {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {}
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);
  for (const rel of relPaths) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  }
  return sandbox.AlloModules;
}

describe('Wave 54 — Math Studio Grading Rigor, CSV/Portfolio Integrity Exports & 50-Item Calibration', () => {
  it('catches expanded non-effort filler in Math Studio without blocking numbers or non-Latin multilingual answers', () => {
    const { MathHelpers } = loadModuleIntoSandbox(['math_helpers_module.js']);

    expect(MathHelpers.isNonEffortMathWork('okay')).toBe(true);
    expect(MathHelpers.isNonEffortMathWork('good')).toBe(true);
    expect(MathHelpers.isNonEffortMathWork('testing')).toBe(true);
    expect(MathHelpers.isNonEffortMathWork('aaaaa')).toBe(true);
    expect(MathHelpers.isNonEffortMathWork('n/a')).toBe(true);

    // Numeric & non-Latin multilingual answers remain protected
    expect(MathHelpers.isNonEffortMathWork('4')).toBe(false);
    expect(MathHelpers.isNonEffortMathWork('0')).toBe(false);
    expect(MathHelpers.isNonEffortMathWork('-3/4')).toBe(false);
    expect(MathHelpers.isNonEffortMathWork('اربعة')).toBe(false);
  });

  it('deterministically caps lenient AI math verdicts on form-mismatch problems and injects SEPARATE SCORE FROM TONE + standards', async () => {
    const { MathHelpers } = loadModuleIntoSandbox(['math_helpers_module.js']);
    const prompts = [];
    let results = {};
    const scoreUpdates = [];

    const deps = {
      gradeLevel: '5th Grade',
      standardsInput: 'CCSS.MATH.CONTENT.4.NF.A.1',
      mathCheckResults: results,
      mathHintData: {},
      setMathCheckResults: (u) => {
        results = typeof u === 'function' ? u(results) : u;
        deps.mathCheckResults = results;
      },
      addToast: vi.fn(),
      t: () => '',
      warnLog: vi.fn(),
      handleScoreUpdate: (...args) => scoreUpdates.push(args),
      callGemini: async (prompt) => {
        prompts.push(prompt);
        // Intentionally lenient mock LLM awarding 100/correct despite unsimplified fraction
        return JSON.stringify({
          verdict: 'correct',
          score: 100,
          feedback: 'Nice equivalent fraction!'
        });
      }
    };

    await MathHelpers.handleCheckMathWork(
      'math-form-lock-1',
      0,
      'Simplify the fraction 4/8 to lowest terms.',
      '1/2',
      [],
      '4/8',
      deps
    );

    expect(prompts).toHaveLength(1);
    expect(prompts[0]).toContain('SEPARATE SCORE FROM TONE');
    expect(prompts[0]).toContain('FORM REQUIREMENT');
    expect(prompts[0]).toContain('CCSS.MATH.CONTENT.4.NF.A.1');
    expect(prompts[0]).toContain('5th Grade');

    const res = results['math-form-lock-1'][0];
    expect(res.verdict).toBe('partial');
    expect(res.score).toBe(65);
    expect(res.capsApplied).toContain('form_mismatch_cap');
    expect(res.feedback).toMatch(/requested form|simplified/i);

    // Non-effort filler short-circuits with 0 AI calls & 0 XP
    await MathHelpers.handleCheckMathWork('math-form-lock-1', 1, 'Solve 2x = 8', '4', [], 'whatever', deps);
    expect(prompts).toHaveLength(1);
    expect(results['math-form-lock-1'][1]).toMatchObject({ verdict: 'incorrect', score: 0, nonEffort: true, xpEarned: 0 });
  });

  it('collects cross-studio integrity flags for CSV Gradebook and Student Master Portfolio HTML exports', () => {
    const mods = loadModuleIntoSandbox(['socratic_rigor_module.js', 'persona_rigor_module.js', 'adventure_rubric_module.js', 'teacher_module.js']);
    const Internals = mods.TeacherAdventureWritingInternals;

    const flaggedStudent = {
      id: 'stu-w54',
      studentNickname: 'Alex',
      history: [
        {
          id: 'soc-1',
          type: 'socratic-checkin',
          title: 'Socratic Check-In: Wetlands',
          config: {
            kind: 'teach-back',
            score: 52,
            verbatimCopyWarning: true,
            capsApplied: ['verbatim_source_copy_cap'],
            evidenceCheck: { hasGroundedEvidence: false, outOfRangeParagraphs: [19] }
          }
        },
        {
          id: 'per-1',
          type: 'persona-reflection',
          title: 'Reflection: Ada Lovelace',
          config: {
            score: 48,
            rubric: {
              score: 48,
              verbatimCopyWarning: true,
              capsApplied: ['verbatim_source_copy_cap'],
              evidenceCheck: { hasGroundedEvidence: false, outOfRangeParagraphs: [42] }
            }
          }
        },
        {
          id: 'ac-1',
          type: 'applied-challenge',
          title: 'Flood Plan',
          data: {
            workspace: { workingQuestion: 'How to stop floods?', response: 'Copied passage...' },
            feedback: { status: 'developing', verbatimCopyWarning: true, capsApplied: ['verbatim_source_copy_cap'] }
          }
        }
      ],
      responses: {}
    };

    const flags = Internals.collectStudentIntegrityFlags(flaggedStudent);
    expect(flags).toContain('Socratic verbatim copy');
    expect(flags).toContain('Socratic bad ¶');
    expect(flags).toContain('Persona verbatim copy');
    expect(flags).toContain('Persona bad ¶');
    expect(flags).toContain('Applied Challenge verbatim copy');

    // Master Portfolio HTML renders the dedicated Integrity & Originality Alerts callout and enriched item summaries
    const portfolioHtml = Internals.buildStudentMasterPortfolioHtml(flaggedStudent);
    expect(portfolioHtml).toContain('Grading Integrity &amp; Originality Alerts:');
    expect(portfolioHtml).toContain('Socratic verbatim copy');
    expect(portfolioHtml).toContain('AI Status: developing');
    expect(portfolioHtml).toContain('52/100');
    expect(portfolioHtml).toContain('48/100');

    // Clean student has empty flags and no integrity alert box
    const cleanStudent = { id: 'stu-clean', studentNickname: 'Sam', history: [], responses: {} };
    expect(Internals.collectStudentIntegrityFlags(cleanStudent)).toEqual([]);
    expect(Internals.buildStudentMasterPortfolioHtml(cleanStudent)).not.toContain('Grading Integrity &amp; Originality Alerts:');

    // CSV Gradebook source pins the new Integrity & Originality Flags column
    const teacherSrc = fs.readFileSync(path.join(ROOT, 'teacher_source.jsx'), 'utf8');
    expect(teacherSrc).toContain("'Integrity & Originality Flags'");
    expect(teacherSrc).toContain('integrityFlagsCsv');
  });

  it('passes all 50 offline calibration benchmark items across 11 K-12 surfaces including Math Studio', () => {
    const out = execFileSync(process.execPath, [
      path.join(ROOT, 'dev-tools', 'grade_calibration_benchmark.cjs'),
      '--offline',
      '--json'
    ], { encoding: 'utf8' });
    const parsed = JSON.parse(out.slice(indexOfOrThrow(out, '{')));
    expect(parsed.summary.itemCount).toBeGreaterThanOrEqual(50);
    expect(parsed.summary.deterministicPassed).toBe(parsed.summary.deterministicTotal);
    const mathRows = parsed.rows.filter((r) => r.surface === 'math_work');
    expect(mathRows).toHaveLength(4);
    expect(mathRows.every((r) => r.deterministicFailures.length === 0)).toBe(true);
  });
});
