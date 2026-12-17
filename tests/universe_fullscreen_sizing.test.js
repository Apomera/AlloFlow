import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Universe STEM tool fullscreen sizing', () => {
  const src = readFileSync(resolve('stem_lab/stem_tool_universe.js'), 'utf8');

  it('overrides inline 42vh/480px clamp on .uni-scene in native and fallback fullscreen', () => {
    expect(src).toContain(
      '[data-universe-tool] .uni-scene:is(:fullscreen,:-webkit-full-screen,[data-allo-fullscreen-active]){width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;min-height:0!important;border-radius:0!important;margin:0!important;}'
    );
    expect(src).toContain(
      '[data-universe-tool] .uni-scene:is(:fullscreen,:-webkit-full-screen,[data-allo-fullscreen-active])>canvas{width:100%!important;height:100%!important;flex:1 1 auto!important;}'
    );
  });

  it('fills 100vw x 100vh and handles webkitfullscreenchange + resize on .uf-stage', () => {
    expect(src).toContain(
      '[data-universe-tool] .uf-stage:is(:fullscreen,:-webkit-full-screen,[data-allo-fullscreen-active]){width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;min-height:0!important;border-radius:0!important;margin:0!important;}'
    );
    expect(src).toContain("document.addEventListener('webkitfullscreenchange',fullChanged)");
    expect(src).toContain("window.dispatchEvent(new Event('resize'))");
  });

  it('keeps mirrored copies of stem_tool_universe.js identical', () => {
    for (const copy of [
      'desktop/web-app/public/stem_lab/stem_tool_universe.js',
      'desktop/web-app/build/stem_lab/stem_tool_universe.js',
      'desktop/app-build/stem_lab/stem_tool_universe.js',
    ]) {
      expect(readFileSync(resolve(copy), 'utf8')).toBe(src);
    }
  });
});
