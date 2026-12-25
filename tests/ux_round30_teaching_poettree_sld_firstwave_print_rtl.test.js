import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

describe('Round 30: Teaching Workspace, PoetTree, Maine SLD State Workspace, Immersive Reader & First-Wave Print/RTL/Theme Parity', () => {
  it('upgrades Teaching Workspace with Reading Themes, Dark/HC reading-theme selectors, Forced Colors, Reduced Motion, and screen-scoped themes', () => {
    const code = read('view_teaching_workspace_module.js');
    expect(code).toContain('alloflow-teaching-workspace-theme-css');
    expect(code).toContain('--allo-rt-bg');
    expect(code).toContain('[data-reading-theme="dark"]');
    expect(code).toContain('[data-reading-theme="highContrast"]');
    expect(code).toContain('@media (forced-colors: active)');
    expect(code).toContain('@media (prefers-reduced-motion: reduce)');
    expect(code).toContain('@media screen{');
  });

  it('upgrades PoetTree with Reading Themes, Dark/HC inner surfaces, Forced Colors, @media print, and 0 physical inline RTL styles', () => {
    const code = read('poet_tree_module.js');
    expect(code).toContain('pt-a11y-css');
    expect(code).toContain('--allo-rt-surface');
    expect(code).toContain('[data-reading-theme="dark"]');
    expect(code).toContain('[data-reading-theme="highContrast"]');
    expect(code).toContain('@media print { .pt-tool { display: none !important; } }');
    expect(code).toContain('forced-color-adjust: none; background: Highlight !important');
    expect(code).not.toMatch(/\b(borderLeft|borderRight|paddingLeft|paddingRight|marginLeft|marginRight)\b/);
    expect(code).toContain('paddingInlineStart');
    expect(code).toContain('marginInlineStart');
    expect(code).toContain('marginInlineEnd');
    expect(code).toContain('borderInlineStart');
  });

  it('converts Maine SLD State Requirements to rem typography, logical RTL, touch-action, and reduced-motion', () => {
    for (const file of ['maine_sld_state_workspace_source.jsx', 'maine_sld_practice_module.js']) {
      const code = read(file);
      expect(code).toContain('border-inline-start:4px solid var(--accent)');
      expect(code).toContain('margin-inline-end:10px');
      expect(code).toContain('@media(prefers-reduced-motion:reduce)');
      expect(code).toContain('touch-action:manipulation');
      expect(code).toContain('font-size:0.8125rem');
    }
    const src = read('maine_sld_state_workspace_source.jsx');
    expect(src).not.toMatch(/font-size:\s*(?:12|13|14)px/);
  });

  it('adds self-contained @media print hiding across first-wave overlays and Immersive Reader, and removes physical RTL from Live Session Dock', () => {
    const pairs = [
      ['view_live_session_dock_source.jsx', 'view_live_session_dock_module.js', '[data-live-session-dock="true"]'],
      ['view_share_session_surfaces_source.jsx', 'view_share_session_surfaces_module.js', 'display:none !important'],
      ['view_full_pack_run_source.jsx', 'view_full_pack_run_module.js', '@media print{[data-full-pack-run="true"]{display:none!important}}'],
      ['view_canvas_recovery_dialog_source.jsx', 'view_canvas_recovery_dialog_module.js', '[data-canvas-recovery-dialog="true"]'],
      ['view_cold_path_screens_source.jsx', 'view_cold_path_screens_module.js', '[data-session-start-dialog="true"]'],
      ['view_cold_path_surfaces_source.jsx', 'view_cold_path_surfaces_module.js', '[data-cold-path-surface="true"]'],
      ['immersive_reader_source.jsx', 'immersive_reader_module.js', '@media print{[data-immersive-reader="true"]{display:none !important}}'],
    ];
    for (const [src, out, needle] of pairs) {
      for (const f of [src, out]) {
        const code = read(f);
        expect(code).toContain('@media print');
        expect(code).toContain(needle);
      }
    }
    // Live Session Dock has 0 remaining physical RTL inline styles
    const dockSrc = read('view_live_session_dock_source.jsx');
    expect(dockSrc).not.toMatch(/\b(borderLeft|borderRight|paddingLeft|paddingRight|marginLeft|marginRight)\b/);
    expect(dockSrc).toContain("marginInlineStart:'auto'");

    // Cold Path Screens preserves printable non-dialog screens (only hides [role="dialog"] & session-start)
    const cps = read('view_cold_path_screens_module.js');
    expect(cps).not.toMatch(/@media print\{\[data-cold-path-screen="true"\]\{/);

    // Immersive Reader enhanced forced-colors
    const ir = read('immersive_reader_module.js');
    expect(ir).toContain('forced-color-adjust:none;background:Highlight !important;color:HighlightText !important');
  });

  it('keeps all 10 updated deliverables SHA-256 mirrored into desktop/web-app/public', () => {
    const deliverables = [
      'view_teaching_workspace_module.js',
      'poet_tree_module.js',
      'maine_sld_practice_module.js',
      'view_live_session_dock_module.js',
      'view_share_session_surfaces_module.js',
      'view_full_pack_run_module.js',
      'view_canvas_recovery_dialog_module.js',
      'view_cold_path_screens_module.js',
      'view_cold_path_surfaces_module.js',
      'immersive_reader_module.js',
    ];
    for (const file of deliverables) {
      expect(sha256(file)).toBe(sha256(path.join('desktop', 'web-app', 'public', file)));
    }
  });
});
