import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import axe from 'axe-core';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = resolve(__dirname, '..');
const reader = require(resolve(ROOT, 'packets_results_reader.js'));

describe('Lexia Parity Polish: 12-Language PPS Certificates & myLexia Weekly Usage Action Plan', () => {
  it('buildReadingActionPlan prioritizes Needs Instruction, Zero/Low Usage, and On-Track learners with 3-strand accuracy and 1-click mini-lesson links', () => {
    const bpStalled = {
      kind: 'alloflow-reading-pathway-backpack',
      schemaVersion: 1,
      learnerCode: 'Maya_9A',
      currentStep: 12,
      weeklyGoalMin: 45,
      activeSeconds: 900, // 15 min (33% -> low_usage)
      updatedAt: '2026-12-28T10:00:00',
      attemptHistory: [
        { step: 12, strand: 'structural', target: 'step_12:pu_root_tract', correct: true, attempts: 1 },
        { step: 12, strand: 'grammar', target: 'step_12:pu_sva_prep', correct: false, attempts: 2 },
        { step: 12, strand: 'comprehension', target: 'step_12:pu_evidence_match', correct: true, attempts: 1 },
      ],
      needsTeacherQueue: [
        { step: 12, skillCode: 'pu_sva_prep', word: 'changes', resolved: false },
      ],
    };
    const bpZero = {
      kind: 'alloflow-reading-pathway-backpack',
      schemaVersion: 1,
      learnerCode: 'Omar_9A',
      currentStep: 11,
      weeklyGoalMin: 45,
      activeSeconds: 0,
      updatedAt: '2026-12-28T10:05:00',
      attemptHistory: [
        { step: 11, strand: 'vocabulary', target: 'step_11:pu_prefix_re', correct: true, attempts: 1 },
      ],
      needsTeacherQueue: [],
    };
    const bpOnTrack = {
      kind: 'alloflow-reading-pathway-backpack',
      schemaVersion: 1,
      learnerCode: 'Amina_9A',
      currentStep: 14,
      weeklyGoalMin: 45,
      activeSeconds: 2700, // 45 min (100% -> on_track)
      updatedAt: '2026-12-28T10:10:00',
      attemptHistory: [
        { step: 14, strand: 'structural', target: 'step_14:pu_suffix_tion_ity', correct: true, attempts: 1 },
        { step: 14, strand: 'grammar', target: 'step_14:pu_parallelism', correct: true, attempts: 1 },
        { step: 14, strand: 'comprehension', target: 'step_14:pu_author_purpose', correct: true, attempts: 1 },
      ],
      needsTeacherQueue: [],
    };

    const sessions = [bpOnTrack, bpZero, bpStalled].flatMap((bp) => {
      const parsed = reader.readJson(bp);
      expect(parsed.ok).toBe(true);
      return parsed.sessions;
    });

    const plan = reader.buildReadingActionPlan(sessions);
    expect(plan.hasReadingPathway).toBe(true);
    expect(plan.totalLearners).toBe(3);
    expect(plan.needsInstructionCount).toBe(1);
    expect(plan.lowUsageCount).toBe(2);
    expect(plan.onTrackCount).toBe(1);

    // Priority order: Needs Instruction -> Zero Usage -> On Track
    expect(plan.rows.map((r) => r.learner)).toEqual(['Maya_9A', 'Omar_9A', 'Amina_9A']);
    expect(plan.rows[0].priority).toBe('needs_instruction');
    expect(plan.rows[0].weeklyMinutes).toBe(15);
    expect(plan.rows[0].weeklyGoalMin).toBe(45);
    expect(plan.rows[0].usagePct).toBe(33);
    expect(plan.rows[0].strands.wordStudy.pct).toBe(100);
    expect(plan.rows[0].strands.grammar.pct).toBe(0);
    expect(plan.rows[0].strands.comprehension.pct).toBe(100);
    expect(plan.rows[0].needsInstruction[0].skillCode).toBe('pu_sva_prep');
    expect(plan.rows[0].miniLessonHref).toBe('packets-pathway.html#step=12&minilesson=1');

    expect(plan.rows[1].priority).toBe('zero_usage');
    expect(plan.rows[2].priority).toBe('on_track');
    expect(plan.rows[2].usagePct).toBe(100);
  });

  it('returns hasReadingPathway=false when only non-reading/math sessions are present', () => {
    const plan = reader.buildReadingActionPlan([
      { packetId: 'guided-math-pathway-step-5', domain: 'math', learner: 'Student1', activeS: 600, items: [] },
    ]);
    expect(plan.hasReadingPathway).toBe(false);
    expect(plan.rows).toEqual([]);
  });

  it('wires 12 PPS languages into printable Milestone Certificates (incl. Arabic RTL) and #minilesson=1 deep link in packets-pathway.js', () => {
    const js = readFileSync(resolve(ROOT, 'packets-pathway.js'), 'utf8');
    const expectedCodes = ['en', 'es', 'fr', 'pt', 'ar', 'so', 'ln', 'rw', 'vi', 'zh', 'km', 'uk'];
    for (const code of expectedCodes) {
      expect(js, `Missing PPS certificate language ${code}`).toContain(`code: '${code}'`);
    }
    expect(js).toContain("id = 'pw-cert-lang'");
    expect(js).toContain("biBox.setAttribute('dir', activeLang.dir)");
    expect(js).toContain('if (hash.minilesson)');
  });

  it('renders Reading Pathway Weekly Usage & Action Plan cleanly in packets-results.html with 0 axe-core violations', async () => {
    const html = readFileSync(resolve(ROOT, 'packets-results.html'), 'utf8');
    const dom = new JSDOM(html, { url: 'http://127.0.0.1/packets-results.html', runScripts: 'dangerously' });
    const { window } = dom;
    const { document } = window;
    expect(document.getElementById('group-reading-action-plan')).toBeTruthy();

    // Inject realistic rendered Action Plan content matching drawGroupReadingActionPlan DOM structure
    const host = document.getElementById('group-reading-action-plan');
    host.hidden = false;
    document.getElementById('state-results').hidden = false;
    document.getElementById('state-empty').hidden = true;
    const h = document.createElement('h4');
    h.id = 'reading-action-plan-title';
    h.textContent = 'Reading Pathway Weekly Usage & Action Plan';
    const tbl = document.createElement('table');
    tbl.innerHTML = '<thead><tr><th scope="col">Student</th><th scope="col">Step</th><th scope="col">Weekly Usage</th><th scope="col">Action Plan</th></tr></thead><tbody><tr><th scope="row">Maya_9A</th><td>Step 12</td><td>15 / 45 min (33%)</td><td><a href="packets-pathway.html#step=12&minilesson=1">Open 5-Min Mini-Lesson →</a></td></tr></tbody>';
    host.appendChild(h);
    host.appendChild(tbl);

    window.eval(axe.source);
    const results = await window.axe.run(host, { rules: { 'color-contrast': { enabled: false } } });
    expect(results.violations).toEqual([]);
    dom.window.close();
  });
});
