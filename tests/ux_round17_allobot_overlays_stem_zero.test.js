import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (p) => readFileSync(resolve(p), 'utf8');

describe('Round 17: AlloBot 44px header controls, 19-modal print hygiene, 100% RTL close-button parity & zero remaining clean STEM micro-fonts', () => {
  it('upgrades all 8 AlloBot AI Guide & Assistant header buttons to 44px with focus rings, RTL end-0 menu, and print hygiene', () => {
    for (const f of ['view_misc_modals_source.jsx', 'view_misc_modals_module.js']) {
      const s = read(f);
      expect(s).toContain('no-print print:hidden allo-docsuite fixed z-[100]');
      expect(s).toMatch(/["']?data-help-key["']?\s*[:=]\s*["']chat_talk["']/);
      expect(s).toContain('min-w-11 min-h-11 hover:bg-white/20 p-2 rounded');
      expect(s).not.toContain('min-w-[24px] min-h-[24px] hover:bg-white/20');
      expect(s).not.toContain('px-2 py-1.5 min-h-[24px] rounded');
      expect(s).toContain('absolute end-0 z-50 mt-1 w-60');
    }
  });

  it('adds no-print print:hidden across all 18 remaining clean overlay/modal views and removes the last physical top-4 right-4 close button', () => {
    const pairs = [
      ['view_confirm_dialog_source.jsx', 'view_confirm_dialog_module.js'],
      ['view_prompt_dialog_source.jsx', 'view_prompt_dialog_module.js'],
      ['view_canvas_recovery_dialog_source.jsx', 'view_canvas_recovery_dialog_module.js'],
      ['view_cold_path_screens_source.jsx', 'view_cold_path_screens_module.js'],
      ['view_cold_path_surfaces_source.jsx', 'view_cold_path_surfaces_module.js'],
      ['view_educator_hub_modal_source.jsx', 'view_educator_hub_modal_module.js'],
      ['view_learning_hub_modal_source.jsx', 'view_learning_hub_modal_module.js'],
      ['view_end_session_preview_source.jsx', 'view_end_session_preview_module.js'],
      ['view_global_level_up_source.jsx', 'view_global_level_up_module.js'],
      ['view_info_modal_source.jsx', 'view_info_modal_module.js'],
      ['view_kokoro_offer_modal_source.jsx', 'view_kokoro_offer_modal_module.js'],
      ['view_directions_composer_source.jsx', 'view_directions_composer_module.js'],
      ['view_adventure_source.jsx', 'view_adventure_module.js'],
      ['view_storybook_export_modal_source.jsx', 'view_storybook_export_modal_module.js'],
      ['view_visual_supports_modal_source.jsx', 'view_visual_supports_modal_module.js'],
      ['view_video_library_source.jsx', 'view_video_library_module.js'],
      ['view_video_ref_player_source.jsx', 'view_video_ref_player_module.js'],
      ['view_spotlight_tour_source.jsx', 'view_spotlight_tour_module.js'],
    ];
    for (const [src, mod] of pairs) {
      expect(read(src), `${src} missing no-print print:hidden`).toContain('no-print print:hidden fixed inset-0');
      expect(read(mod), `${mod} missing no-print print:hidden`).toContain('no-print print:hidden fixed inset-0');
    }
    const cold = read('view_cold_path_surfaces_source.jsx');
    expect(cold).toContain('absolute top-4 end-4 min-w-11 min-h-11');
    expect(cold).not.toContain('absolute top-4 right-4');
  });

  it('zeroes out all final 45 HTML micro-fonts across the remaining 18 clean STEM tools', () => {
    const stemFiles = [
      'stem_lab/stem_tool_echolocation.js',
      'stem_lab/stem_tool_cyberdefense.js',
      'stem_lab/stem_tool_datalab.js',
      'stem_lab/stem_tool_music.js',
      'stem_lab/stem_tool_weldlab.js',
      'stem_lab/stem_tool_cellatlas.js',
      'stem_lab/stem_tool_galaxy.js',
      'stem_lab/stem_tool_calculus.js',
      'stem_lab/stem_tool_cell.js',
      'stem_lab/stem_tool_coding.js',
      'stem_lab/stem_tool_migration.js',
      'stem_lab/stem_tool_punnett.js',
      'stem_lab/stem_tool_birdlab.js',
      'stem_lab/stem_tool_consciousness.js',
      'stem_lab/stem_tool_coordgrid.js',
      'stem_lab/stem_tool_manipulatives.js',
      'stem_lab/stem_tool_molecule.js',
      'stem_lab/stem_tool_money.js',
    ];
    const microRe = /fontSize\s*:\s*['"](?:0\.[56]\d*rem|[89]px|1[01]px)['"]/;
    for (const f of stemFiles) {
      const htmlHits = read(f).split(/\r?\n/).filter((l) =>
        microRe.test(l) && !/<text\b|<tspan\b|createElement\(\s*['"](?:text|tspan)['"]|ctx\.font|fillText|svg/i.test(l)
      );
      expect(htmlHits, `Remaining HTML micro-fonts in ${f}`).toHaveLength(0);
    }
  });
});
