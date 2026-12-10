import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const read = (path) => readFileSync(path, 'utf8');

describe('STEM theme follow-up contract', () => {
  it('uses an executable retired-contract detector', () => {
    const retired = /\bctx\.darkMode\b/;
    expect(retired.test('ctx.darkMode')).toBe(true);
    expect(retired.test('ctx.isDark')).toBe(false);
  });

  it('keeps SSR, DOM fallback, and the shell marker on one theme contract', () => {
    const host = read('stem_lab/stem_lab_module.js');
    expect(host).toContain("if (typeof document === 'undefined') return 'light'");
    expect(host).toContain("if (!_stemTheme) _stemTheme = 'light'");
    expect(host).toContain("'data-stem-theme'");
    expect(host).toContain('allo-stem-theme-contract-css');
    expect(host).toContain('@media (forced-colors:active)');
  });

  it('wires Plate Tectonics host contrast through both interactive canvases', () => {
    const source = read('stem_lab/stem_tool_platetectonics.js');
    expect(source).toContain('darkMode: !!ctx.isDark || !!ctx.isContrast');
    // 09-30 replaced the isContrastRef/isDarkRef mirrors with a repaint that calls the
    // current render's draw (closing over isContrast) after every render.
    expect(source.includes('drawRef.current(ctx, sRef.current);'), 'repaint draws with the current render').toBe(true);
    expect(source.includes('useEffect(function() { if (repaintRef.current) repaintRef.current(); });'), 'a theme change repaints').toBe(true);
    expect(source.includes("ctx.strokeStyle = isContrast ? palette.border : (isDark ? 'rgba(148,163,184,0.18)'"), 'canvas strokes follow contrast').toBe(true);
    expect(source).toContain('bg.addColorStop(0, palette.bg)');
    expect(source).toContain('ctx.pal || null');
    expect(source).toContain("'data-plate-theme': isContrast ? 'contrast'");
  });

  it('makes Solar System follow the host while preserving a standalone fallback', () => {
    const source = read('stem_lab/stem_tool_solarsystem.js');
    expect(source).toContain('var isContrast = !!ctx.isContrast');
    expect(source).toContain('d.isDark != null ? !!d.isDark : !!ctx.isDark');
    expect(source).toContain('Theme follows AlloFlow');
    expect(source).not.toContain("isDark ? 'text-slate-200' : 'text-slate-200'");
  });

  it.each(['stem_lab/stem_tool_beehive.js', 'stem_lab/stem_tool_echotrainer.js'])('%s routes contrast through its dark structural palette', (file) => {
    const source = read(file);
    expect(source).toContain('isContrast');
    expect(source).toMatch(/isDark\s*=.*ctx\.isDark.*isContrast/);
  });
});

describe('companion live theme synchronization', () => {
  const launchers = ['alphafold', 'circuitshelf', 'datalab', 'moleculeshelf', 'simshelf', 'timeline', 'zoomgallery'];
  const pages = ['alphafold_explorer/alphafold_explorer.html', 'circuit_shelf/circuit_shelf.html', 'data_lab/data_lab.html', 'molecule_shelf/molecule_shelf.html', 'sim_shelf/sim_shelf.html', 'timeline_studio/timeline_studio.html', 'zoom_gallery/zoom_gallery.html'];

  it.each(launchers)('%s sends live host-theme changes to its open popup', (name) => {
    const source = read('stem_lab/stem_tool_' + name + '.js');
    expect(source).toContain("type: 'alloflow-theme-change'");
    // The post runs in an effect keyed on the host theme: ctx.theme itself, or (Zoom
    // Gallery v2) a value normalized directly from ctx.theme. 2026-11-07 (b3cdbac0a1) targets the
    // companion's own origin instead of '*' (bridge trust). fec534c0da moved the '*' fallback
    // into X_POST_TARGET (Data Lab: bridgeTarget()), with X_ORIGIN = 'null' for opaque origins.
    const effect = source.match(/postMessage\(\{ type: 'alloflow-theme-change', theme: \w+ \}, ([A-Z_]+_POST_TARGET|bridgeTarget\(\))\); \} catch \(_\) \{\}\r?\n\s*\}, \[([\w.]+)\]\);/);
    expect(effect, 'theme post must live in an effect keyed on the theme').not.toBeNull();
    const origin = effect[1] === 'bridgeTarget()' ? 'DATA_LAB_ORIGIN' : effect[1].replace(/_POST_TARGET$/, '_ORIGIN');
    const target = effect[1] === 'bridgeTarget()'
      ? new RegExp('function bridgeTarget\\(\\) \\{ return ' + origin + ' && ' + origin + " !== 'null' \\? " + origin + " : '\\*'; \\}")
      : new RegExp('var ' + effect[1] + ' = ' + origin + " !== 'null' \\? " + origin + " : '\\*';");
    expect(source, effect[1] + ' must fall back to * only for an opaque origin').toMatch(target);
    expect(source, origin + ' must be the companion URL origin').toMatch(new RegExp('var ' + origin + " = [\\s\\S]{0,120}?new URL\\([A-Z_]+_URL, [^\\n]*\\.origin;[\\s\\S]{0,120}?\\(\\w+ && \\w+ !== 'null'\\) \\? \\w+ : 'null'"));
    expect(effect[2] === 'ctx.theme' || new RegExp('var ' + effect[2] + ' = ctx\\.theme ').test(source), effect[2] + ' must derive from ctx.theme').toBe(true);
  });

  it.each(pages)('%s validates the opener and applies live theme messages', (file) => {
    const html = read(file);
    expect(html).toContain('function applyAlloFlowTheme(value)');
    expect(html).toContain('event.source !== window.opener');
    expect(html).toContain("data.type !== 'alloflow-theme-change'");
    expect(html).toContain('applyAlloFlowTheme(data.theme)');
  });
});
describe('companion live theme behavior', () => {
  const pages = [
    'alphafold_explorer/alphafold_explorer.html',
    'circuit_shelf/circuit_shelf.html',
    'data_lab/data_lab.html',
    'molecule_shelf/molecule_shelf.html',
    'sim_shelf/sim_shelf.html',
    'timeline_studio/timeline_studio.html',
    'zoom_gallery/zoom_gallery.html',
  ];

  it.each(pages)('%s applies an opener-sent theme without reloading', (file) => {
    const html = read(file);
    const match = html.match(/<script>\s*(\(function \(\) \{\s*function applyAlloFlowTheme[\s\S]*?\}\)\(\);)\s*<\/script>/);
    expect(match).not.toBeNull();
    const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
      url: 'https://example.test/companion?theme=light',
      runScripts: 'outside-only',
    });
    const opener = {};
    Object.defineProperty(dom.window, 'opener', { configurable: true, value: opener });
    dom.window.eval(match[1]);
    expect(dom.window.document.documentElement.dataset.theme).toBe('light');
    // 11-14 (4e4a4bf41b) and 274914f9d6 added isTrustedThemeOrigin to some pages: an unknown or
    // empty origin is ignored even from the opener, so this message comes from a hosted AlloFlow origin.
    if (html.includes('function isTrustedThemeOrigin(origin)')) {
      for (const origin of ['', 'https://evil.example']) {
        dom.window.dispatchEvent(new dom.window.MessageEvent('message', {
          data: { type: 'alloflow-theme-change', theme: 'contrast' },
          source: opener,
          origin,
        }));
        expect(dom.window.document.documentElement.dataset.theme, 'origin "' + origin + '" must be ignored').toBe('light');
      }
    }
    dom.window.dispatchEvent(new dom.window.MessageEvent('message', {
      data: { type: 'alloflow-theme-change', theme: 'contrast' },
      source: opener,
      origin: 'https://alloflow-cdn.pages.dev',
    }));
    expect(dom.window.document.documentElement.dataset.theme).toBe('contrast');
    expect(dom.window.document.documentElement.style.colorScheme).toBe('dark');
    dom.window.close();
  });
});