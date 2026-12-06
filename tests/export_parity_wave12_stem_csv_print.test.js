import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const STEM_DIR = path.join(ROOT, 'stem_lab');

const EXCLUDED_CONCURRENT = new Set([
  'stem_tool_fireecology.js',
  'stem_tool_bikelab.js',
  'stem_tool_coasterlab.js',
  'stem_tool_throwlab.js',
  'stem_tool_weldlab.js',
  'stem_tool_platetectonics.js',
  'stem_tool_rocks.js',
  'stem_tool_forge.js',
  'stem_tool_swimlab.js',
]);

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

describe('Wave 12 — STEM Lab P0 Prints, SVG XSS, CSV Formula Guards & Print Fallbacks', () => {
  it('fixes P0 broken ecosystem print, sourcebook HTTPS image CSP, and coding/archstudio SVG injection', () => {
    const eco = read('stem_lab/stem_tool_ecosystem.js');
    expect(eco).not.toMatch(/window\.open\s*\(\s*''\s*,\s*'_blank'\s*,\s*'noopener,noreferrer'\s*\)/);
    expect(eco).toContain("openSafePopup(reportHtml, 'ecosystem-teacher-report.html'");
    expect(eco).toContain('color-scheme:light');

    const sb = read('stem_lab/stem_tool_sourcebook.js');
    expect(sb).toContain('img-src https: data: blob:;');
    expect(sb).toContain("openSafePopup(html, 'sourcebook-palette.html')");
    expect(sb).toContain('color-scheme:light');

    const coding = read('stem_lab/stem_tool_coding.js');
    expect(coding).toContain('safeColor(l.color)');
    expect(coding).toContain('safeNum(l.x1, 0)');
    expect(coding).toContain('setTimeout(function() { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500)');

    const arch = read('stem_lab/stem_tool_archstudio.js');
    expect(arch).toContain('safeSvgColor(');
    expect(arch).toContain('escSvg(analysis.stabilityEmoji)');
    expect(arch).toContain('document.body.appendChild(a); a.click(); document.body.removeChild(a);');
    expect(arch).toContain('setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);');
  });

  it('hardens particlelab3d, unitconvert, and all 6 defense-in-depth STEM CSV exporters with full formula guard', () => {
    const FULL_RE = '/^(?:[\\t\\r\\n\\v\\f\\u00A0\\uFEFF ]*[=+\\-@|]|[\\t\\r\\n])/';
    const tools = [
      'stem_lab/stem_tool_particlelab3d.js',
      'stem_lab/stem_tool_unitconvert.js',
      'stem_lab/stem_tool_aquarium.js',
      'stem_lab/stem_tool_manipulatives.js',
      'stem_lab/stem_tool_flightsim.js',
      'stem_lab/stem_tool_artstudio.js',
      'stem_lab/stem_tool_physics.js',
      'stem_lab/stem_tool_circuit.js',
    ];
    for (const rel of tools) {
      const src = read(rel);
      expect(src, `${rel} must contain full CSV formula neutralization regex`).toContain(FULL_RE);
    }
    expect(read('stem_lab/stem_tool_physics.js')).toContain('setTimeout(revoke, 1500)');
  });

  it('eliminates bypassable CSV formula regexes across all non-excluded STEM tools', () => {
    const FULL_RE = '/^(?:[\\t\\r\\n\\v\\f\\u00A0\\uFEFF ]*[=+\\-@|]|[\\t\\r\\n])/';
    const files = fs.readdirSync(STEM_DIR)
      .filter((f) => f.startsWith('stem_tool_') && f.endsWith('.js') && !EXCLUDED_CONCURRENT.has(f))
      .sort();

    const bypassable = [];
    for (const f of files) {
      const lines = fs.readFileSync(path.join(STEM_DIR, f), 'utf8').split(/\r?\n/);
      lines.forEach((l, i) => {
        if (/\/\^(?:\(\?:)?[\[\]\\a-zA-Z0-9\s*+-]*\[[^\]]*(?:=\+|=-\+|=\+@|\+=-|@)[-\w\\|]*\]/.test(l) && /["']'["']\s*\+/.test(l)) {
          if (!l.includes(FULL_RE)) {
            bypassable.push(`${f}:${i + 1}: ${l.trim().slice(0, 120)}`);
          }
        }
      });
    }
    expect(bypassable).toEqual([]);
  });

  it('verifies full formula neutralization behavior against NBSP, BOM, VT, FF, pipe, tab, and classic triggers', () => {
    const re = /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/;
    const dangerous = [
      '=SUM(A1:A2)',
      '+cmd|"/c calc"!A0',
      '-2+3+cmd',
      '@SUM(1+1)',
      '|/bin/sh',
      '  =HYPERLINK("http://evil")',
      '\u00A0=1+1',
      '\uFEFF=1+1',
      '\v=1+1',
      '\f+1+1',
      '\tfoo',
      '\rfoo',
      '\nfoo',
    ];
    for (const sample of dangerous) {
      expect(re.test(sample), `should match dangerous payload: ${JSON.stringify(sample)}`).toBe(true);
    }
    expect(re.test('Normal student note')).toBe(false);
    expect(re.test('42.5')).toBe(false);
  });

  it('hardens CSP, referrer, light-mode print CSS, and openSafePopup fallbacks across Wave 12 STEM print tools', () => {
    const popupTools = [
      ['stem_lab/stem_tool_fractions.js', 'fraction-strips-template.html'],
      ['stem_lab/stem_tool_roadready.js', 'roadready-certificate.html'],
      ['stem_lab/stem_tool_playlab.js', 'playlab-trading-card.html'],
      ['stem_lab/stem_tool_dinolab.js', 'dinolab-trading-card.html'],
      ['stem_lab/stem_tool_geosandbox.js', 'geosandbox-prism-net.html'],
      ['stem_lab/stem_tool_birdlab.js', 'birdlab-spotters-diary.html'],
      ['stem_lab/stem_tool_companionplanting.js', 'companion-planting-portfolio.html'],
      ['stem_lab/stem_tool_openbim.js', 'openbim-project-brief.html'],
      ['stem_lab/stem_tool_renewables.js', 'renewables-print-pack.html'],
      ['stem_lab/stem_tool_citylab.js', 'citylab-plan-memo.html'],
      ['stem_lab/stem_tool_printingpress.js', 'printingpress-certificate.html'],
      ['stem_lab/stem_tool_geometryworld.js', 'geometryworld-worksheet.html'],
      ['stem_lab/stem_tool_gisstudio.js', 'gis-studio-evidence-report.html'],
    ];
    for (const [rel, fallbackName] of popupTools) {
      const src = read(rel);
      expect(src, `${rel} should route popup through openSafePopup`).toContain('openSafePopup(');
      expect(src, `${rel} should specify fallback filename ${fallbackName}`).toContain(fallbackName);
      expect(src, `${rel} should force print-color-adjust:exact`).toContain('print-color-adjust');
    }

    const htmlOnlyTools = [
      'stem_lab/stem_tool_circuit.js',
      'stem_lab/stem_tool_scaleexplorer.js',
      'stem_lab/stem_tool_perception.js',
      'stem_lab/stem_tool_raptorhunt.js',
      'stem_lab/stem_tool_aquaculture.js',
    ];
    for (const rel of htmlOnlyTools) {
      const src = read(rel);
      expect(src, `${rel} must set object-src none`).toMatch(/object-src\s+(?:\\'|&#39;|')none(?:\\'|&#39;|')/);
      expect(src, `${rel} must set no-referrer`).toContain('no-referrer');
      expect(src, `${rel} must set print-color-adjust:exact`).toContain('print-color-adjust:exact');
    }

    // Verify LifeSkills preserves its origin-checked 3D walkthrough opener bridge
    const ls = read('stem_lab/stem_tool_lifeskills.js');
    expect(ls).toContain('lifeSkills3dOriginAllowed(event.origin)');
    expect(ls).toContain("openSafePopup(html, 'interview-prep-packet.html')");
  });
});
