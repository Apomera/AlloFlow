import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

describe('Round 33: 15 Core App Modals/Editors Print Hygiene & Logical RTL + Rem Scaling in 4 Flagship Views', () => {
  it('adds self-contained @media print hiding (dialog + fixed backdrop) across all 15 modal/editor sources and built modules', () => {
    const pairs = [
      ['view_confirm_dialog_source.jsx', 'view_confirm_dialog_module.js', '[data-confirm-dialog="true"]'],
      ['view_prompt_dialog_source.jsx', 'view_prompt_dialog_module.js', '[data-prompt-dialog="true"]'],
      ['view_hints_modal_source.jsx', 'view_hints_modal_module.js', '[data-hints-modal="true"]'],
      ['view_info_modal_source.jsx', 'view_info_modal_module.js', '[data-info-modal="true"]'],
      ['view_kokoro_offer_modal_source.jsx', 'view_kokoro_offer_modal_module.js', '[data-kokoro-offer-modal="true"]'],
      ['view_learning_hub_modal_source.jsx', 'view_learning_hub_modal_module.js', '[data-learning-hub-modal="true"]'],
      ['view_educator_hub_modal_source.jsx', 'view_educator_hub_modal_module.js', '[data-educator-hub-modal="true"]'],
      ['view_misc_modals_source.jsx', 'view_misc_modals_module.js', 'div.fixed:has(>'],
      ['view_storybook_export_modal_source.jsx', 'view_storybook_export_modal_module.js', '[data-storybook-export-modal="true"]'],
      ['view_study_timer_modal_source.jsx', 'view_study_timer_modal_module.js', '[data-study-timer-modal="true"]'],
      ['view_visual_supports_modal_source.jsx', 'view_visual_supports_modal_module.js', '[data-visual-supports-modal="true"]'],
      ['view_xp_modal_source.jsx', 'view_xp_modal_module.js', '[data-xp-modal="true"]'],
      ['brand_profile_editor_source.jsx', 'brand_profile_editor_module.js', '[data-brand-profile-editor="true"]'],
      ['image_asset_editor_source.jsx', 'image_asset_editor_module.js', '[data-image-asset-editor="true"]'],
      ['ui_language_selector_source.jsx', 'ui_language_selector_module.js', '[data-ui-language-selector="true"]'],
    ];
    for (const [src, out, needle] of pairs) {
      for (const file of [src, out]) {
        const code = read(file);
        expect(code, `${file} should have @media print`).toContain('@media print');
        expect(code, `${file} should include ${needle}`).toContain(needle);
        expect(code, `${file} should hide fixed backdrop via div.fixed:has(`).toContain('div.fixed:has(');
      }
    }
  });

  it('removes all physical inline RTL spacing/accent props from Live Lesson Run, Story Stage, Accessibility Lab, and Mind Map', () => {
    const targets = [
      'view_live_lesson_run_source.jsx',
      'view_live_lesson_run_module.js',
      'story_stage_module.js',
      'accessibility_lab_module.js',
      'mind_map_module.js',
    ];
    for (const file of targets) {
      const code = read(file);
      expect(code, `${file} should have 0 physical inline RTL spacing/accent props`).not.toMatch(
        /\b(borderLeft|borderRight|paddingLeft|paddingRight|marginLeft|marginRight)\b/
      );
      expect(code).toMatch(/\b(marginInlineStart|paddingInlineStart|borderInlineStart)\b/);
    }

    // Story Stage dialogue line uses logical asymmetric radius
    const ss = read('story_stage_module.js');
    expect(ss).toContain("borderStartEndRadius: '8px'");
    expect(ss).toContain("borderEndEndRadius: '8px'");

    // Mind Map outline & alignment panels use logical insetInlineEnd and rem micro-fonts
    const mm = read('mind_map_module.js');
    expect(mm).toContain('insetInlineEnd: 0');
    expect(mm).not.toMatch(/marginInlineStart:\s*30[^}]*fontSize:\s*(?:10|11)\b/);
  });

  it('keeps all 19 mirrored deliverables SHA-256 synchronized in desktop/web-app/public, desktop/web-app/build, and desktop/app-build', () => {
    const mirrored = [
      'view_confirm_dialog_module.js',
      'view_prompt_dialog_module.js',
      'view_hints_modal_module.js',
      'view_info_modal_module.js',
      'view_kokoro_offer_modal_module.js',
      'view_learning_hub_modal_module.js',
      'view_educator_hub_modal_module.js',
      'view_misc_modals_module.js',
      'view_storybook_export_modal_module.js',
      'view_study_timer_modal_module.js',
      'view_visual_supports_modal_module.js',
      'view_xp_modal_module.js',
      'brand_profile_editor_module.js',
      'image_asset_editor_module.js',
      'ui_language_selector_module.js',
      'view_live_lesson_run_module.js',
      'story_stage_module.js',
      'accessibility_lab_module.js',
      'mind_map_module.js',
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
