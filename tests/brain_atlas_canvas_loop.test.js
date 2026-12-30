import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const BRAIN_ATLAS_PATHS = [
  'stem_lab/stem_tool_brainatlas.js',
  'desktop/web-app/public/stem_lab/stem_tool_brainatlas.js',
];

describe('brain atlas canvas loops', () => {
  it('manages the main atlas canvas lifecycle through a visibility-aware scheduler', () => {
    BRAIN_ATLAS_PATHS.forEach((filePath) => {
      const source = readFileSync(filePath, 'utf8');

      expect(source).toContain('window.StemLab.setupHiDPI(canvas, atlasW, atlasH);');
      expect(source).toContain('if (window.__alloBrainAtlasCanvasCleanup) window.__alloBrainAtlasCanvasCleanup();');
      expect(source).toContain('if (canvas._brainCleanup) canvas._brainCleanup();');
      expect(source).toContain('function cleanupBrainCanvas()');
      expect(source).toContain('function isBrainAtlasHidden()');
      expect(source).toContain('function cancelBrainFrame()');
      expect(source).toContain('function scheduleBrainFrame()');
      expect(source).toContain('if (!brainAlive || brainMotionReduced || canvas._brainAnim || isBrainAtlasHidden()) return;');
      expect(source).toContain('canvas._brainAnim = requestAnimationFrame(drawBrainFrame);');
      expect(source).toContain('if (!brainMotionReduced) canvas._brainTick++;');
      expect(source).toContain("document.addEventListener('visibilitychange', onBrainAtlasVisibilityChange);");
      expect(source).toContain("document.removeEventListener('visibilitychange', onBrainAtlasVisibilityChange);");
      expect(source).toContain('if (!canvas.isConnected) { cleanupBrainCanvas(); return; }');
      expect(source).not.toContain('if (canvas._brainAnim && canvas._brainViewKey === _cacheKey) return;');
    });
  });

  it('wraps selected-region callouts and clamps them inside the canvas', () => {
    BRAIN_ATLAS_PATHS.forEach((filePath) => {
      const source = readFileSync(filePath, 'utf8');

      expect(source).toContain('function brainAtlasEllipsizeCanvasText(text, maxWidth)');
      expect(source).toContain('function brainAtlasWrapCanvasLabel(text, maxWidth, maxLines)');
      // Pin the BEHAVIOUR (a width cap proportional to the canvas), not the
      // tuning. The literals moved 260 -> 280 and 0.42 -> 0.44 and the exact
      // string went stale, though nothing about the wrapping had changed.
      expect(source).toMatch(/var pillMaxWidth = Math\.min\([^,\n]+, W \* [\d.]+\);/);
      // The pill used to be clamped inline via pillX/pillY. Those locals now
      // live inside brainAtlasFindRegionLabelPlacement, which also does
      // collision avoidance — a strictly better implementation of the same
      // guarantee. What matters is that a pill is still clamped to the canvas
      // with the same margins, under whatever name.
      expect(source).toMatch(/Math\.max\(8, Math\.min\(W - pillW - 8,/);
      expect(source).toMatch(/Math\.max\(8, Math\.min\(H - pillH - 24,/);
      expect(source).toContain('labelLines.forEach(function (line, lineIndex)');
      expect(source).toContain("var rawViewLabel = currentView.name.toUpperCase() + ' VIEW';");
      expect(source).toContain('var viewLabel = brainAtlasEllipsizeCanvasText(rawViewLabel, Math.max(80, W - 40));');
      expect(source).not.toContain('ctx.fillText(r.name, isRight ? pillX + tw + 5 : pillX + 5, py + 3);');
    });
  });

  it('wraps dense diagram headings in a consistent safe-margin card', () => {
    BRAIN_ATLAS_PATHS.forEach((filePath) => {
      const source = readFileSync(filePath, 'utf8');
      const headingCalls = source.match(/brainAtlasDrawCanvasHeading\('/g) || [];

      expect(source).toContain('function brainAtlasDrawCanvasHeading(title, subtitle, palette)');
      expect(headingCalls).toHaveLength(0);
      expect(source).toContain('brainAtlasDrawCanvasHeading(scene.title, scene.sub, { accent: scene.accent })');
      expect(source).toContain('var panelX = 24, panelY = 14, panelW = Math.max(120, W - 48);');
      expect(source).toContain('var panelH = Math.max(76, Math.min(96, H * 0.13));');
      expect(source).toContain('var maxTextWidth = Math.max(80, panelW - 52);');
      expect(source).toContain('var titleLines = brainAtlasWrapCanvasLabel(title, maxTextWidth, 2);');
      expect(source).toContain('var subtitleLines = subtitle ? brainAtlasWrapCanvasLabel(subtitle, maxTextWidth, 2) : [];');
      expect(source).toContain('titleLines.forEach(function (line)');
      expect(source).not.toContain("ctx.fillText('Visual pathway and field cuts', W * 0.5, H * 0.055);");
    });
  });
  it('paints the neuron, connection, myth and signal pages with the shared picture engine', () => {
    BRAIN_ATLAS_PATHS.forEach((filePath) => {
      const source = readFileSync(filePath, 'utf8');

      // One engine measures, wraps and separates every name, so no page keeps its own label code.
      expect(source.match(/function drawScene\(\)/g)).toHaveLength(1);
      ['isNeuron', 'isSynapse', 'isNeuromyths', 'isJourney'].forEach(flag => {
        expect(source).toContain(`            if (currentView.${flag}) {\n`);
        expect(source).not.toContain(`} else if (currentView.${flag}) {`);
      });
      ['brainAtlasDrawDecoderChip', 'brainAtlasDrawPathLabel', 'brainAtlasDrawLegendGrid', 'brainAtlasDrawCompactCanvasHeading'].forEach(name => expect(source).not.toContain(name));
      // Moving parts of these pages lie under the names, never over them.
      expect(source.match(/liveFirst: true/g)).toHaveLength(2);
      expect(source).toContain('if (scene.liveFirst) paintLive();');
      expect(source).toContain('if (!scene.liveFirst) paintLive();');
    });
  });
  it('cleans up the EEG brainwave mini-canvas instead of leaving a detached loop running', () => {
    BRAIN_ATLAS_PATHS.forEach((filePath) => {
      const source = readFileSync(filePath, 'utf8');

      expect(source).toContain('if (window.__alloBrainwaveCanvasCleanup) window.__alloBrainwaveCanvasCleanup();');
      expect(source).toContain('if (canvas._bwCleanup) canvas._bwCleanup();');
      expect(source).toContain('function cleanupBrainwaveCanvas()');
      expect(source).toContain('function isBrainwaveHidden()');
      expect(source).toContain('function cancelBrainwaveFrame()');
      expect(source).toContain('function scheduleBrainwaveFrame()');
      expect(source).toContain('if (!bwAlive || prefersReducedMotion || canvas._bwAnimFrame || isBrainwaveHidden()) return;');
      expect(source).toContain('canvas._bwAnimFrame = requestAnimationFrame(drawFrame);');
      expect(source).toContain('if (!prefersReducedMotion) tick += 0.8;');
      expect(source).toContain("document.addEventListener('visibilitychange', onBrainwaveVisibilityChange);");
      expect(source).toContain("document.removeEventListener('visibilitychange', onBrainwaveVisibilityChange);");
      expect(source).toContain('if (!canvas.isConnected) { cleanupBrainwaveCanvas(); return; }');
      expect(source).toContain('scheduleBrainwaveFrame();');
      expect(source).not.toContain('canvas._bwCleanup = function () { cancelAnimationFrame(canvas._bwAnimFrame); canvas._bwAnimFrame = null; };');
    });
  });
});
