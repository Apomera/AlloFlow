import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const read = (f) => fs.readFileSync(path.resolve(process.cwd(), f), 'utf8');

describe('Round 41: Wave 4 ARIA/contrast fixes, dialog Escape/drag-out hardening, and core WCAG AA contrast sweep', () => {
  it('fixes MathFluency invalid div aria-expanded and Dark/HC/Light contrast defects', () => {
    const mf = read('math_fluency_module.js');
    expect(mf).not.toContain("className: 'mf-fluency-hero-controls', 'aria-expanded'");
    expect(mf).toContain("className: 'mf-fluency-hero-controls', style:");
    expect(mf).toContain("'data-mf-learner-bar': 'true'");
    expect(mf).toContain('[data-mf-learner-bar="true"] #mf-learner-name');
    expect(mf).not.toContain("marginTop: '7px', color: '#64748b'");
  });

  it('fixes AnchorChartView Dark/HC amber contrast without washing out white toolbar buttons', () => {
    const ac = read('anchor_charts_source.jsx');
    expect(ac).toContain('.ac-root .ac-toolbar .text-amber-800:not(button)');
    expect(ac).toContain('.ac-root .ac-toolbar button.bg-white');
  });

  it('hardens StudyTimerModal, NoteTakingTemplates, ProjectSettingsView, and LessonBoard Escape/drag-out guards', () => {
    const st = read('view_study_timer_modal_source.jsx');
    expect(st).toContain('_timerFallbacks');
    expect(st).toContain('backdropDownRef');
    expect(st).toContain('[data-allo-reading-settings]');
    expect(st).toContain('select:open');

    const nt = read('note_taking_templates_source.jsx');
    expect(nt).toContain('insightsBackdropDownRef');
    expect(nt).toContain('notebookBackdropDownRef');
    expect(nt).toContain('[data-allo-reading-settings]');
    expect(nt).toContain('select:open');

    const ps = read('view_project_settings_source.jsx');
    expect(ps).toContain('backdropDownRef');
    expect(ps).toContain('[data-allo-reading-settings]');

    const lb = read('lesson_board_accessibility.js');
    expect(lb).toContain('[data-allo-reading-settings]');
    expect(lb).toContain('select:open');
  });

  it('eliminates remaining failing resting amber/green/cyan WCAG AA pairs in swept core modules', () => {
    const restingFailRe = /(?<!hover:)bg-amber-50[^"'`\n]{0,50}text-amber-[678]00|text-amber-[678]00[^"'`\n]{0,50}(?<!hover:)bg-amber-50|(?<!hover:)bg-green-50[^"'`\n]{0,50}text-green-[67]00|text-green-[67]00[^"'`\n]{0,50}(?<!hover:)bg-green-50|(?<!hover:)bg-cyan-100[^"'`\n]{0,50}text-cyan-[67]00|text-cyan-[67]00[^"'`\n]{0,50}(?<!hover:)bg-cyan-100/;
    for (const file of [
      'remediation_modules/view/05_pdf_audit_view_core.jsx',
      'teacher_source.jsx',
      'brand_profile_editor_source.jsx',
      'view_info_modal_source.jsx',
      'seating_chart_source.jsx',
      'family_announcements_source.jsx',
      'udl_walkthrough_source.jsx',
      'view_export_preview_source.jsx',
    ]) {
      const src = read(file);
      expect(src, `${file} should have zero resting amber/green/cyan WCAG AA contrast fails`).not.toMatch(restingFailRe);
    }
    const sf = read('story_forge_source.jsx');
    expect(sf).not.toContain('bg-cyan-100 text-cyan-700');
    expect(sf).not.toContain('bg-amber-50 text-amber-700');
    expect(sf).not.toContain('bg-amber-50 text-amber-800');
  });
});
