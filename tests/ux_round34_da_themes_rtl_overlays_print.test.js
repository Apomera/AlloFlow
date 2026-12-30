import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

describe('Round 34: Dynamic Assessment Reading Theme/Dark/HC Token Parity & 0 Physical RTL + 12 Remaining Overlay/Chrome Views Print Hygiene', () => {
  it('upgrades Dynamic Assessment with Reading Theme (--allo-rt-*) and root Dark/HC token parity, Forced Colors, and 0 physical inline RTL styles', () => {
    const da = read('dynamic_assessment_module.js');
    expect(da).toContain('--da-page: var(--allo-rt-bg');
    expect(da).toContain('html[data-reading-theme=\\"dark\\"]');
    expect(da).toContain('html[data-reading-theme=\\"highContrast\\"]');
    expect(da).toContain('forced-color-adjust: none; background: Highlight !important; color: HighlightText !important');
    expect(da).not.toMatch(/\b(borderLeft|borderRight|paddingLeft|paddingRight|marginLeft|marginRight)\b/);
    expect(da).toContain('paddingInlineStart');
    expect(da).toContain('marginInlineStart');
    expect(da).toContain('marginInlineEnd');
    expect(da).toContain('borderInlineStart');
  });

  it('adds self-contained @media print hiding across all 12 remaining modal, tour, and chrome sources and built modules', () => {
    const pairs = [
      ['view_project_settings_source.jsx', 'view_project_settings_module.js', '[data-project-settings="true"]'],
      ['view_spotlight_tour_source.jsx', 'view_spotlight_tour_module.js', '#spotlight-message-panel'],
      ['view_global_level_up_source.jsx', 'view_global_level_up_module.js', '[data-global-level-up="true"]'],
      ['view_end_session_preview_source.jsx', 'view_end_session_preview_module.js', '[data-end-session-preview="true"]'],
      ['view_video_library_source.jsx', 'view_video_library_module.js', '[data-video-library="true"]'],
      ['view_video_ref_player_source.jsx', 'view_video_ref_player_module.js', '[data-video-ref-player="true"]'],
      ['view_sidebar_tabs_nav_source.jsx', 'view_sidebar_tabs_nav_module.js', '[data-sidebar-tabs-nav="true"]'],
      ['view_student_join_panel_source.jsx', 'view_student_join_panel_module.js', '[data-student-join-panel="true"]'],
      ['view_student_save_adventure_source.jsx', 'view_student_save_adventure_module.js', '[data-student-save-adventure="true"]'],
      ['view_directions_composer_source.jsx', 'view_directions_composer_module.js', '[data-directions-composer="true"]'],
      ['view_teacher_history_tab_source.jsx', 'view_teacher_history_tab_module.js', '#ui-roster-strip'],
      ['alt_text_source.jsx', 'alt_text_module.js', '[data-classroom-image-picker]'],
    ];
    for (const [src, out, needle] of pairs) {
      for (const file of [src, out]) {
        const code = read(file);
        expect(code, `${file} should have @media print`).toContain('@media print');
        expect(code, `${file} should include ${needle}`).toContain(needle);
      }
    }
  });

  it('keeps all 13 mirrored deliverables SHA-256 synchronized in desktop/web-app/public, desktop/web-app/build, and desktop/app-build', () => {
    const mirrored = [
      'dynamic_assessment_module.js',
      'view_project_settings_module.js',
      'view_spotlight_tour_module.js',
      'view_global_level_up_module.js',
      'view_end_session_preview_module.js',
      'view_video_library_module.js',
      'view_video_ref_player_module.js',
      'view_sidebar_tabs_nav_module.js',
      'view_student_join_panel_module.js',
      'view_student_save_adventure_module.js',
      'view_directions_composer_module.js',
      'view_teacher_history_tab_module.js',
      'alt_text_module.js',
    ];
    for (const file of mirrored) {
      const rootHash = sha256(file);
      for (const dir of [
        path.join('desktop', 'web-app', 'public'),
        path.join('desktop', 'web-app', 'build'),
        path.join('desktop', 'app-build'),
      ]) {
        expect(sha256(path.join(dir, file)), `${dir}/${file} mirror drift`).toBe(rootHash);
      }
    }
  });
});
