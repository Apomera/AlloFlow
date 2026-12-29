import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const read = (f) => fs.readFileSync(path.resolve(process.cwd(), f), 'utf8');

describe('Round 40: RTL tablists, WCAG AA amber/green/HC contrast, and overlay Escape/inert guards', () => {
  it('supports RTL arrow navigation on StoryForge and Research Lane tablists', () => {
    const sf = read('story_forge_source.jsx');
    expect(sf).toContain("direction === 'rtl'");
    expect(sf).toContain("e.key === 'ArrowRight'");
    expect(sf).toContain('tabIndex={comicPreviewPage === page.page ? 0 : -1}');
    for (const lane of [
      'research_lane_scientific_source.jsx',
      'research_lane_engineering_source.jsx',
      'research_lane_humanities_source.jsx',
    ]) {
      const src = read(lane);
      expect(src).toContain("direction === 'rtl'");
    }
  });

  it('hardens StoryForge High-Contrast CSS and non-empty accessible name fallbacks', () => {
    const sf = read('story_forge_source.jsx');
    expect(sf).toContain('[data-reading-theme="highContrast"] .sf-modal-root');
    expect(sf).toContain(':not(#sf-hc)');
    expect(sf).toContain('value.trim()');
    expect(sf).toContain('aria-label={t("a11y.close_story_forge") || "Close Story Forge"}');
    expect(sf).toContain('aria-label={t("a11y.vocabulary_term") || "Vocabulary term"}');
    expect(sf).toContain('aria-label={t("a11y.term_definition") || "Term definition"}');
  });

  it('eliminates failing text-amber-800 on bg-amber-50 and text-green-700 on bg-green-50 in upgraded modules', () => {
    const td = read('teacher_source.jsx');
    expect(td).toContain('text-green-900 bg-green-50');
    expect(td).not.toContain('text-green-700 bg-green-50');
    expect(td).not.toContain("bg: 'bg-amber-50',    border: 'border-amber-300',    text: 'text-amber-800'");
    expect(td).not.toContain('text-amber-800 bg-amber-50');
    expect(td).not.toContain('bg-amber-50 text-amber-800');

    for (const file of [
      'games_source.jsx',
      'remediation_modules/view/05_pdf_audit_view_core.jsx',
      'view_export_preview_source.jsx',
      'view_simplified_source.jsx',
      'view_concept_sort_source.jsx',
      'view_misc_modals_source.jsx',
      'quickstart_source.jsx',
      'mtss_triage_source.jsx',
    ]) {
      const src = read(file);
      expect(src, `${file} should not pair text-amber-800 with resting bg-amber-50`).not.toMatch(/text-amber-800[^"'`\n]{0,40}(?<!hover:)bg-amber-50|(?<!hover:)bg-amber-50[^"'`\n]{0,40}text-amber-800/);
    }
  });

  it('guards Escape and background inert against Reading Settings and native select popups in high-traffic overlays', () => {
    for (const file of [
      'games_source.jsx',
      'view_export_preview_source.jsx',
      'view_simplified_source.jsx',
      'view_glossary_source.jsx',
      'view_adventure_source.jsx',
    ]) {
      const src = read(file);
      expect(src, `${file} should guard [data-allo-reading-settings]`).toContain('[data-allo-reading-settings]');
      expect(src, `${file} should guard select:open`).toContain('select:open');
    }
  });
});
