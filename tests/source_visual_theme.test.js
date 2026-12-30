// Tests for deterministic Source-Derived Visual Theme CSS & HTML application
// (buildSourceThemeCss + applySourceThemeToHtml in doc_pipeline_module.js).

import { describe, it, expect, beforeAll } from 'vitest';
import { loadAlloModule } from './setup.js';

let pipeline;

beforeAll(() => {
  loadAlloModule('doc_pipeline_module.js');
  const stub = async () => '{}';
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: stub, callGeminiVision: stub, callImagen: async () => null,
    addToast: () => {}, t: (k) => k, isRtlLang: () => false, updateExportPreview: () => {},
    getDefaultTitle: () => 'Document', state: {},
  });
});

function relLum(hex) {
  const h = hex.replace('#', '');
  const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const lin = rgb.map((s) => (s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}
function contrastRatio(a, b) {
  const la = relLum(a), lb = relLum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

describe('Source-derived visual theme CSS (buildSourceThemeCss & applySourceThemeToHtml)', () => {
  it('exposes buildSourceThemeCss and applySourceThemeToHtml on the pipeline instance', () => {
    expect(typeof pipeline.buildSourceThemeCss).toBe('function');
    expect(typeof pipeline.applySourceThemeToHtml).toBe('function');
  });

  it('clamps adversarial low-contrast source colors (bright yellow / pastel pink) to WCAG AA contrast automatically', () => {
    const built = pipeline.buildSourceThemeCss({
      archetype: 'report_brochure',
      isGrayscale: false,
      hasHeaderBanner: true,
      primaryColor: '#ffff00',
      accentColor: '#ffd1dc',
      headerBg: '#facc15',
      bgColor: '#ffffff',
      bodyFontCategory: 'sans',
      headingFontCategory: 'serif',
    });
    expect(built.archetype).toBe('report_brochure');
    expect(built.allContrastPass).toBe(true);
    expect(contrastRatio(built.palette.heading, built.palette.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(built.palette.link, built.palette.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(built.palette.headerText, built.palette.headerBg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(built.palette.text, built.palette.surface)).toBeGreaterThanOrEqual(4.5);
    expect(built.css).toContain('Georgia');
    expect(built.css).toContain('border-inline-start');
    expect(built.css).not.toContain('border-left:');
  });

  it('supports all 6 structural archetypes cleanly with distinct archetype styling and print margins', () => {
    const expectedCues = {
      report_brochure: 'header.doc-header',
      financial: 'tabular-nums',
      letter_mou: 'max-width:780px',
      flyer_guidelines: 'border-inline-start:4px solid',
      form: 'accent-color:',
      slides: 'section.slide',
    };
    for (const [arch, cue] of Object.entries(expectedCues)) {
      const built = pipeline.buildSourceThemeCss({
        archetype: arch,
        isGrayscale: arch === 'financial' || arch === 'letter_mou',
        hasHeaderBanner: arch === 'report_brochure' || arch === 'flyer_guidelines',
        primaryColor: '#0f5c6e',
        accentColor: '#c2410c',
        headerBg: '#0f5c6e',
        bodyFontCategory: arch === 'financial' ? 'serif' : 'sans',
      });
      expect(built.archetype).toBe(arch);
      expect(built.css, arch).toContain(cue);
      expect(built.css, arch).toContain('@page{margin:0.55in;}');
      expect(built.css, arch).toContain('forced-colors:active');
    }
  });

  it('preserves monochrome restraint for grayscale financial/MOU documents instead of inventing brand blue', () => {
    const built = pipeline.buildSourceThemeCss({
      archetype: 'financial',
      isGrayscale: true,
      hasHeaderBanner: true, // ignored for grayscale
      primaryColor: '#ff00ff',
      bodyFontCategory: 'serif',
    });
    expect(built.isGrayscale).toBe(true);
    expect(built.hasHeaderBanner).toBe(false);
    expect(built.palette.heading).toBe('#111827');
  });

  it('de-stacks cleanly when applied twice and neutralizes CSS injection payloads', () => {
    const base = '<!DOCTYPE html><html lang="en"><head><title>Doc</title></head><body><main><h1>Hello</h1><p>Body</p></main></body></html>';
    const first = pipeline.applySourceThemeToHtml(base, {
      archetype: 'flyer_guidelines',
      primaryColor: '#1b4332; } body { display:none } </style><script>alert(1)</script>',
      accentColor: '#d97706',
      hasHeaderBanner: true,
    });
    expect(first).not.toContain('<script>alert(1)</script>');
    expect(first).toContain('/*__ALLO_SOURCE_THEME__*/');
    const second = pipeline.applySourceThemeToHtml(first, {
      archetype: 'financial',
      isGrayscale: true,
      bodyFontCategory: 'serif',
    });
    expect((second.match(/\/\*__ALLO_SOURCE_THEME__\*\//g) || []).length).toBe(1);
    expect(second).toContain('data-allo-source-theme="financial"');
    expect(second).toContain('tabular-nums');
  });

  it('preserves high-contrast light inks on pre-existing dark author footers, skip links, and table headers', () => {
    const htmlWithDarkContainers = [
      '<!DOCTYPE html><html lang="en"><head><title>Annual Report</title><style>',
      '.skip-link { background: #0b3b60; color: #ffffff; }',
      'thead th { background: #0b3b60; color: #ffffff; }',
      'footer.doc-footer { background: #14532d; color: #ffffff; }',
      'footer.doc-footer a { color: #fef08a; font-weight: 600; }',
      '</style></head><body>',
      '<a class="skip-link" href="#main">Skip</a>',
      '<main id="main"><h1>Report</h1><table><thead><tr><th>Item</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table></main>',
      '<footer class="doc-footer"><p><a href="https://example.org">FPPS</a></p></footer>',
      '</body></html>',
    ].join('\n');
    const themed = pipeline.applySourceThemeToHtml(htmlWithDarkContainers, {
      archetype: 'report_brochure',
      isGrayscale: false,
      hasHeaderBanner: false,
      primaryColor: '#5cac43',
      accentColor: '#629dd0',
      surfaceTint: '#a6d6ef',
      bodyFontCategory: 'sans',
      headingFontCategory: 'sans',
    });
    // Pre-existing bright-yellow link on dark green footer must NOT be darkened by regex sanitization
    expect(themed).toContain('footer.doc-footer a { color: #fef08a;');
    // Skip link & thead th must NOT receive a conflicting darkened foreground override
    expect(themed).toContain('a:not(.skip-link)');
    expect(themed).not.toContain('thead th,thead th');
    expect(themed).not.toContain('#737373');
  });

  it('preserves white text on dark var(--...)/hex h2 pills and pairs color with financial thead th background', () => {
    const htmlWithDarkH2 = [
      '<!DOCTYPE html><html lang="en"><head><title>Guide</title><style>',
      ':root { --indigo: #312e81; }',
      'h2 { background: var(--indigo); color: #ffffff; padding: 8px 14px; }',
      'thead th { background: #062a40; color: #ffffff; }',
      '</style></head><body><main><h1>Guide</h1><h2>Step 1</h2><table><thead><tr><th>Col</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table></main></body></html>',
    ].join('\n');
    const brochure = pipeline.applySourceThemeToHtml(htmlWithDarkH2, {
      archetype: 'report_brochure',
      primaryColor: '#44409b',
      accentColor: '#c26f2a',
    });
    expect(brochure).toContain('h2{color:#ffffff;}');
    const fin = pipeline.applySourceThemeToHtml(htmlWithDarkH2, {
      archetype: 'financial',
      isGrayscale: true,
    });
    expect(fin).toContain('thead th{background:#f8fafc;color:#1e293b;');
  });

  it('wires apply_source_theme cleanly through MCP schemas and finalizeEdited driver', async () => {
    const fs = await import('fs');
    const path = await import('path');
    const root = process.cwd();
    const mcpSrc = fs.readFileSync(path.join(root, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs'), 'utf8');
    const driverSrc = fs.readFileSync(path.join(root, 'desktop/mcp/remediation_headless_driver.cjs'), 'utf8');
    expect((mcpSrc.match(/apply_source_theme:\s*\{\s*type:\s*'boolean'\s*\}/g) || []).length).toBeGreaterThanOrEqual(3);
    expect(mcpSrc).toContain('applySourceTheme, pdfSubject');
    expect(driverSrc).toContain('applySourceTheme === true && typeof pipeline.applySourceThemeToHtml === \'function\'');
    expect(driverSrc).toContain('extractThemeFn: _extractSourceVisualThemeFn.toString()');
  });
});
