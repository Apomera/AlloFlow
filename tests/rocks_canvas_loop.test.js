import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const ROCKS_PATHS = [
  'stem_lab/stem_tool_rocks.js',
  'desktop/web-app/public/stem_lab/stem_tool_rocks.js',
];

describe('rocks canvas animation loops', () => {
  it('cleans up the landscape canvas loop, listeners, resize observer, and visibility listener', () => {
    ROCKS_PATHS.forEach((filePath) => {
      const source = readFileSync(filePath, 'utf8');

      // Cleanup still runs on real unmount, but from the module-scope stable ref
      // rather than a per-render inline closure (see the stable-ref test below).
      expect(source).toContain('if (_rocksLastCanvas && _rocksLastCanvas._rocksCleanup) { _rocksLastCanvas._rocksCleanup(); }');
      expect(source).toContain("window.matchMedia('(prefers-reduced-motion: reduce)').matches");
      expect(source).toContain('function isRocksHidden()');
      expect(source).toContain('function cancelRocksFrame()');
      expect(source).toContain('function scheduleRocksFrame()');
      expect(source).toContain('if (!rocksAlive || rocksMotionReduced() || animId || isRocksHidden()) return;');
      expect(source).toContain('animId = requestAnimationFrame(loop);');
      expect(source).toContain("document.addEventListener('visibilitychange', onRocksVisibilityChange);");
      expect(source).toContain("document.removeEventListener('visibilitychange', onRocksVisibilityChange);");
      expect(source).toContain('if (!canvasEl.isConnected) { canvasEl._rocksCleanup(); return; }');
      expect(source).toContain('if (!rocksMotionReduced()) tick++;');
      expect(source).toContain('if (rocksMotionReduced()) drawLandscape();');
      // WCAG 2.2.2: the flag is read per FRAME from the dataset, so the control
      // can stop the scene for a user who never set the OS preference.
      expect(source).toContain("return canvasEl.dataset.rocksMotionOff === '1';");
      expect(source).toContain('canvasEl._rocksSetMotion = function (off) {');
      expect(source).toContain('canvasEl._rocksRO = null;');
      expect(source).toContain('canvasEl._rocksCleanup = null;');
      expect(source).not.toContain('animId = requestAnimationFrame(loop);\\n\\n            }\\n\\n            animId = requestAnimationFrame(loop);');
    });
  });



  // ── Regression: the landscape canvas re-initialised every render ──
  // Same defect as the rock-cycle canvas, but with a heavier teardown: the ref
  // was `ref: function (el) { landscapeRef(el); ... }` — inline, so a new
  // identity on every commit. Every state update in the rocks tool cancelled the rAF
  // loop, removed the mousemove/click/keydown listeners, disconnected the
  // ResizeObserver, then rebuilt all of it with tick reset to 0 and hoverZone
  // dropped — so the landscape animation restarted and the hover highlight
  // vanished on every interaction.
  it('hands React an identity-stable landscape ref', () => {
    ROCKS_PATHS.forEach((filePath) => {
      const source = readFileSync(filePath, 'utf8');

      expect(source).toContain('function rocksLandscapeCanvasRef(canvasEl)');
      expect(source).toContain('ref: rocksLandscapeCanvasRef');
      expect(source).toContain('var _rocksInitBox = { fn: null };');
      expect(source).toContain('_rocksInitBox.fn = landscapeRef;');

      // The inline ref (and its per-render _onSelectRock rebind) must be gone.
      // Scoped to the landscape canvas — the quiz panel has its own harmless
      // inline focus ref that only reads a flag off the element.
      expect(source).not.toContain('landscapeRef(el);');
      expect(source).not.toContain('el._onSelectRock = function (rockId, type) {');

      // Zone clicks forward into the CURRENT render's closure, so binding the
      // element handler once at mount does not staleness-trap the callback.
      expect(source).toContain('var _rocksSelectBox = { fn: null };');
      expect(source).toContain('if (_rocksSelectBox.fn) _rocksSelectBox.fn(rockId, type);');
      expect(source).toContain('_rocksSelectBox.fn = function (rockId, type) {');

      // Initialising once per mount needs the 0x0 retry guard.
      expect(source).toContain('if (!canvasEl.offsetWidth || !canvasEl.offsetHeight)');
      expect(source).toContain('canvasEl._rocksSizeRetry = requestAnimationFrame(');
    });
  });

  // ── Regression: the transformation machine "got stuck" ──
  // updMulti / ROCKS_CHALLENGES / ROCKS_VOCAB were declared inside the `rocks`
  // tool body but referenced from the separately-registered `rockCycle` tool.
  // updMulti threw the instant the progress bar hit 100%, so
  // transformationAnimActive never went back to false: the Transform button
  // stayed disabled and no result ever rendered. ROCKS_VOCAB threw during RENDER
  // (in the rock-cycle quiz), and StemLab.renderTool swallows render throws and
  // returns null — which blanked the entire tool.
  it('declares the shared rock tables and updMulti where both tools can see them', () => {
    ROCKS_PATHS.forEach((filePath) => {
      const source = readFileSync(filePath, 'utf8');

      // Module scope = two-space indent, inside the top-level IIFE but outside
      // either registerTool() body.
      expect(source).toContain('\n  var ROCKS_CHALLENGES = [');
      expect(source).toContain('\n  var ROCKS_VOCAB = {');

      // ...and exactly one definition of each, so the two tools cannot drift.
      expect(source.match(/var ROCKS_CHALLENGES = \[/g)).toHaveLength(1);
      expect(source.match(/var ROCKS_VOCAB = \{/g)).toHaveLength(1);


      // The old challenge `check` closures read the rocks tool's `d`, which is
      // exactly what could not be hoisted. State must now come in as a param.
      expect(source).not.toContain('var st = s || d || {};');
    });
  });


  // The machine became Rocks & Minerals' "Rock's journey" (2026-11-29); its
  // field-note table still backs that mode's fallback and chips.
  it('keeps the transformation table the journey falls back on', () => {
    ROCKS_PATHS.slice(0, 1).forEach((filePath) => {
      const source = readFileSync(filePath, 'utf8');
      expect(source).toContain('var RC_TRANSFORMS = {');
      expect(source).toContain("product: 'Quartzite'");
      expect(source).toContain("product: 'Marble'");
      expect(source).toContain("product: 'Gneiss'");
      const table = source.slice(source.indexOf('var RC_TRANSFORMS = {'));
      ['granite', 'basalt', 'sandstone', 'limestone', 'shale', 'slate', 'marble', 'gneiss'].forEach((id) => {
        expect(table, `${id} has no row in RC_TRANSFORMS`).toMatch(new RegExp('\\n\\s+' + id + ': \\{'));
      });
      expect(source).toContain("role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 4");
    });
  });
});
