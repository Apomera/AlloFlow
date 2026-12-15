import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

// AlloFlow reaches a lot of learners inside a sandboxed embed (the Canvas surface),
// where the host's permissions policy refuses real fullscreen: requestFullscreen()
// rejects, or is missing outright. A tool that only calls the native API therefore has
// a fullscreen button that does nothing at all, with no message — which is exactly how
// this surfaced, twice, as a bug report about a specific tool rather than about the
// class. `stem_lab_module.js` carries the shared `window.__alloStemFS(el)` helper: it
// tries real fullscreen and falls back to a CSS fill-frame with Escape to leave.
//
// A tool that touches the native API must therefore do one of two things, and this
// pins which one each currently does. Adding a new tool that does neither fails here.
const STEM_DIR = resolve(process.cwd(), 'stem_lab');

// Tools that predate the shared helper and carry their own, more elaborate fallback.
// The value is the entry point that proves it — not a spelling of the whole approach.
const OWN_FALLBACK = {
  'stem_tool_physics.js': 'physFsMode',
  'stem_tool_particlelab3d.js': 'function enterCssFullscreen()',
  'stem_tool_fisherlab.js': 'useTheaterFallback',
  'stem_tool_brainatlas.js': '__brainAtlasFullscreenFallback',
  'stem_tool_galaxy.js': 'function galaxyFsEnterCss()',
  // e9c873328c: the dive view falls back to a window-filling 'fill' mode.
  'stem_tool_coralreef.js': "if (!req) { setMode('fill'); return; }",
  // 05426f677a: the score keeps its window-filling layout when native fullscreen is refused.
  'stem_tool_singing.js': 'el.requestFullscreen().catch(function () { /* the window-filling layout still applies */ })',
  // cf737513fd (12-12), registered 2026-12-14: Focus mode fills the window with CSS first, then asks for native
  // fullscreen and ignores a refusal or a missing API. The dedicated test below pins the whole path.
  'stem_tool_circuit.js': 'if(node.requestFullscreen)try{await node.requestFullscreen();}catch(_){}',
};

const toolFiles = readdirSync(STEM_DIR).filter((f) => /^stem_tool_.*\.js$/.test(f));

describe('STEM fullscreen never dead-ends in a sandboxed embed', () => {
  const usesNative = toolFiles.filter((f) => {
    const src = readFileSync(resolve(STEM_DIR, f), 'utf8');
    // Skip files where the only mention is a comment about the API.
    return /(?:^|[^/*\s])\s*\w*\.?requestFullscreen|requestFullscreen\s*\|\|/.test(src)
      && /\.requestFullscreen|RequestFullscreen/.test(src.replace(/\/\/[^\n]*/g, ''));
  });

  it('finds the tools that touch the native fullscreen API', () => {
    // A sanity floor: if this drops to zero the detection above has broken and every
    // assertion below would pass vacuously.
    expect(usesNative.length).toBeGreaterThanOrEqual(8);
  });

  usesNative.forEach((file) => {
    it(file + ' routes through the shared helper or carries its own fallback', () => {
      const src = readFileSync(resolve(STEM_DIR, file), 'utf8');
      const marker = OWN_FALLBACK[file];
      const ok = src.includes('__alloStemFS') || (marker && src.includes(marker));
      expect(ok, file + ' calls requestFullscreen with no fallback path: route it through '
        + 'window.__alloStemFS(el), or add its own fallback and register it in OWN_FALLBACK').toBe(true);
    });
  });

  it('circuit Focus mode fills the window before it asks for native fullscreen, and Escape leaves it', () => {
    const src = readFileSync(resolve(STEM_DIR, 'stem_tool_circuit.js'), 'utf8');
    // The CSS fill is switched on first, so a refused or missing native API still leaves a full-window lab.
    expect(src).toMatch(/expand\(true\);\s*if\(node\.requestFullscreen\)try\{await node\.requestFullscreen\(\);\}catch\(_\)\{\}/);
    expect(src).toMatch(/\(wide\?' cf-wide':''\)/);
    expect(src).toMatch(/\.cf-lab\.cf-wide\{position:fixed;[^}]*inset:0;[^}]*height:100dvh;width:100vw\}/);
    // Leaving: the same button toggles back, and Escape closes the CSS-only mode.
    expect(src).toContain("'aria-label':wide?'Exit focus mode':'Focus mode'");
    expect(src).toContain('else if(wide&&!document.fullscreenElement&&!targeted&&!chosen.length&&!line)expand(false);');
  });

  it('never blames the browser for a host policy', () => {
    // The embed refuses fullscreen; the browser supports it perfectly well. Telling a
    // learner their browser cannot do it sends them looking in the wrong place.
    toolFiles.forEach((file) => {
      const src = readFileSync(resolve(STEM_DIR, file), 'utf8');
      expect(src).not.toContain('Fullscreen is not available in this browser');
    });
  });

  it('keeps the shared helper itself intact', () => {
    const host = readFileSync(resolve(STEM_DIR, 'stem_lab_module.js'), 'utf8');
    expect(host).toContain('window.__alloStemFS = function(el)');
    // Falls back rather than giving up when the API is missing or refuses.
    expect(host).toContain("if (pr && pr.catch) pr.catch(function() { _stemFsEnter(el); });");
    expect(host).toContain("ev.key === 'Escape'");
    // The marker the tools read to show the right button label in fill-frame mode.
    expect(host).toContain("data-allo-fullscreen-active");
  });
});
