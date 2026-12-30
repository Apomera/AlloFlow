import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

describe('Round 29: Theme/Contrast/Forced-Colors Parity, Print Hygiene, Adaptive Cursor, and Lesson Board RTL', () => {
  it('hides the Gemini quota banner under @media print in both eager and lazy CSS injectors', () => {
    for (const file of ['gemini_api_source.jsx', 'gemini_api_module.js']) {
      const code = read(file);
      const matches = code.match(/@media print \{ #alloflow-quota-banner \{ display: none !important; \} \}/g) || [];
      expect(matches.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('adds forced-colors, reduced-motion, and @media print hiding to the Adaptive Controller cursor reticle', () => {
    for (const file of ['adaptive_controller_source.jsx', 'adaptive_controller_module.js']) {
      const code = read(file);
      expect(code).toContain('allo-adaptive-controller-a11y-css');
      expect(code).toContain('@media (forced-colors: active)');
      expect(code).toContain('@media (prefers-reduced-motion: reduce)');
      expect(code).toContain('@media print { #alloflow-gpad-cursor { display: none !important; } }');
    }
  });

  it('upgrades Own Sources document evidence modal with full themes, HC, forced-colors, print hiding, and logical blockquote border', () => {
    const code = read('own_sources_module.js');
    expect(code).toContain('allo-ev-a11y-style');
    expect(code).toContain('--allo-rt-surface');
    expect(code).toContain('#0f172a !important');
    expect(code).toContain('@media (forced-colors: active)');
    expect(code).toContain('@media (prefers-reduced-motion: reduce)');
    expect(code).toContain('@media print{\' + EV + \'{display:none !important;}}');
    expect(code).toContain('border-inline-start:4px solid #7c3aed');
  });

  it('gives Meeting Documentation, Community Catalog, and Story Stage / LitLab full Reading Themes, Dark Mode, High Contrast, Forced Colors, and @media print', () => {
    for (const file of ['meeting_docs_source.jsx', 'meeting_docs_module.js']) {
      const code = read(file);
      expect(code).toContain('data-meeting-docs-backdrop');
      expect(code).toContain('@media print');
      expect(code).toContain('#0f172a !important');
      expect(code).toContain('forced-color-adjust: none');
    }

    const cat = read('catalog_module.js');
    expect(cat).toContain("'data-allo-catalog-backdrop': 'true'");
    expect(cat).toContain('@media print { [data-allo-catalog-backdrop="true"], \' + CAT + \' { display: none !important; } }');
    expect(cat).toContain('--allo-rt-surface');
    expect(cat).toContain('background-color: #0f172a !important');
    expect(cat).toContain('forced-color-adjust: none; background: Highlight !important');

    const lit = read('story_stage_module.js');
    expect(lit).toContain("'data-litlab-backdrop': 'true'");
    expect(lit).toContain('@media print{[data-litlab-backdrop="true"],.litlab-dialog{display:none!important}}');
    expect(lit).toContain('--allo-rt-surface');
    expect(lit).toContain('background:#0f172a!important');
    expect(lit).toContain('font-size:0.75rem');
    expect(lit).not.toContain('.litlab-step{display:flex;gap:9px;align-items:center;font-size:12px');
  });

  it('adds targeted @media print hiding to Walkthrough Copilot, Annotation Suite chrome, Misc Components dialogs, and Visual Panel controls while keeping printable content intact', () => {
    for (const file of ['walkthrough_copilot_source.jsx', 'walkthrough_copilot_cdn_module.js']) {
      const code = read(file);
      expect(code).toContain('data-walkthrough-copilot-backdrop');
      expect(code).toContain('@media print { [data-walkthrough-copilot-backdrop="true"], [data-walkthrough-copilot="true"] { display: none !important; } }');
    }

    for (const file of ['annotation_suite_source.jsx', 'annotation_suite_module.js']) {
      const code = read(file);
      expect(code).toContain('@media print { [data-anno-sidebar="true"], [data-anno-sub-bar="true"], [data-anno-search-bar="true"], [data-allo-recording="true"], [data-anno-toolbar-btn="true"] { display: none !important; } }');
    }

    for (const file of ['misc_components_source.jsx', 'misc_components_module.js']) {
      const code = read(file);
      expect(code).toContain('data-ws-review-backdrop');
      expect(code).toContain('data-probe-confirm-backdrop');
      expect(code).toContain('@media print{[data-ws-review-backdrop="true"],[data-ws-review-dialog="true"],[data-probe-confirm-backdrop="true"],[data-probe-confirm-dialog="true"]{display:none !important;}}');
    }

    for (const file of ['visual_panel_source.jsx', 'visual_panel_module.js']) {
      const code = read(file);
      expect(code).toContain('.visual-grid-controls');
      expect(code).toContain('@media print');
    }
  });

  it('converts Lesson Board physical RTL CSS rules to logical properties and hides modal backdrops under print', () => {
    for (const file of ['lesson_board_ui.jsx', 'lesson_board_module.js']) {
      const code = read(file);
      expect(code).toContain('border-inline-start:4px solid var(--accent)');
      expect(code).toContain('padding-inline-start:24px');
      expect(code).toContain('margin-inline-start:auto');
      expect(code).toContain('@media print{.lb-backdrop{display:none!important}}');
    }
  });

  it('keeps all 11 updated deliverables SHA-256 mirrored into desktop/web-app/public', () => {
    const deliverables = [
      'gemini_api_module.js',
      'adaptive_controller_module.js',
      'own_sources_module.js',
      'meeting_docs_module.js',
      'catalog_module.js',
      'story_stage_module.js',
      'walkthrough_copilot_cdn_module.js',
      'annotation_suite_module.js',
      'misc_components_module.js',
      'visual_panel_module.js',
      'lesson_board_module.js',
    ];
    for (const file of deliverables) {
      expect(sha256(file)).toBe(sha256(path.join('desktop', 'web-app', 'public', file)));
    }
  });
});
