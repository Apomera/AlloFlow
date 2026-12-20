import { describe, expect, it } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { sliceBetween, indexOfOrThrow } from './helpers/anchored_slice.js';

const files = [
  path.resolve(process.cwd(), 'stem_lab/stem_tool_archstudio.js'),
  path.resolve(process.cwd(), 'desktop/web-app/public/stem_lab/stem_tool_archstudio.js'),
];

describe('ArchStudio accessibility parity', () => {
  it('exposes the pressed state of every header pill as a real button', () => {
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      const pillHelper = sliceBetween(source, 'var pillBtn = function', 'var cameraBtn = function', { file, label: 'pillBtn' });
      expect(pillHelper).toMatch(/type:\s*'button'/);
      expect(pillHelper).toMatch(/'aria-pressed':\s*!*isActive/);
    }
  });

  it('names share, authoring, and color controls', () => {
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      expect(source).toContain("'aria-label': t('stem.archstudio.share_code', 'Share code to copy')");
      expect(source).toContain("'aria-label': t('stem.archstudio.custom_color', 'Custom color')");
      expect(source).toContain("'aria-label': t('stem.archstudio.hypothesis', 'Structural stability hypothesis')");
      expect(source).toContain("'aria-label': t('stem.archstudio.explanation', 'Explain structural stability')");
      expect(source).toContain("'aria-label': t('stem.archstudio.screenshot', 'Screenshot')");
      expect(source).toContain("'aria-label': 'Use custom color ' + c");
    }
  });

  it('names picker, mirror, duplicate, and saved-build controls', () => {
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      expect(source).toContain("'aria-label': m.label + ' mode'");
      expect(source).toContain("'aria-pressed': modeActive");
      expect(source).toContain('var modeActive = mode === m.id');
      expect(source).toContain("'aria-label': __alloAST('stem.archstudio.a11y_mirror_entire_build_across_the_x_axis', 'Mirror entire build across the X axis'");
      expect(source).toContain("'aria-label': __alloAST('stem.archstudio.a11y_mirror_entire_build_across_the_z_axis', 'Mirror entire build across the Z axis'");
      expect(source).toContain("'aria-label': 'Load saved build ' + item.name");
      expect(source).toContain("'aria-label': 'Delete saved build ' + item.name");
      expect(source).toContain("'aria-label': t('stem.archstudio.copy_upward', 'Copy upward')");
      expect(source).toContain("'aria-label': __alloAST('stem.archstudio.a11y_selected_block_inspector', 'Selected block inspector'");
      expect(source).toContain("label: 'Move selected block right along X'");
      expect(source).toContain("'aria-label': move.label");
      expect(source).toContain("'aria-label': __alloAST('stem.archstudio.a11y_duplicate_selected_block_above', 'Duplicate selected block above'");
      expect(source).toContain("'aria-label': __alloAST('stem.archstudio.a11y_apply_current_properties_to_selected_block', 'Apply current properties to selected block'");
      expect(source).toContain("'aria-label': __alloAST('stem.archstudio.a11y_delete_selected_block', 'Delete selected block'");
      expect(source).toContain("'aria-selected': isSelected");
      expect(source).toContain("'aria-label': s.label + ' shape'");
      expect(source).toContain("'aria-label': 'Use ' + m.label + ' material'");
      expect(source).toContain("'aria-label': 'Use ' + r.label + ' rotation'");
      expect(source).toContain("'aria-hidden': 'true', style: { width: 22");
      expect(source).toContain("el('span', null, 'Color '");
      expect(source).toContain("normalizeArchRotation(selectedBlock.rotation) + '\\u00B0'");
      expect(source).toContain("'data-arch-selection-chip': 'true', 'aria-hidden': 'true'");
      expect(source).toContain('minHeight: 28');
      expect(source).toContain('minHeight: 32');
      expect(source).toContain('minHeight: 34');
      expect(source).toContain('var focusArchStudioRegion = function ()');
      expect(source).toContain("announceToSR(__alloAST('stem.archstudio.sr_block_selection_cleared', 'Block selection cleared.')");
      expect(source).toContain('var authoringShortcutSurface =');
      expect(source).not.toContain("(k === 'Delete' || k === 'Backspace')");
      expect(source).toContain('new T.EdgesGeometry(shapeGeo');
      expect(source).toContain('selectionMesh = new T.LineSegments(selectionEdges, new T.LineBasicMaterial');
      expect(source).toContain('selectionMesh.rotation.y = ((selected.rotation || 0) % 360) * DEG');
      expect(source).toContain('scene.add(selectionMesh)');
      expect(source).toContain('disabled: showReplay || !blocks.length');
    }
  });

  it('gives each glyph-only replay transport button a localized accessible name', () => {
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      for (const key of ['replay_first', 'replay_previous', 'replay_next', 'replay_last']) {
        expect(source).toContain(`'aria-label': t('stem.archstudio.${key}'`);
      }
    }
  });

  it('provides named keyboard-accessible controls for the three-dimensional camera', () => {
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      expect(source).toContain("'aria-label': __alloAST('stem.archstudio.a11y_three_dimensional_camera_controls', 'Three-dimensional camera controls'");
      for (const label of ['Rotate view left', 'Rotate view right', 'Tilt view up', 'Tilt view down', 'Zoom in', 'Zoom out', 'Reset three-dimensional view']) {
        // Bare, or wrapped in t() with the same English fallback.
        expect(source).toMatch(new RegExp(`cameraBtn\\((?:t\\('stem\\.archstudio\\.[a-z0-9_]+', )?'${label}'`));
      }
      expect(source).toContain("ArrowLeft: 'left'");
      expect(source).toContain("Home: 'reset'");
    }
  });

  it('uses a described semantic grid with one roving keyboard stop', () => {
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      expect(source).toContain("'data-arch-grid': 'true'");
      expect(source).toContain("'aria-describedby': 'arch-grid-help'");
      expect(source).toContain("'aria-readonly': showReplay");
      expect(source).toContain("'aria-rowcount': rows");
      expect(source).toContain("'aria-colcount': cols");
      expect(source).toContain("role: 'row'");
      expect(source).toContain("role: 'gridcell'");
      expect(source).toContain('tabIndex: x === cursorX && z === cursorZ ? 0 : -1');
      expect(source).toContain('onGridCellKeyDown(ev, x, z)');
      expect(source).toContain("var cellName = b ? (b.material || 'stone') + ' ' + (b.shape || 'block')");
      expect(source).toContain('Arrow keys move between cells');
      expect(source).toContain('openArchGridForKeyboard();');
    }
  });

  it('names shape, optional-color, and filter choices and exposes their selected state', () => {
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');

      const shapePalette = sliceBetween(source, '// Shape palette', '// Rotation selector', { file, label: 'shape palette' });
      expect(shapePalette).toContain("'aria-label': s.label + ' shape'");
      expect(shapePalette).toContain("'aria-pressed': activeShape === s.id");

      // Stale '// ── Cross-Section Slicer' end anchor removed in an earlier sidebar refactor;
      // tighten to the actual next sidebar section so this slice fails closed.
      const optionalColors = sliceBetween(source, "className: 'arch-color-grid'", '// Mirror / Symmetry tools', { file, label: 'optional color grid' });
      expect(optionalColors).toMatch(/'aria-label':\s*'Use (?:custom color|colour) '\s*\+\s*c(?:\.toUpperCase\(\))?/);
      expect(optionalColors).toMatch(/'aria-pressed':\s*(?:activeColor|customColor)\s*===\s*c/);

      const filters = sliceBetween(source, 'function renderFilterPanel()', 'function replayText(', { file, label: 'renderFilterPanel' });
      expect(filters).toContain("'aria-label': __alloAST('stem.archstudio.a11y_show_all_materials', 'Show all materials'");
      expect(filters).toContain("'aria-pressed': !filterMaterial");
      expect(filters).toContain("'aria-label': 'Filter by ' + m.label + ' material'");
      expect(filters).toContain("'aria-pressed': filterMaterial === m.id");
      expect(filters).toContain("'aria-label': __alloAST('stem.archstudio.a11y_show_all_shapes', 'Show all shapes'");
      expect(filters).toContain("'aria-pressed': !filterShape");
      expect(filters).toContain("'aria-label': 'Filter by ' + s.label + ' shape'");
      expect(filters).toContain("'aria-pressed': filterShape === s.id");
    }
  });

  it('exposes the Active View dock as a named group with labeled removable settings', () => {
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      const chipStart = indexOfOrThrow(source, 'var activeViewChips = []', { file, label: 'activeViewChips' });
      const dockStart = indexOfOrThrow(source, "activeViewChips.length > 0 && el('div'", { from: chipStart, file, label: 'active view dock' });
      const dockEnd = indexOfOrThrow(source, '// Analysis overlay', { from: dockStart, file, label: 'analysis overlay' });
      const chips = sliceBetween(source, 'var activeViewChips = []', 'var resetArchView', { file, label: 'activeViewChips..resetArchView' });
      const dock = source.slice(dockStart, dockEnd);

      expect(dockStart).toBeGreaterThan(chipStart);
      expect(dockEnd).toBeGreaterThan(dockStart);
      for (const [id, label] of [
        ['layer', 'Show all floor layers'],
        ['slice', 'Clear Z cross-section'],
        ['material', 'Clear material filter'],
        ['shape', 'Clear shape filter'],
        ['heatmap', 'Turn off load heatmap'],
        ['replay', 'Exit construction replay'],
        ['blueprint', 'Exit blueprint view'],
      ]) {
        expect(chips).toContain(`id: '${id}'`);
        expect(chips).toContain(`clearLabel: '${label}'`);
      }
      expect(dock).toContain("'data-arch-view-hud': 'true'");
      expect(dock).toMatch(/role:\s*'group'/);
      expect(dock).toContain("'aria-label': mainUse3d ? 'Active view settings' : 'Three-dimensional view settings'");
      expect(dock).toContain("mainUse3d ? '\\uD83D\\uDC41 Active View \\u2022 '");
      expect(dock).toContain(": '\\uD83D\\uDC41 3D View Settings'");
      expect(dock).toContain("'aria-label': chip.clearLabel");
      expect(dock).toContain("'aria-hidden': 'true'");
      expect(dock).toContain("'data-arch-reset-view': 'true'");
      expect(dock).toContain("'aria-label': __alloAST('stem.archstudio.a11y_reset_layer_slice_filters_heatmap_replay_and_bl', 'Reset layer, slice, filters, heatmap, replay, and blueprint view settings'");
    }
  });

  it('links selected-object inspector sections and palette groups to visible names', () => {
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      const inspectorStart = source.indexOf("selectedBlock && el('section'");
      const inspectorEnd = source.indexOf('// Shape palette', inspectorStart);
      const inspector = source.slice(inspectorStart, inspectorEnd);

      expect(inspectorStart).toBeGreaterThanOrEqual(0);
      expect(inspectorEnd).toBeGreaterThan(inspectorStart);
      expect(inspector).toContain("'data-arch-inspector': 'true'");
      expect(inspector).toContain("'data-arch-selected-key': selectedBlockKey");
      expect(inspector).toContain("'aria-labelledby': 'arch-selected-heading'");
      expect(inspector).toContain("id: 'arch-selected-heading'");
      for (const [hook, label] of [
        ['data-arch-inspector-coordinates', 'Selected object coordinates'],
        ['data-arch-inspector-moves', 'Move selected object one cell'],
        ['data-arch-inspector-actions', 'Selected object actions'],
      ]) {
        expect(inspector).toContain(`'${hook}': 'true'`);
        // Built from the table above, so it has to accept the keyed form as
        // well as a bare literal. The English is still named exactly.
        expect(inspector).toMatch(
          new RegExp("'aria-label': (?:__alloAST\\('[^']+', )?'" + label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + "'")
        );
      }
      expect((inspector.match(/role:\s*'group'/g) || [])).toHaveLength(3);

      for (const headingId of ['arch-shapes-heading', 'arch-rotation-heading', 'arch-materials-heading', 'arch-colors-heading']) {
        const headingStart = source.indexOf(`id: '${headingId}'`, inspectorEnd);
        const groupStart = source.indexOf("role: 'group'", headingStart);
        const groupEnd = source.indexOf('style:', groupStart);
        expect(headingStart).toBeGreaterThan(inspectorEnd);
        expect(groupStart).toBeGreaterThan(headingStart);
        expect(source.slice(groupStart, groupEnd)).toContain(`'aria-labelledby': '${headingId}'`);
      }
    }
  });

  it('scopes hover, press, and focus-visible feedback to Architecture Studio controls', () => {
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      const styleStart = source.indexOf("el('style', null,");
      const styleEnd = source.indexOf('// ── Header', styleStart);
      const scopedStyles = source.slice(styleStart, styleEnd);

      expect(styleStart).toBeGreaterThanOrEqual(0);
      expect(styleEnd).toBeGreaterThan(styleStart);
      expect(scopedStyles).toContain('#arch-studio-region button:not(:disabled):hover');
      expect(scopedStyles).toContain('#arch-studio-region button:not(:disabled):active');
      expect(scopedStyles).toContain('#arch-studio-region button:focus-visible');
      expect(scopedStyles).toContain('outline:2px solid #38bdf8');
      expect(source).toContain('@media (prefers-reduced-motion: reduce)');
    }
  });

  it('uses finite attention motion for the challenge claim control', () => {
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      const claimStart = source.indexOf('justCompleted && challengeProgress');
      const claimEnd = source.indexOf('// Gallery Panel', claimStart);
      const claimControl = source.slice(claimStart, claimEnd);
      const animation = claimControl.match(/animation:\s*'([^']+)'/);

      expect(claimStart).toBeGreaterThanOrEqual(0);
      expect(claimEnd).toBeGreaterThan(claimStart);
      expect(animation).toBeTruthy();
      expect(animation[1]).not.toMatch(/\binfinite\b/i);
      expect(animation[1]).toMatch(/\s[1-9]\d*\s*$/);
    }
  });

  it('marks the three-dimensional loader as a busy live status', () => {
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      const loaderStart = source.indexOf('mainUse3d && !archGlLive &&');
      const loaderEnd = source.indexOf('!mainUse3d && renderBuildGrid()', loaderStart);
      const loader = source.slice(loaderStart, loaderEnd);

      expect(loaderStart).toBeGreaterThanOrEqual(0);
      expect(loaderEnd).toBeGreaterThan(loaderStart);
      expect(loader).toMatch(/role:\s*'status'/);
      expect(loader).toMatch(/'aria-live':\s*'polite'/);
      expect(loader).toMatch(/'aria-busy':\s*(?:'true'|true)/);
      expect(loader).toContain('Open Floor Grid');
    }
  });

  it('exposes AI work as a busy region with a visible live loading status', () => {
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      const aiStart = source.indexOf('// AI Architect overlay');
      const aiEnd = source.indexOf('// Bottom stats bar', aiStart);
      const aiPanel = source.slice(aiStart, aiEnd);

      expect(aiStart).toBeGreaterThanOrEqual(0);
      expect(aiEnd).toBeGreaterThan(aiStart);
      expect(aiPanel).toMatch(/role:\s*'region'/);
      expect(aiPanel).toContain("'aria-label': __alloAST('stem.archstudio.a11y_ai_architect_advice', 'AI Architect advice'");
      expect(aiPanel).toContain("'aria-busy': aiLoading");
      expect(aiPanel).toMatch(/aiLoading\s*&&\s*el\('div',\s*\{\s*role:\s*'status'/);
      expect(aiPanel).toMatch(/'aria-live':\s*'polite'/);
      expect(aiPanel).toContain('Refreshing advice for this build');
      expect(aiPanel).toContain('Analyzing your structure');
    }
  });

  it('clears stale three-dimensional previews before keyboard tool changes', () => {
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      const handlerStart = source.indexOf('function onArchKey');
      const handlerEnd = source.indexOf("return el('div',", handlerStart);
      const handler = source.slice(handlerStart, handlerEnd);

      expect(handlerStart).toBeGreaterThanOrEqual(0);
      expect(handlerEnd).toBeGreaterThan(handlerStart);
      for (const [key, mode] of [['p', 'place'], ['e', 'erase'], ['a', 'paint'], ['i', 'pick']]) {
        expect(handler).toContain(`(k === '${key}' || k === '${key.toUpperCase()}') && authoringShortcutSurface) { e.preventDefault(); ArchGL.clearPreview(); upd('mode', '${mode}')`);
      }
      const rotateStart = handler.indexOf("(k === 'r' || k === 'R')");
      const rotateEnd = handler.indexOf("k === 'PageUp'", rotateStart);
      expect(handler.slice(rotateStart, rotateEnd)).toContain('ArchGL.clearPreview();');
      const numberStart = handler.indexOf("k >= '1' && k <= '9'");
      expect(handler.slice(numberStart)).toContain('ArchGL.clearPreview();');
    }
  });

  it('scopes P, R, and S shortcuts to the studio, canvas, and gridcell authoring surfaces', async () => {
    resetStemLab();
    const cfg = loadTool('stem_lab/stem_tool_archstudio.js', 'archStudio');
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    const toasts = [];
    let latest;
    let setToolDataExternal;
    const previousActEnvironment = globalThis.IS_REACT_ACT_ENVIRONMENT;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;

    const earnedBadges = {
      first_block: 1, hundred_club: 1, all_shapes: 1, all_mats: 1,
      sky_high: 1, rock_solid: 1, perfect_sym: 1, quake_proof: 1,
      five_saves: 1, challenger: 1, mega_build: 1, minimalist: 1,
    };

    function Harness() {
      const state = React.useState({ archStudio: {
        blocks: [{ x: 0, y: 0, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 }],
        editorView: '3d', mode: 'erase', activeRotation: 0, undoStack: [], redoStack: [], earnedBadges,
      } });
      const toolData = state[0];
      const setToolData = state[1];
      latest = toolData.archStudio;
      setToolDataExternal = setToolData;
      return cfg.render({
        React, toolData, setToolData,
        update(bucket, key, value) {
          setToolData((prev) => Object.assign({}, prev, { [bucket]: Object.assign({}, prev[bucket] || {}, { [key]: value }) }));
        },
        updateMulti(bucket, patch) {
          setToolData((prev) => Object.assign({}, prev, { [bucket]: Object.assign({}, prev[bucket] || {}, patch) }));
        },
        setStemLabTool() {}, addToast(...args) { toasts.push(args); }, awardXP() {}, celebrate() {}, beep() {},
        announceToSR() {}, getXP() { return 0; }, callGemini: null, gradeLevel: '5th Grade', toolSnapshots: [], props: {},
        t(key, fallback) { return fallback || key; },
        icons: new Proxy({}, { get() { return function Icon() { return React.createElement('span'); }; } }),
        a11yClick(fn) { return { onClick: fn, role: 'button', tabIndex: 0 }; }, srOnly: {},
      });
    }

    const press = async (target, key) => {
      await React.act(async () => {
        target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      });
    };
    const resetAuthoring = async (editorView) => {
      await React.act(async () => {
        setToolDataExternal((prev) => ({ archStudio: Object.assign({}, prev.archStudio, {
          editorView, mode: 'erase', activeRotation: 0,
        }) }));
      });
      toasts.length = 0;
    };
    const expectAuthoringShortcuts = async (target) => {
      await press(target, 'r');
      expect(latest.activeRotation).toBe(90);
      await press(target, 'p');
      expect(latest.mode).toBe('place');
      await press(target, 's');
      expect(toasts).toHaveLength(1);
    };

    try {
      await React.act(async () => { root.render(React.createElement(Harness)); });

      const ordinaryButton = Array.from(host.querySelectorAll('button')).find((button) => button.textContent.includes('Analysis'));
      expect(ordinaryButton).toBeTruthy();
      await press(ordinaryButton, 'r');
      await press(ordinaryButton, 'p');
      await press(ordinaryButton, 's');
      expect(latest.activeRotation).toBe(0);
      expect(latest.mode).toBe('erase');
      expect(toasts).toHaveLength(0);

      const studio = host.querySelector('#arch-studio-region');
      expect(studio).toBeTruthy();
      await expectAuthoringShortcuts(studio);

      await resetAuthoring('3d');
      const canvas = host.querySelector('#arch-studio-canvas');
      expect(canvas).toBeTruthy();
      await expectAuthoringShortcuts(canvas);

      await resetAuthoring('grid');
      const gridcell = host.querySelector('[role="gridcell"]');
      expect(gridcell).toBeTruthy();
      await expectAuthoringShortcuts(gridcell);
    } finally {
      await React.act(async () => { root.unmount(); });
      host.remove();
      globalThis.IS_REACT_ACT_ENVIRONMENT = previousActEnvironment;
    }
  });

  it('routes every structural-analysis label and tip through the translator', () => {
    // The stability label and the coach tip are student-visible. They were the only strings in the
    // analysis panel that never reached t(), so a translated UI still spoke English there.
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      const start = source.indexOf('// ── Structural Analysis Engine ──');
      const end = source.indexOf('// ── Challenge System', start);
      expect(start).toBeGreaterThan(-1);
      expect(end).toBeGreaterThan(start);
      const body = source.slice(start, end);
      expect(body).not.toMatch(/stabilityLabel = '(Stable|Moderate|Unstable|N\/A)'/);
      for (const key of ['stability_stable', 'stability_moderate', 'stability_unstable', 'tip_floating', 'tip_high_cog', 'tip_off_centre', 'tip_top_heavy', 'tip_great']) {
        expect(body).toContain("t('stem.archstudio." + key + "'");
      }
      // The two tips that were not true of structures are gone for good.
      expect(body).not.toContain('Try mirroring');
      expect(body).not.toContain('structural variety');

      // The coach-tip ladder shares the same slot and was equally untranslated. Every assignment
      // must be an emoji prefix followed by a t() call -- never a bare English literal.
      const ladderStart = source.indexOf('// ── Coach tips ──');
      const ladderEnd = source.indexOf('// ── Render helpers ──', ladderStart);
      expect(ladderStart).toBeGreaterThan(-1);
      const ladder = source.slice(ladderStart, ladderEnd);
      const assignments = ladder.match(/coachTip = [^;]+;/g) || [];
      expect(assignments.length).toBeGreaterThanOrEqual(9);
      for (const a of assignments) {
        expect(a, a).toMatch(/^coachTip = (analysis\.tip|'\\u[0-9A-Fa-f]{4}(\\u[0-9A-Fa-f]{4})* ' \+ (challengeProgress\.challenge\.icon \+ ' ' \+ )?t\('stem\.archstudio\.)/);
      }
    }
  });

  it('releases the WebGL context on unmount, before disposing the renderer', () => {
    // renderer.dispose() frees three.js objects but not the browser's GL context; browsers cap live
    // contexts and evict the oldest, so a tool that never releases eventually blanks another 3D tool.
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      const start = source.indexOf('unmount: function () {');
      const end = source.indexOf("state = 'idle';", start);
      expect(start).toBeGreaterThan(-1);
      const body = source.slice(start, end);
      const loss = body.indexOf('renderer.forceContextLoss()');
      const dispose = body.indexOf('renderer.dispose()');
      expect(loss).toBeGreaterThan(-1);
      expect(dispose).toBeGreaterThan(loss);
      // and the recovery handlers come off first, so the forced loss cannot trigger a recovery
      expect(body.indexOf('detachContextHandlers()')).toBeLessThan(loss);
    }
  });

  it('keeps the source and public bundles byte-identical', () => {
    const hashes = files.map((file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'));
    expect(hashes[0]).toBe(hashes[1]);
  });
});
