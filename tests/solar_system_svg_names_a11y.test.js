import { beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const SOURCE = 'stem_lab/stem_tool_solarsystem.js';
const MIRROR = 'desktop/web-app/public/stem_lab/stem_tool_solarsystem.js';

describe('Solar System SVG accessible names', () => {
  beforeEach(() => {
    resetStemLab();
    loadTool(SOURCE, 'solarSystem');
  });

  it('keeps the canonical source and deployed mirror byte-identical', () => {
    expect(readFileSync(MIRROR, 'utf8')).toBe(readFileSync(SOURCE, 'utf8'));
  });

  it('gives every SVG declaration an accessible name or marks it explicitly decorative', () => {
    // Same rule as the canvas scanner: an icon or a drawing inside a role="img" wrapper
    // that already carries the label is hidden with aria-hidden, not named twice.
    const lines = readFileSync(SOURCE, 'utf8').split(/\r?\n/);
    const svgLines = lines.filter((line) => /h\(\s*['"]svg['"]|createElement\(\s*['"]svg['"]/.test(line));
    expect(svgLines.length).toBeGreaterThan(0);
    const decorative = (line) => /createElement\(\s*'svg',\s*\{[^}]*'aria-hidden':\s*(true|'true')|h\('svg',\s*\{[^}]*'aria-hidden':\s*(true|'true')/.test(line);
    expect(svgLines.filter((line) => !line.includes('aria-label') && !decorative(line))).toEqual([]);
    expect(svgLines.filter((line) => line.includes('aria-label')).length, 'named SVGs still dominate').toBeGreaterThan(svgLines.filter(decorative).length);
  });

  it('reuses visible localized mini-tool titles instead of generic names', () => {
    const source = readFileSync(SOURCE, 'utf8');
    expect(source).toContain("'aria-label': __alloT('stem.solarsystem.moon_phase_dial'");
    expect(source).toContain("'aria-label': __alloT('stem.solarsystem.crater_counter'");
    expect(source).toContain("'aria-label': __alloT('stem.solarsystem.famous_nebulae'");
    expect(source).toContain("'aria-label': __alloT('stem.solarsystem.kepler_inquiry_orbit_visualization'");
  });

  it('renders only named SVGs in representative planet and Orrery views', () => {
    const views = [
      { tutorialDismissed: true, selectedPlanet: 'stem.solar_sys.earth', showStellarEvo: true },
      { tutorialDismissed: true, selectedPlanet: 'stem.solar_sys.earth', showOrbital: true },
      { tutorialDismissed: true, orreryMode: true, orr_tab: 8 },
      { tutorialDismissed: true, orreryMode: true, orr_tab: 0, orr_sel: 'mercury', orr_paused: true },
    ];
    let renderedSvgCount = 0;
    let decorativeSvgCount = 0;
    // 2026-12-14: same rule as the declaration check above (named, or explicitly decorative). 311a3ff572
    // (12-13) added the phase dial to the 3D view: a drawing hidden with aria-hidden beside its visible
    // "Phase angle" readout. A hidden drawing must sit in a container whose text carries its meaning.
    const decorative = (svg) => svg.getAttribute('aria-hidden') === 'true' && !svg.hasAttribute('aria-label') && !svg.hasAttribute('aria-labelledby');
    for (const state of views) {
      document.body.innerHTML = renderTool('solarSystem', { solarSystem: state });
      const svgs = [...document.querySelectorAll('svg')];
      renderedSvgCount += svgs.length;
      for (const svg of svgs.filter(decorative)) {
        decorativeSvgCount++;
        expect(svg.hasAttribute('role'), svg.outerHTML).toBe(false);
        expect(svg.parentElement.textContent.trim(), svg.outerHTML).not.toBe('');
      }
      expect(svgs.filter((svg) => {
        const direct = (svg.getAttribute('aria-label') || '').trim();
        const labels = (svg.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean);
        const referenced = labels.length > 0 && labels.every(id => document.getElementById(id)?.textContent?.trim());
        return !decorative(svg) && !direct && !referenced;
      }).map((svg) => svg.outerHTML)).toEqual([]);
    }
    expect(renderedSvgCount).toBeGreaterThan(0);
    expect(renderedSvgCount - decorativeSvgCount, 'named SVGs still dominate').toBeGreaterThan(decorativeSvgCount);
  });
});
