import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const read = (f) => fs.readFileSync(path.resolve(process.cwd(), f), 'utf8');

describe('Round 46: Wave 9 DefinitionDetective Dark Mode, organizer 320px RTL reflow, LessonPlan fallback labels, and SubmissionInbox Escape guards', () => {
  it('fixes Dark Mode specificity on game headers and DefinitionDetectiveGame surfaces, plus 320px RTL reflow on CauseEffectSortGame and TChartSortGame', () => {
    const src = read('games_source.jsx');
    expect(src).toContain('[data-reading-theme="dark"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-game-header="true"][class]');
    expect(src).toContain(':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [aria-labelledby="definition-detective-title"] > div{color-scheme:dark;background-color:#0f172a !important;');
    expect(src).toContain('data-organizer-game="cause-effect" className={`fixed inset-0 z-[200] bg-slate-50 flex flex-col overflow-x-hidden');
    expect(src).toContain('data-organizer-game="tchart" className={`fixed inset-0 z-[200] bg-slate-50 flex flex-col overflow-x-hidden');
    expect(src).toContain('className="flex flex-wrap justify-between items-center gap-2 mb-2"');
  });

  it('provides non-empty fallback labels for LessonPlanView progression CTA and close controls', () => {
    const src = read('view_lesson_plan_source.jsx');
    expect(src).toContain("{t('progression.title') || 'Learning Progression'}");
    expect(src).toContain("(t('progression.analyzing_btn') || 'Analyzing learning progression…')");
    expect(src).toContain("(t('progression.analyze_btn') || 'Analyze Learning Progression')");
    expect(src).toContain("aria-label={t('common.close') || 'Close'}");
  });

  it('guards SubmissionInbox Escape handlers against Reading Settings and open select menus', () => {
    const src = read('view_submission_inbox_source.jsx');
    expect(src).toContain("document.querySelector('[data-allo-reading-settings]')");
    expect(src).toContain("event.target.matches('select:open')");
  });
});
