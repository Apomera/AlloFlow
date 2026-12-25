import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

describe('Round 28: Live Share & Lesson Map Forced-Colors/RM/Print, Research Lanes RTL/Print, Utility Dialog Print Hygiene', () => {
  it('adds forced-colors, reduced-motion, and print hiding to Live Class Share source and compiled bundle', () => {
    for (const file of ['live_share_source.jsx', 'live_share_module.js']) {
      const code = read(file);
      expect(code).toContain('@media (forced-colors: active)');
      expect(code).toContain('forced-color-adjust: none; background: Highlight !important; color: HighlightText !important;');
      expect(code).toContain('.allo-live-share-color-swatch[aria-pressed="true"]');
      expect(code).toContain('@media (prefers-reduced-motion: reduce)');
      expect(code).toContain('@media print');
      expect(code).toContain('[data-live-share-dock]');
      expect(code).toContain('[data-live-share-panel]');
      expect(code).toContain('[data-live-share-student-bar]');
      expect(code).toContain('[data-live-share-student-workspace]');
      expect(code).toContain('[data-live-share-attention-overlay]');
      expect(code).toContain('[data-live-share-student-join]');
    }
  });

  it('adds forced-colors and self-contained print hiding to Lesson Map source and compiled bundle', () => {
    for (const file of ['view_lesson_map_source.jsx', 'view_lesson_map_module.js']) {
      const code = read(file);
      expect(code).toContain('@media (forced-colors:active)');
      expect(code).toContain('[data-lesson-map-rail="true"] .lm-rail-chip-active');
      expect(code).toContain('forced-color-adjust:none;background:Highlight!important;color:HighlightText!important');
      expect(code).toContain('@media print{[data-lesson-map="true"],[data-lesson-map-rail="true"]{display:none!important}}');
    }
  });

  it('hides only modal dialogs (not workspace content) under print and uses 100% logical RTL spacing in all 3 Research Lanes', () => {
    const lanes = [
      { src: 'research_lane_engineering_source.jsx', out: 'research_lane_engineering_module.js', key: 'engineering' },
      { src: 'research_lane_humanities_source.jsx', out: 'research_lane_humanities_module.js', key: 'humanities' },
      { src: 'research_lane_scientific_source.jsx', out: 'research_lane_scientific_module.js', key: 'scientific' },
    ];
    for (const lane of lanes) {
      const src = read(lane.src);
      const out = read(lane.out);
      expect(src).toMatch(/@media print\{[^}]*\[role="dialog"\]\{display:none\s*!important;?\}\}/);
      expect(out).toMatch(/@media print\{[^}]*\[role="dialog"\]\{display:none\s*!important;?\}\}/);
      expect(src).not.toMatch(/\b(borderLeft|borderRight|paddingLeft|paddingRight|marginLeft|marginRight)\b/);
      expect(src).toContain('paddingInlineStart');
      expect(src).toContain('marginInlineStart');
      expect(src).toContain('marginInlineEnd');
      expect(out).toContain('paddingInlineStart');
      expect(out).toContain('marginInlineStart');
      expect(out).toContain('marginInlineEnd');
    }
  });

  it('hides Sensitive Workspace chrome/gates/floating banner under print while preserving unlocked workspace content', () => {
    const code = read('sensitive_workspace_module.js');
    const printMatches = code.match(/@media print\s*\{\s*\[data-sensitive-workspace-chrome="true"\],\s*aside/g) || [];
    expect(printMatches.length).toBeGreaterThanOrEqual(2);
    expect(code).not.toMatch(/@media print\s*\{\s*\[data-sensitive-workspace="true"\]\s*\{/);
    expect(code).toContain("'data-sensitive-workspace-chrome': 'true'");
    const fcMatches = code.match(/@media \(forced-colors: active\)/g) || [];
    expect(fcMatches.length).toBeGreaterThanOrEqual(2);
    const rmMatches = code.match(/@media \(prefers-reduced-motion: reduce\)/g) || [];
    expect(rmMatches.length).toBeGreaterThanOrEqual(2);
  });

  it('adds @media print overlay & backdrop hiding across utility, privacy, storage, math, and large-file dialog modules', () => {
    const idRed = read('identifier_redaction_module.js');
    expect(idRed).toContain("'data-identifier-redaction-backdrop': 'true'");
    expect(idRed).toContain('@media print { [data-identifier-redaction-backdrop="true"], \' + SC + \' { display: none !important; } }');

    const devStor = read('allo_device_storage_module.js');
    expect(devStor).toContain('@media print { [data-allo-device-storage-confirm], [data-allo-probe-alert], [data-allo-consent-frame], \' + PROBE + \' { display: none !important; } }');

    const mathCreate = read('math_create_module.js');
    expect(mathCreate).toContain('"data-math-create-backdrop": "true"');
    expect(mathCreate).toContain('no-print print:hidden');
    expect(mathCreate).toContain('@media print { [data-math-create-backdrop="true"], \' + SC + \' { display: none !important; } }');

    const itemCorr = read('item_correction_module.js');
    expect(itemCorr).toContain('@media print{#allo-ic-overlay{display:none !important;}}');

    const transFb = read('translation_feedback_module.js');
    expect(transFb).toContain('@media print{#allo-tfb-pill,#allo-tfb-overlay{display:none !important;}}');

    for (const lfFile of ['large_file_source.jsx', 'large_file_module.js']) {
      const lf = read(lfFile);
      expect(lf).toContain('data-large-file-backdrop');
      expect(lf).toContain('@media print{[data-large-file-backdrop],[data-large-file-modal]{display:none !important;}}');
    }
    // Guard against stale builder stub shadowing _LARGE_FILE_A11Y_CSS (single style.id assignment)
    const lfBuilt = read('large_file_module.js');
    expect((lfBuilt.match(/\.id\s*=\s*["']large-file-module-a11y["']/g) || []).length).toBe(1);
  });

  it('keeps all 12 updated deliverables SHA-256 mirrored into desktop/web-app/public', () => {
    const deliverables = [
      'live_share_module.js',
      'view_lesson_map_module.js',
      'research_lane_engineering_module.js',
      'research_lane_humanities_module.js',
      'research_lane_scientific_module.js',
      'large_file_module.js',
      'sensitive_workspace_module.js',
      'identifier_redaction_module.js',
      'allo_device_storage_module.js',
      'math_create_module.js',
      'item_correction_module.js',
      'translation_feedback_module.js',
    ];
    for (const file of deliverables) {
      expect(sha256(file)).toBe(sha256(path.join('desktop', 'web-app', 'public', file)));
    }
  });
});
