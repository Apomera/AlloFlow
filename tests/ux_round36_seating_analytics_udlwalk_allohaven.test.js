import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

describe('Round 36: Seating Chart, Student Analytics, UDL Walkthrough Screen-Scoped Full Themes/Print/FC & AlloHaven 0 Physical RTL', () => {
  it('upgrades Seating Chart with all 7 Reading Themes, @media screen theme scoping, Forced Colors pressed state, and @media print modal hiding', () => {
    for (const f of ['_build_seating_chart_module.js', 'seating_chart_module.js']) {
      const code = read(f);
      expect(code).toContain('@media screen {');
      expect(code).toContain("[data-reading-theme='blue']");
      expect(code).toContain("[data-reading-theme='dyslexia']");
      expect(code).toContain('forced-color-adjust: none; background: Highlight !important');
      expect(code).toContain("@media print { [data-seating-chart-dialog='true'], div.fixed:has(> [data-seating-chart-dialog='true']) { display: none !important; } }");
    }
  });

  it('upgrades Student Analytics supplementary theme remaps with html.dark, data-reading-theme dark/highContrast, @media screen scoping, and Forced Colors', () => {
    const sa = read('student_analytics_module.js');
    expect(sa).toContain('@media screen {');
    expect(sa).toContain(':is(.theme-dark, html.dark, [data-reading-theme="dark"]) .allo-docsuite');
    expect(sa).toContain(':is(.theme-contrast, [data-reading-theme="highContrast"]) .allo-docsuite');
    expect(sa).toContain('forced-color-adjust: none; background: Highlight !important');
  });

  it('upgrades UDL Walkthrough with inherited & element-level Reading Themes, full Dark/HC selectors, @media screen scoping, Forced Colors, and @media print', () => {
    for (const f of ['udl_walkthrough_source.jsx', 'udl_walkthrough_module.js']) {
      const code = read(f);
      expect(code).toContain('@media screen{');
      expect(code).toContain('html.dark');
      expect(code).toContain('[data-reading-theme="dark"]');
      expect(code).toContain('[data-reading-theme="highContrast"]');
      expect(code).toContain('forced-color-adjust:none;background:Highlight!important');
      expect(code).toContain('@media print{[data-udl-walkthrough="true"],div.fixed:has(>[data-udl-walkthrough="true"]){display:none!important;}}');
    }
  });

  it('eliminates all physical inline RTL properties from allohaven_module.js and adds Forced Colors pressed-state + @media print hiding', () => {
    const ah = read('allohaven_module.js');
    expect(ah).not.toMatch(/\b(borderLeft|borderRight|paddingLeft|paddingRight|marginLeft|marginRight)\b/);
    expect(ah).toContain('borderInlineStart');
    expect(ah).toContain('paddingInlineStart');
    expect(ah).toContain('paddingInlineEnd');
    expect(ah).toContain('marginInlineStart');
    expect(ah).toContain('marginInlineEnd');
    expect(ah).toContain("insetInlineEnd: '8px'");
    expect(ah).toContain("insetInlineEnd: '6px'");
    expect(ah).toContain('forced-color-adjust: none !important; background: Highlight !important');
    expect(ah).toContain('@media print { .ah-root { display: none !important; } }');
  });

  it('keeps all 4 mirrored deliverables SHA-256 synchronized in desktop/web-app/public, desktop/web-app/build, and desktop/app-build', () => {
    const mirrored = [
      'seating_chart_module.js',
      'student_analytics_module.js',
      'udl_walkthrough_module.js',
      'allohaven_module.js',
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
